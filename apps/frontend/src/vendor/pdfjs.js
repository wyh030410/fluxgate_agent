

var fn_Zr = arg => {
  throw TypeError(arg);
};

var fn_Bi = (arg, arg2, arg3) => arg2.has(arg) || fn_Zr("Cannot " + arg3);

var fn_mt = (arg, arg2, arg3) => (fn_Bi(arg, arg2, "read from private field"), arg3 ? arg3.call(arg) : arg2.get(arg));

var fn_le = (arg, arg2, arg3) => arg2.has(arg) ? fn_Zr("Cannot add the same private member more than once") : arg2 instanceof WeakSet ? arg2.add(arg) : arg2.set(arg, arg3);

var fn_Ht = (arg, arg2, arg3, arg4) => (fn_Bi(arg, arg2, "write to private field"), arg4 ? arg4.call(arg, arg3) : arg2.set(arg, arg3), arg3);

var fn_ge = (arg, arg2, arg3) => (fn_Bi(arg, arg2, "access private method"), arg3);

var fn_tn = (arg, arg2, arg3, arg4) => ({
  set _(arg5) {
    fn_Ht(arg, arg2, arg5, arg3);
  },
  get _() {
    return fn_mt(arg, arg2, arg4);
  }
});

var const_Ya = {
  463(arg) {
    var value = TypeError;
    arg.exports = function (arg2) {
      if (typeof arg2 == "string") return arg2;
      throw new value("Argument is not a string");
    };
  },
  804(arg) {
    var value = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",
      i2c = value + "+/",
      i2cUrl = value + "-_",
      fn = function (arg2) {
        for (var value2 = {}, count = 0; count < 64; count++) value2[arg2.charAt(count)] = count;
        return value2;
      };
    arg.exports = {
      i2c,
      c2i: fn(i2c),
      i2cUrl,
      c2iUrl: fn(i2cUrl)
    };
  },
  529(arg) {
    arg.exports = function (value, done) {
      return {
        value,
        done
      };
    };
  },
  837(arg) {
    var value = TypeError,
      count = 9007199254740991;
    arg.exports = function (arg2) {
      if (arg2 > count) throw new value("Maximum allowed index exceeded");
      return arg2;
    };
  },
  2(arg) {
    arg.exports = {
      IndexSizeError: {
        s: "INDEX_SIZE_ERR",
        c: 1,
        m: 1
      },
      DOMStringSizeError: {
        s: "DOMSTRING_SIZE_ERR",
        c: 2,
        m: 0
      },
      HierarchyRequestError: {
        s: "HIERARCHY_REQUEST_ERR",
        c: 3,
        m: 1
      },
      WrongDocumentError: {
        s: "WRONG_DOCUMENT_ERR",
        c: 4,
        m: 1
      },
      InvalidCharacterError: {
        s: "INVALID_CHARACTER_ERR",
        c: 5,
        m: 1
      },
      NoDataAllowedError: {
        s: "NO_DATA_ALLOWED_ERR",
        c: 6,
        m: 0
      },
      NoModificationAllowedError: {
        s: "NO_MODIFICATION_ALLOWED_ERR",
        c: 7,
        m: 1
      },
      NotFoundError: {
        s: "NOT_FOUND_ERR",
        c: 8,
        m: 1
      },
      NotSupportedError: {
        s: "NOT_SUPPORTED_ERR",
        c: 9,
        m: 1
      },
      InUseAttributeError: {
        s: "INUSE_ATTRIBUTE_ERR",
        c: 10,
        m: 1
      },
      InvalidStateError: {
        s: "INVALID_STATE_ERR",
        c: 11,
        m: 1
      },
      SyntaxError: {
        s: "SYNTAX_ERR",
        c: 12,
        m: 1
      },
      InvalidModificationError: {
        s: "INVALID_MODIFICATION_ERR",
        c: 13,
        m: 1
      },
      NamespaceError: {
        s: "NAMESPACE_ERR",
        c: 14,
        m: 1
      },
      InvalidAccessError: {
        s: "INVALID_ACCESS_ERR",
        c: 15,
        m: 1
      },
      ValidationError: {
        s: "VALIDATION_ERR",
        c: 16,
        m: 0
      },
      TypeMismatchError: {
        s: "TYPE_MISMATCH_ERR",
        c: 17,
        m: 1
      },
      SecurityError: {
        s: "SECURITY_ERR",
        c: 18,
        m: 1
      },
      NetworkError: {
        s: "NETWORK_ERR",
        c: 19,
        m: 1
      },
      AbortError: {
        s: "ABORT_ERR",
        c: 20,
        m: 1
      },
      URLMismatchError: {
        s: "URL_MISMATCH_ERR",
        c: 21,
        m: 1
      },
      QuotaExceededError: {
        s: "QUOTA_EXCEEDED_ERR",
        c: 22,
        m: 1
      },
      TimeoutError: {
        s: "TIMEOUT_ERR",
        c: 23,
        m: 1
      },
      InvalidNodeTypeError: {
        s: "INVALID_NODE_TYPE_ERR",
        c: 24,
        m: 1
      },
      DataCloneError: {
        s: "DATA_CLONE_ERR",
        c: 25,
        m: 1
      }
    };
  },
  944(arg) {
    var value = TypeError;
    arg.exports = function (arg2) {
      var value2 = arg2 && arg2.alphabet;
      if (value2 === void 0 || value2 === "base64" || value2 === "base64url") return value2 || "base64";
      throw new value("Incorrect `alphabet` option");
    };
  },
  767(arg) {
    arg.exports = function (iterator) {
      return {
        iterator,
        next: iterator.next,
        done: !1
      };
    };
  },
  117(arg) {
    arg.exports = function (arg2) {
      return arg2 == null;
    };
  },
  859(arg) {
    arg.exports = function (arg2) {
      arg2.iterator = arg2.next = arg2.nextHandler = arg2.mapper = arg2.predicate = arg2.inner = arg2.iterables = arg2.iters = arg2.openIters = arg2.padding = arg2.finishResults = arg2.buffer = null;
    };
  },
  684(arg) {
    arg.exports = function (arg2, arg3) {
      var value = typeof Iterator == "function" && Iterator.prototype[arg2];
      if (value) try {
        value.call({
          next: null
        }, arg3).next();
      } catch {
        return !0;
      }
    };
  },
  269(arg) {
    arg.exports = Object.create ? Object.create(null) : {};
  },
  741(arg) {
    var ceil2 = Math.ceil,
      floor2 = Math.floor;
    arg.exports = Math.trunc || function (arg2) {
      var value = +arg2;
      return (value > 0 ? floor2 : ceil2)(value);
    };
  },
  149(arg) {
    var value = RangeError;
    arg.exports = function (arg2) {
      if (arg2 === arg2) return arg2;
      throw new value("NaN is not allowed");
    };
  },
  717(arg, arg2) {
    arg2.f = Object.getOwnPropertySymbols;
  },
  103(arg) {
    arg.exports = function (arg2) {
      try {
        return {
          error: !1,
          value: arg2()
        };
      } catch (value) {
        return {
          error: !0,
          value
        };
      }
    };
  },
  750(arg, arg2, arg3) {
    var value = arg3(117),
      value2 = TypeError;
    arg.exports = function (arg4) {
      if (value(arg4)) throw new value2("Can't call method on " + arg4);
      return arg4;
    };
  },
  835(arg) {
    arg.exports = function (arg2) {
      try {
        var set2 = new Set(),
          value = {
            size: 0,
            has: function () {
              return !0;
            },
            keys: function () {
              return Object.defineProperty({}, "next", {
                get: function () {
                  return set2.clear(), set2.add(4), function () {
                    return {
                      done: !0
                    };
                  };
                }
              });
            }
          },
          value2 = set2[arg2](value);
        return value2.size === 1 && value2.values().next().value === 4;
      } catch {
        return !1;
      }
    };
  },
  291(arg, arg2, arg3) {
    var value = arg3(741);
    arg.exports = function (arg4) {
      var value2 = +arg4;
      return value2 !== value2 || value2 === 0 ? 0 : value(value2);
    };
  },
  14(arg, arg2, arg3) {
    var value = arg3(291),
      min = Math.min;
    arg.exports = function (arg4) {
      var value2 = value(arg4);
      return value2 > 0 ? min(value2, 9007199254740991) : 0;
    };
  },
  981(arg, arg2, arg3) {
    var value = arg3(750),
      value2 = Object;
    arg.exports = function (arg4) {
      return value2(value(arg4));
    };
  },
  590(arg, arg2, arg3) {
    var value = arg3(291),
      value2 = RangeError;
    arg.exports = function (arg4) {
      var value3 = value(arg4);
      if (value3 < 0) throw new value2("The argument can't be less than 0");
      return value3;
    };
  },
  812(arg) {
    var value = TypeError;
    arg.exports = function (arg2, arg3) {
      if (arg2 < arg3) throw new value("Not enough arguments");
      return arg2;
    };
  }
};

const const_en = {};

function fn_S(arg) {
  const value = const_en[arg];
  if (value !== void 0) return value.exports;
  const value2 = const_en[arg] = {
    exports: {}
  };
  return const_Ya[arg](value2, value2.exports, fn_S), value2.exports;
}

fn_S.cw = arg => {
  var value;
  return () => {
    if (arg) {
      var value2 = arg;
      arg = 0, value = {
        exports: {}
      }, value2.call(value.exports, value, value.exports);
    }
    return value.exports;
  };
}, fn_S.d = (arg, arg2) => {
  for (var value in arg2) fn_S.o(arg2, value) && !fn_S.o(arg, value) && Object.defineProperty(arg, value, {
    enumerable: !0,
    get: arg2[value]
  });
}, fn_S.o = (arg, arg2) => Object.prototype.hasOwnProperty.call(arg, arg2);

var const_Nt = fn_S.cw(arg => {
  var value = const_Ct(),
    value2 = const_yi(),
    value3 = TypeError;
  arg.exports = function (arg2) {
    if (value(arg2)) return arg2;
    throw new value3(value2(arg2) + " is not a function");
  };
});

var const_Ka = fn_S.cw(arg => {
  var value = const_Co(),
    value2 = String,
    value3 = TypeError;
  arg.exports = function (arg2) {
    if (value(arg2)) return arg2;
    throw new value3("Can't set " + value2(arg2) + " as a prototype");
  };
});

var const_ze = fn_S.cw(arg => {
  var has = const_fe().has;
  arg.exports = function (arg2) {
    return has(arg2), arg2;
  };
});

var fn_Mn = () => fn_S(463);

var const_qa = fn_S.cw(arg => {
  var value = const_wi(),
    value2 = new value.WeakMap(),
    set2 = value.set,
    remove = value.remove;
  arg.exports = function (arg2) {
    return set2(value2, arg2, 1), remove(value2, arg2), arg2;
  };
});

var const_Ja = fn_S.cw(arg => {
  var has = const_wi().has;
  arg.exports = function (arg2) {
    return has(arg2), arg2;
  };
});

var const_Qa2 = fn_S.cw(arg => {
  var value = const_se(),
    value2 = const_fi(),
    value3 = const_Oe().f,
    value4 = value("unscopables"),
    prototype = Array.prototype;
  prototype[value4] === void 0 && value3(prototype, value4, {
    configurable: !0,
    value: value2(null)
  }), arg.exports = function (arg2) {
    prototype[value4][arg2] = !0;
  };
});

var const_Fn = fn_S.cw(arg => {
  var value = const_pi(),
    value2 = TypeError;
  arg.exports = function (arg2, arg3) {
    if (value(arg3, arg2)) return arg2;
    throw new value2("Incorrect invocation");
  };
});

var const_Rn = fn_S.cw(arg => {
  var value = const_Ut(),
    value2 = String,
    value3 = TypeError;
  arg.exports = function (arg2) {
    if (arg2 === void 0 || value(arg2)) return arg2;
    throw new value3(value2(arg2) + " is not an object or undefined");
  };
});

var const_bt = fn_S.cw(arg => {
  var value = const_Ut(),
    value2 = String,
    value3 = TypeError;
  arg.exports = function (arg2) {
    if (value(arg2)) return arg2;
    throw new value3(value2(arg2) + " is not an object");
  };
});

var const_ri = fn_S.cw(arg => {
  var value = const_ai(),
    value2 = TypeError;
  arg.exports = function (arg2) {
    if (value(arg2) === "Uint8Array") return arg2;
    throw new value2("Argument is not an Uint8Array");
  };
});

var const_Dn = fn_S.cw(arg => {
  arg.exports = typeof ArrayBuffer < "u" && typeof DataView < "u";
});

var const_Za = fn_S.cw(arg => {
  var value = const_gt(),
    value2 = const_pr(),
    value3 = const_Ve(),
    ArrayBuffer2 = value.ArrayBuffer,
    TypeError2 = value.TypeError;
  arg.exports = ArrayBuffer2 && value2(ArrayBuffer2.prototype, "byteLength", "get") || function (arg2) {
    if (value3(arg2) !== "ArrayBuffer") throw new TypeError2("ArrayBuffer expected");
    return arg2.byteLength;
  };
});

var const_to = fn_S.cw(arg => {
  var value = const_gt(),
    value2 = const_Dn(),
    value3 = const_Za(),
    DataView2 = value.DataView;
  arg.exports = function (arg2) {
    if (!value2 || value3(arg2) !== 0) return !1;
    try {
      return new DataView2(arg2), !1;
    } catch {
      return !0;
    }
  };
});

var const_ni = fn_S.cw(arg => {
  var value = const_to(),
    value2 = TypeError;
  arg.exports = function (arg2) {
    if (value(arg2)) throw new value2("ArrayBuffer is detached");
    return arg2;
  };
});

var const_eo = fn_S.cw(arg => {
  var value = const_Dn(),
    value2 = const_Lt(),
    value3 = const_gt(),
    value4 = const_Ct(),
    value5 = const_Ut(),
    value6 = const_Bt2(),
    value7 = const_ai(),
    value8 = const_yi(),
    value9 = const_oi(),
    value10 = const_ci(),
    value11 = const_Bn(),
    value12 = const_pi(),
    value13 = const_br(),
    value14 = const_wr(),
    value15 = const_se(),
    value16 = const_bi(),
    value17 = const_ui(),
    enforce = value17.enforce,
    get = value17.get,
    Int8Array2 = value3.Int8Array,
    value18 = Int8Array2 && Int8Array2.prototype,
    Uint8ClampedArray2 = value3.Uint8ClampedArray,
    value19 = Uint8ClampedArray2 && Uint8ClampedArray2.prototype,
    TypedArray = Int8Array2 && value13(Int8Array2),
    TypedArrayPrototype = value18 && value13(value18),
    prototype = Object.prototype,
    TypeError2 = value3.TypeError,
    value20 = value15("toStringTag"),
    value21 = value16("TYPED_ARRAY_TAG"),
    value22 = "TypedArrayConstructor",
    NATIVE_ARRAY_BUFFER_VIEWS = value && !!value14 && value7(value3.opera) !== "Opera",
    value23 = !1,
    value24,
    value25,
    value26,
    value27 = {
      Int8Array: 1,
      Uint8Array: 1,
      Uint8ClampedArray: 1,
      Int16Array: 2,
      Uint16Array: 2,
      Int32Array: 4,
      Uint32Array: 4,
      Float32Array: 4,
      Float64Array: 8
    },
    value28 = {
      BigInt64Array: 8,
      BigUint64Array: 8
    },
    isView = function (arg2) {
      if (!value5(arg2)) return !1;
      var value29 = value7(arg2);
      return value29 === "DataView" || value6(value27, value29) || value6(value28, value29);
    },
    getTypedArrayConstructor = function (arg2) {
      var value29 = value13(arg2);
      if (value5(value29)) {
        var value30 = get(value29);
        return value30 && value6(value30, value22) ? value30[value22] : getTypedArrayConstructor(value29);
      }
    },
    isTypedArray = function (arg2) {
      if (!value5(arg2)) return !1;
      var value29 = value7(arg2);
      return value6(value27, value29) || value6(value28, value29);
    },
    aTypedArray = function (arg2) {
      if (isTypedArray(arg2)) return arg2;
      throw new TypeError2("Target is not a typed array");
    },
    aTypedArrayConstructor = function (arg2) {
      if (value4(arg2) && (!value14 || value12(TypedArray, arg2))) return arg2;
      throw new TypeError2(value8(arg2) + " is not a typed array constructor");
    },
    exportTypedArrayMethod = function (arg2, arg3, arg4, arg5) {
      if (value2) {
        if (arg4) for (var value29 in value27) {
          var value30 = value3[value29];
          if (value30 && value6(value30.prototype, arg2)) try {
            delete value30.prototype[arg2];
          } catch {
            try {
              value30.prototype[arg2] = arg3;
            } catch {}
          }
        }
        (!TypedArrayPrototype[arg2] || arg4) && value10(TypedArrayPrototype, arg2, arg4 ? arg3 : NATIVE_ARRAY_BUFFER_VIEWS && value18[arg2] || arg3, arg5);
      }
    },
    exportTypedArrayStaticMethod = function (arg2, arg3, arg4) {
      var value29, value30;
      if (value2) {
        if (value14) {
          if (arg4) {
            for (value29 in value27) if (value30 = value3[value29], value30 && value6(value30, arg2)) try {
              delete value30[arg2];
            } catch {}
          }
          if (!TypedArray[arg2] || arg4) try {
            return value10(TypedArray, arg2, arg4 ? arg3 : NATIVE_ARRAY_BUFFER_VIEWS && TypedArray[arg2] || arg3);
          } catch {} else return;
        }
        for (value29 in value27) value30 = value3[value29], value30 && (!value30[arg2] || arg4) && value10(value30, arg2, arg3);
      }
    };
  for (value24 in value27) value25 = value3[value24], value26 = value25 && value25.prototype, value26 ? enforce(value26)[value22] = value25 : NATIVE_ARRAY_BUFFER_VIEWS = !1;
  for (value24 in value28) value25 = value3[value24], value26 = value25 && value25.prototype, value26 && (enforce(value26)[value22] = value25);
  if ((!NATIVE_ARRAY_BUFFER_VIEWS || !value4(TypedArray) || TypedArray === Function.prototype) && (TypedArray = function () {
    throw new TypeError2("Incorrect invocation");
  }, NATIVE_ARRAY_BUFFER_VIEWS)) for (value24 in value27) value3[value24] && value14(value3[value24], TypedArray);
  if ((!NATIVE_ARRAY_BUFFER_VIEWS || !TypedArrayPrototype || TypedArrayPrototype === prototype) && (TypedArrayPrototype = TypedArray.prototype, NATIVE_ARRAY_BUFFER_VIEWS)) for (value24 in value27) value3[value24] && value14(value3[value24].prototype, TypedArrayPrototype);
  if (NATIVE_ARRAY_BUFFER_VIEWS && value13(value19) !== TypedArrayPrototype && value14(value19, TypedArrayPrototype), value2 && !value6(TypedArrayPrototype, value20)) {
    value23 = !0, value11(TypedArrayPrototype, value20, {
      configurable: !0,
      get: function () {
        return value5(this) ? this[value21] : void 0;
      }
    });
    for (value24 in value27) value3[value24] && value9(value3[value24].prototype, value21, value24);
  }
  arg.exports = {
    NATIVE_ARRAY_BUFFER_VIEWS,
    TYPED_ARRAY_TAG: value23 && value21,
    aTypedArray,
    aTypedArrayConstructor,
    exportTypedArrayMethod,
    exportTypedArrayStaticMethod,
    getTypedArrayConstructor,
    isView,
    isTypedArray,
    TypedArray,
    TypedArrayPrototype
  };
});

var const_so = fn_S.cw(arg => {
  var value = const_cs();
  arg.exports = function (arg2, arg3, arg4) {
    for (var count = 0, value2 = arguments.length > 2 ? arg4 : value(arg3), value3 = new arg2(value2); value2 > count;) value3[count] = arg3[count++];
    return value3;
  };
});

var const_hr = fn_S.cw(arg => {
  var value = const_mi(),
    value2 = const_Jo2(),
    value3 = const_cs(),
    fn = function (arg2) {
      return function (arg3, arg4, arg5) {
        var value4 = value(arg3),
          value5 = value3(value4);
        if (value5 === 0) return !arg2 && -1;
        var value6 = value2(arg5, value5),
          value7;
        if (arg2 && arg4 !== arg4) {
          for (; value5 > value6;) if (value7 = value4[value6++], value7 !== value7) return !0;
        } else for (; value5 > value6; value6++) if ((arg2 || value6 in value4) && value4[value6] === arg4) return arg2 || value6 || 0;
        return !arg2 && -1;
      };
    };
  arg.exports = {
    includes: fn(!0),
    indexOf: fn(!1)
  };
});

var const_io = fn_S.cw(arg => {
  var value = const_Lt(),
    value2 = const_vr(),
    value3 = TypeError,
    getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor,
    value4 = value && !function () {
      if (this !== void 0) return !0;
      try {
        Object.defineProperty([], "length", {
          writable: !1
        }).length = 1;
      } catch (error) {
        return error instanceof TypeError;
      }
    }();
  arg.exports = value4 ? function (arg2, length) {
    if (value2(arg2) && !getOwnPropertyDescriptor(arg2, "length").writable) throw new value3("Cannot set read only .length");
    return arg2.length = length;
  } : function (arg2, length) {
    return arg2.length = length;
  };
});

var const_ro = fn_S.cw(arg => {
  var value = const_pt();
  arg.exports = value([].slice);
});

var fn_Nn = () => fn_S(804);

var const_Ln = fn_S.cw(arg => {
  var value = const_bt(),
    value2 = const_jt();
  arg.exports = function (arg2, arg3, arg4, arg5) {
    try {
      return arg5 ? arg3(value(arg4)[0], arg4[1]) : arg3(arg4);
    } catch (error) {
      value2(arg2, "throw", error);
    }
  };
});

var const_Ve = fn_S.cw(arg => {
  var value = const_pt(),
    value2 = value({}.toString),
    value3 = value("".slice);
  arg.exports = function (arg2) {
    return value3(value2(arg2), 8, -1);
  };
});

var const_ai = fn_S.cw(arg => {
  var value = const_tl(),
    value2 = const_Ct(),
    value3 = const_Ve(),
    value4 = const_se(),
    value5 = value4("toStringTag"),
    value6 = Object,
    value7 = value3(function () {
      return arguments;
    }()) === "Arguments",
    fn = function (arg2, arg3) {
      try {
        return arg2[arg3];
      } catch {}
    };
  arg.exports = value ? value3 : function (arg2) {
    var value8, value9, value10;
    return arg2 === void 0 ? "Undefined" : arg2 === null ? "Null" : typeof (value9 = fn(value8 = value6(arg2), value5)) == "string" ? value9 : value7 ? value3(value8) : (value10 = value3(value8)) === "Object" && value2(value8.callee) ? "Arguments" : value10;
  };
});

var const_no = fn_S.cw(arg => {
  var value = const_Bt2(),
    value2 = const_jo(),
    value3 = const_Kn(),
    value4 = const_Oe();
  arg.exports = function (arg2, arg3, arg4) {
    for (var value5 = value2(arg3), value6 = value4.f, value7 = value3.f, count = 0; count < value5.length; count++) {
      var value8 = value5[count];
      !value(arg2, value8) && !(arg4 && value(arg4, value8)) && value6(arg2, value8, value7(arg3, value8));
    }
  };
});

var const_ao = fn_S.cw(arg => {
  var value = const_wt();
  arg.exports = !value(function () {
    function fn() {}
    return fn.prototype.constructor = null, Object.getPrototypeOf(new fn()) !== fn.prototype;
  });
});

var fn_oo = () => fn_S(529);

var const_oi = fn_S.cw(arg => {
  var value = const_Lt(),
    value2 = const_Oe(),
    value3 = const_li();
  arg.exports = value ? function (arg2, arg3, arg4) {
    return value2.f(arg2, arg3, value3(1, arg4));
  } : function (arg2, arg3, arg4) {
    return arg2[arg3] = arg4, arg2;
  };
});

var const_li = fn_S.cw(arg => {
  arg.exports = function (arg2, value) {
    return {
      enumerable: !(arg2 & 1),
      configurable: !(arg2 & 2),
      writable: !(arg2 & 4),
      value
    };
  };
});

var const_dr = fn_S.cw(arg => {
  var value = const_Lt(),
    value2 = const_Oe(),
    value3 = const_li();
  arg.exports = function (arg2, arg3, arg4) {
    value ? value2.f(arg2, arg3, value3(0, arg4)) : arg2[arg3] = arg4;
  };
});

var const_Bn = fn_S.cw(arg => {
  var value = const_zn(),
    value2 = const_Oe();
  arg.exports = function (arg2, arg3, arg4) {
    return arg4.get && value(arg4.get, arg3, {
      getter: !0
    }), arg4.set && value(arg4.set, arg3, {
      setter: !0
    }), value2.f(arg2, arg3, arg4);
  };
});

var const_ci = fn_S.cw(arg => {
  var value = const_Ct(),
    value2 = const_Oe(),
    value3 = const_zn(),
    value4 = const_ur();
  arg.exports = function (arg2, arg3, value5, arg4) {
    arg4 || (arg4 = {});
    var enumerable = arg4.enumerable,
      value6 = arg4.name !== void 0 ? arg4.name : arg3;
    if (value(value5) && value3(value5, value6, arg4), arg4.global) enumerable ? arg2[arg3] = value5 : value4(arg3, value5);else {
      try {
        arg4.unsafe ? arg2[arg3] && (enumerable = !0) : delete arg2[arg3];
      } catch {}
      enumerable ? arg2[arg3] = value5 : value2.f(arg2, arg3, {
        value: value5,
        enumerable: !1,
        configurable: !arg4.nonConfigurable,
        writable: !arg4.nonWritable
      });
    }
    return arg2;
  };
});

var const_lo = fn_S.cw(arg => {
  var value = const_ci();
  arg.exports = function (arg2, arg3, arg4) {
    for (var value2 in arg3) value(arg2, value2, arg3[value2], arg4);
    return arg2;
  };
});

var const_ur = fn_S.cw(arg => {
  var value = const_gt(),
    defineProperty = Object.defineProperty;
  arg.exports = function (arg2, value2) {
    try {
      defineProperty(value, arg2, {
        value: value2,
        configurable: !0,
        writable: !0
      });
    } catch {
      value[arg2] = value2;
    }
    return value2;
  };
});

var const_Lt = fn_S.cw(arg => {
  var value = const_wt();
  arg.exports = !value(function () {
    return Object.defineProperty({}, 1, {
      get: function () {
        return 7;
      }
    })[1] !== 7;
  });
});

var const_Un = fn_S.cw(arg => {
  var value = const_gt(),
    value2 = const_Ut(),
    document2 = value.document,
    value3 = value2(document2) && value2(document2.createElement);
  arg.exports = function (arg2) {
    return value3 ? document2.createElement(arg2) : {};
  };
});

var fn_co = () => fn_S(837);

var fn_ho = () => fn_S(2);

var const_fr = fn_S.cw(arg => {
  arg.exports = ["constructor", "hasOwnProperty", "isPrototypeOf", "propertyIsEnumerable", "toLocaleString", "toString", "valueOf"];
});

var const_uo = fn_S.cw(arg => {
  var value = const_gt(),
    navigator2 = value.navigator,
    value2 = navigator2 && navigator2.userAgent;
  arg.exports = value2 ? String(value2) : "";
});

var const_fo = fn_S.cw(arg => {
  var value = const_gt(),
    value2 = const_uo(),
    process2 = value.process,
    Deno = value.Deno,
    value3 = process2 && process2.versions || Deno && Deno.version,
    value4 = value3 && value3.v8,
    value5,
    exports;
  value4 && (value5 = value4.split("."), exports = value5[0] > 0 && value5[0] < 4 ? 1 : +(value5[0] + value5[1])), !exports && value2 && (value5 = value2.match(/Edge\/(\d+)/), (!value5 || value5[1] >= 74) && (value5 = value2.match(/Chrome\/(\d+)/), value5 && (exports = +value5[1]))), arg.exports = exports;
});

var const_po = fn_S.cw(arg => {
  var value = const_pt(),
    value2 = Error,
    value3 = value("".replace),
    value4 = function (arg2) {
      return String(new value2(arg2).stack);
    }("zxcasd"),
    value5 = /\n\s*at [^:]*:[^\n]*/,
    value6 = value5.test(value4);
  arg.exports = function (arg2, arg3) {
    if (value6 && typeof arg2 == "string" && !value2.prepareStackTrace) for (; arg3--;) arg2 = value3(arg2, value5, "");
    return arg2;
  };
});

var const_rt = fn_S.cw(arg => {
  var value = const_gt(),
    value2 = const_Kn().f,
    value3 = const_oi(),
    value4 = const_ci(),
    value5 = const_ur(),
    value6 = const_no(),
    value7 = const_xo();
  arg.exports = function (arg2, arg3) {
    var target = arg2.target,
      global2 = arg2.global,
      stat = arg2.stat,
      value8,
      value9,
      value10,
      value11,
      value12,
      value13;
    if (global2 ? value9 = value : stat ? value9 = value[target] || value5(target, {}) : value9 = value[target] && value[target].prototype, value9) for (value10 in arg3) {
      if (value12 = arg3[value10], arg2.dontCallGetSet ? (value13 = value2(value9, value10), value11 = value13 && value13.value) : value11 = value9[value10], value8 = value7(global2 ? value10 : target + (stat ? "." : "#") + value10, arg2.forced), !value8 && value11 !== void 0) {
        if (typeof value12 == typeof value11) continue;
        value6(value12, value11);
      }
      (arg2.sham || value11 && value11.sham) && value3(value12, "sham", !0), value4(value9, value10, value12, arg2);
    }
  };
});

var const_wt = fn_S.cw(arg => {
  arg.exports = function (arg2) {
    try {
      return !!arg2();
    } catch {
      return !0;
    }
  };
});

var const_go = fn_S.cw(arg => {
  var value = const_hi(),
    prototype = Function.prototype,
    apply = prototype.apply,
    call = prototype.call;
  arg.exports = typeof Reflect == "object" && Reflect.apply || (value ? call.bind(apply) : function () {
    return call.apply(apply, arguments);
  });
});

var const_mo = fn_S.cw(arg => {
  var value = const_yo(),
    value2 = const_Nt(),
    value3 = const_hi(),
    value4 = value(value.bind);
  arg.exports = function (arg2, arg3) {
    return value2(arg2), arg3 === void 0 ? arg2 : value3 ? value4(arg2, arg3) : function () {
      return arg2.apply(arg3, arguments);
    };
  };
});

var const_hi = fn_S.cw(arg => {
  var value = const_wt();
  arg.exports = !value(function () {
    var value2 = function () {}.bind();
    return typeof value2 != "function" || value2.hasOwnProperty("prototype");
  });
});

var const_At = fn_S.cw(arg => {
  var value = const_hi(),
    call = Function.prototype.call;
  arg.exports = value ? call.bind(call) : function () {
    return call.apply(call, arguments);
  };
});

var const_vo = fn_S.cw(arg => {
  var value = const_Lt(),
    value2 = const_Bt2(),
    prototype = Function.prototype,
    value3 = value && Object.getOwnPropertyDescriptor,
    value4 = value2(prototype, "name"),
    CONFIGURABLE = value4 && (!value || value && value3(prototype, "name").configurable);
  arg.exports = {
    CONFIGURABLE
  };
});

var const_pr = fn_S.cw(arg => {
  var value = const_pt(),
    value2 = const_Nt();
  arg.exports = function (arg2, arg3, arg4) {
    try {
      return value(value2(Object.getOwnPropertyDescriptor(arg2, arg3)[arg4]));
    } catch {}
  };
});

var const_yo = fn_S.cw(arg => {
  var value = const_Ve(),
    value2 = const_pt();
  arg.exports = function (arg2) {
    if (value(arg2) === "Function") return value2(arg2);
  };
});

var const_pt = fn_S.cw(arg => {
  var value = const_hi(),
    prototype = Function.prototype,
    call = prototype.call,
    value2 = value && prototype.bind.bind(call, call);
  arg.exports = value ? value2 : function (arg2) {
    return function () {
      return call.apply(arg2, arguments);
    };
  };
});

var fn_jn = () => fn_S(944);

var const_ke = fn_S.cw(arg => {
  var value = const_gt(),
    value2 = const_Ct(),
    fn = function (arg2) {
      return value2(arg2) ? arg2 : void 0;
    };
  arg.exports = function (arg2, arg3) {
    return arguments.length < 2 ? fn(value[arg2]) : value[arg2] && value[arg2][arg3];
  };
});

var fn_ee = () => fn_S(767);

var const_bo = fn_S.cw(arg => {
  var value = const_At(),
    value2 = const_bt(),
    value3 = fn_ee(),
    value4 = const_gr();
  arg.exports = function (arg2, arg3) {
    (!arg3 || typeof arg2 != "string") && value2(arg2);
    var value5 = value4(arg2);
    return value3(value2(value5 !== void 0 ? value(value5, arg2) : arg2));
  };
});

var const_Hn = fn_S.cw(arg => {
  var value = const_At(),
    value2 = const_Ct(),
    value3 = const_bt(),
    value4 = const_yi(),
    value5 = const_gr(),
    value6 = TypeError;
  arg.exports = function (arg2, arg3) {
    var value7 = arguments.length < 2 ? value5(arg2) : arg3;
    if (value2(value7)) return value3(value(value7, arg2));
    throw new value6(value4(arg2) + " is not iterable");
  };
});

var const_gr = fn_S.cw(arg => {
  var value = const_Ve(),
    value2 = fn_Gn(),
    value3 = const_di(),
    value4 = const_se(),
    value5 = value4("iterator"),
    prototype = Array.prototype;
  arg.exports = function (arg2) {
    if (!value2(arg2)) return value3(arg2, value5) || value3(arg2, "@@iterator") || (value(arg2) === "Arguments" ? prototype[value5] : void 0);
  };
});

var const_di = fn_S.cw(arg => {
  var value = const_Nt(),
    value2 = fn_Gn();
  arg.exports = function (arg2, arg3) {
    var value3 = arg2[arg3];
    return value2(value3) ? void 0 : value(value3);
  };
});

var const_Xe = fn_S.cw(arg => {
  var value = const_Nt(),
    value2 = const_bt(),
    value3 = const_At(),
    value4 = fn_Er(),
    value5 = fn_ee(),
    value6 = "Invalid size",
    value7 = RangeError,
    value8 = TypeError,
    max = Math.max,
    fn = function (set2, arg2) {
      this.set = set2, this.size = max(arg2, 0), this.has = value(set2.has), this.keys = value(set2.keys);
    };
  fn.prototype = {
    getIterator: function () {
      return value5(value2(value3(this.keys, this.set)));
    },
    includes: function (arg2) {
      return value3(this.has, this.set, arg2);
    }
  }, arg.exports = function (arg2) {
    value2(arg2);
    var value9 = +arg2.size;
    if (value9 !== value9) throw new value8(value6);
    var value10 = value4(value9);
    if (value10 < 0) throw new value7(value6);
    return new fn(arg2, value10);
  };
});

var const_gt = fn_S.cw(function (arg) {
  var fn = function (arg2) {
    return arg2 && arg2.Math === Math && arg2;
  };
  arg.exports = fn(typeof globalThis == "object" && globalThis) || fn(typeof window == "object" && window) || fn(typeof self == "object" && self) || fn(typeof global == "object" && global) || fn(typeof this == "object" && this) || function () {
    return this;
  }() || Function("return this")();
});

var const_Bt2 = fn_S.cw(arg => {
  var value = const_pt(),
    value2 = fn_Tr(),
    value3 = value({}.hasOwnProperty);
  arg.exports = Object.hasOwn || function (arg2, arg3) {
    return value3(value2(arg2), arg3);
  };
});

var const_mr = fn_S.cw(arg => {
  arg.exports = {};
});

var const_wo = fn_S.cw(arg => {
  var value = const_ke();
  arg.exports = value("document", "documentElement");
});

var const_Sn = fn_S.cw(arg => {
  var value = const_Lt(),
    value2 = const_wt(),
    value3 = const_Un();
  arg.exports = !value && !value2(function () {
    return Object.defineProperty(value3("div"), "a", {
      get: function () {
        return 7;
      }
    }).a !== 7;
  });
});

var const__o = fn_S.cw(arg => {
  var value = const_pt(),
    value2 = const_wt(),
    value3 = const_Ve(),
    value4 = Object,
    value5 = value("".split);
  arg.exports = value2(function () {
    return !value4("z").propertyIsEnumerable(0);
  }) ? function (arg2) {
    return value3(arg2) === "String" ? value5(arg2, "") : value4(arg2);
  } : value4;
});

var const_Ao2 = fn_S.cw(arg => {
  var value = const_Ct(),
    value2 = const_Ut(),
    value3 = const_wr();
  arg.exports = function (arg2, arg3, arg4) {
    var constructor, prototype;
    return value3 && value(constructor = arg3.constructor) && constructor !== arg4 && value2(prototype = constructor.prototype) && prototype !== arg4.prototype && value3(arg2, prototype), arg2;
  };
});

var const_So2 = fn_S.cw(arg => {
  var value = const_pt(),
    value2 = const_Ct(),
    value3 = const_Sr(),
    value4 = value(Function.toString);
  value2(value3.inspectSource) || (value3.inspectSource = function (arg2) {
    return value4(arg2);
  }), arg.exports = value3.inspectSource;
});

var const_ui = fn_S.cw(arg => {
  var value = const_rl(),
    value2 = const_gt(),
    value3 = const_Ut(),
    value4 = const_oi(),
    value5 = const_Bt2(),
    value6 = const_Sr(),
    value7 = const_Ar(),
    value8 = const_mr(),
    value9 = "Object already initialized",
    TypeError2 = value2.TypeError,
    WeakMap2 = value2.WeakMap,
    set2,
    get,
    has,
    enforce = function (arg2) {
      return has(arg2) ? get(arg2) : set2(arg2, {});
    },
    getterFor = function (arg2) {
      return function (arg3) {
        var value11;
        if (!value3(arg3) || (value11 = get(arg3)).type !== arg2) throw new TypeError2("Incompatible receiver, " + arg2 + " required");
        return value11;
      };
    };
  if (value || value6.state) {
    var state = value6.state || (value6.state = new WeakMap2());
    state.get = state.get, state.has = state.has, state.set = state.set, set2 = function (facade, arg2) {
      if (state.has(facade)) throw new TypeError2(value9);
      return arg2.facade = facade, state.set(facade, arg2), arg2;
    }, get = function (arg2) {
      return state.get(arg2) || {};
    }, has = function (arg2) {
      return state.has(arg2);
    };
  } else {
    var value10 = value7("state");
    value8[value10] = !0, set2 = function (facade, arg2) {
      if (value5(facade, value10)) throw new TypeError2(value9);
      return arg2.facade = facade, value4(facade, value10, arg2), arg2;
    }, get = function (arg2) {
      return value5(arg2, value10) ? arg2[value10] : {};
    }, has = function (arg2) {
      return value5(arg2, value10);
    };
  }
  arg.exports = {
    set: set2,
    get,
    has,
    enforce,
    getterFor
  };
});

var const_Eo2 = fn_S.cw(arg => {
  var value = const_se(),
    value2 = fn_Oo2(),
    value3 = value("iterator"),
    prototype = Array.prototype;
  arg.exports = function (arg2) {
    return arg2 !== void 0 && (value2.Array === arg2 || prototype[value3] === arg2);
  };
});

var const_vr = fn_S.cw(arg => {
  var value = const_Ve();
  arg.exports = Array.isArray || function (arg2) {
    return value(arg2) === "Array";
  };
});

var const_To2 = fn_S.cw(arg => {
  var value = const_ai();
  arg.exports = function (arg2) {
    var value2 = value(arg2);
    return value2 === "BigInt64Array" || value2 === "BigUint64Array";
  };
});

var const_Ct = fn_S.cw(arg => {
  var value = typeof document == "object" && document.all;
  arg.exports = typeof value > "u" && value !== void 0 ? function (arg2) {
    return typeof arg2 == "function" || arg2 === value;
  } : function (arg2) {
    return typeof arg2 == "function";
  };
});

var const_xo = fn_S.cw(arg => {
  var value = const_wt(),
    value2 = const_Ct(),
    value3 = /#|\.prototype\./,
    exports = function (arg2, arg3) {
      var value8 = value5[value4(arg2)];
      return value8 === value7 ? !0 : value8 === value6 ? !1 : value2(arg3) ? value(arg3) : !!arg3;
    },
    value4 = exports.normalize = function (arg2) {
      return String(arg2).replace(value3, ".").toLowerCase();
    },
    value5 = exports.data = {},
    value6 = exports.NATIVE = "N",
    value7 = exports.POLYFILL = "P";
  arg.exports = exports;
});

var fn_Gn = () => fn_S(117);

var const_Ut = fn_S.cw(arg => {
  var value = const_Ct();
  arg.exports = function (arg2) {
    return typeof arg2 == "object" ? arg2 !== null : value(arg2);
  };
});

var const_Co = fn_S.cw(arg => {
  var value = const_Ut();
  arg.exports = function (arg2) {
    return value(arg2) || arg2 === null;
  };
});

var const_zt = fn_S.cw(arg => {
  arg.exports = !1;
});

var const_Po2 = fn_S.cw(arg => {
  var value = const_Ut(),
    get = const_ui().get;
  arg.exports = function (arg2) {
    if (!value(arg2)) return !1;
    var value2 = get(arg2);
    return !!value2 && value2.type === "RawJSON";
  };
});

var const_yr = fn_S.cw(arg => {
  var value = const_ke(),
    value2 = const_Ct(),
    value3 = const_pi(),
    value4 = const_na(),
    value5 = Object;
  arg.exports = value4 ? function (arg2) {
    return typeof arg2 == "symbol";
  } : function (arg2) {
    var value6 = value("Symbol");
    return value2(value6) && value3(value6.prototype, value5(arg2));
  };
});

var const_Ye = fn_S.cw(arg => {
  var value = const_At();
  arg.exports = function (arg2, arg3, arg4) {
    for (var value2 = arg4 ? arg2 : arg2.iterator, next = arg2.next, value3, value4; !(value3 = value(next, value2)).done;) if (value4 = arg3(value3.value), value4 !== void 0) return value4;
  };
});

var const_ls = fn_S.cw(arg => {
  var value = const_mo(),
    value2 = const_At(),
    value3 = const_bt(),
    value4 = const_yi(),
    value5 = const_Eo2(),
    value6 = const_cs(),
    value7 = const_pi(),
    value8 = const_Hn(),
    value9 = const_gr(),
    value10 = const_jt(),
    value11 = TypeError,
    fn = function (stopped, result) {
      this.stopped = stopped, this.result = result;
    },
    prototype = fn.prototype;
  arg.exports = function (arg2, arg3, arg4) {
    var value12 = arg4 && arg4.that,
      value13 = !!(arg4 && arg4.AS_ENTRIES),
      value14 = !!(arg4 && arg4.IS_RECORD),
      value15 = !!(arg4 && arg4.IS_ITERATOR),
      value16 = !!(arg4 && arg4.INTERRUPTED),
      value17 = value(arg3, value12),
      iterator,
      value18,
      value19,
      value20,
      value21,
      value22,
      value23,
      fn2 = function (arg5) {
        var value25 = iterator;
        return iterator = void 0, value25 && value10(value25, "normal"), new fn(!0, arg5);
      },
      fn3 = function (arg5) {
        return value13 ? (value3(arg5), value16 ? value17(arg5[0], arg5[1], fn2) : value17(arg5[0], arg5[1])) : value16 ? value17(arg5, fn2) : value17(arg5);
      };
    if (value14) iterator = arg2.iterator;else if (value15) iterator = arg2;else {
      if (value18 = value9(arg2), !value18) throw new value11(value4(arg2) + " is not iterable");
      if (value5(value18)) {
        for (value19 = 0, value20 = value6(arg2); value20 > value19; value19++) if (value21 = fn3(arg2[value19]), value21 && value7(prototype, value21)) return value21;
        return new fn(!1);
      }
      iterator = value8(arg2, value18);
    }
    for (value22 = value14 ? arg2.next : iterator.next; !(value23 = value2(value22, iterator)).done;) {
      var value24 = value23.value;
      try {
        value21 = fn3(value24);
      } catch (error) {
        if (iterator) value10(iterator, "throw", error);else throw error;
      }
      if (typeof value21 == "object" && value21 && value7(prototype, value21)) return value21;
    }
    return new fn(!1);
  };
});

var fn_Io = () => fn_S(859);

var const_ko = fn_S.cw(arg => {
  var value = const_jt();
  arg.exports = function (arg2, arg3, arg4) {
    for (var value2 = arg2.length - 1; value2 >= 0; value2--) if (arg2[value2] !== void 0) try {
      arg4 = value(arg2[value2].iterator, arg3, arg4);
    } catch (error) {
      arg3 = "throw", arg4 = error;
    }
    if (arg3 === "throw") throw arg4;
    return arg4;
  };
});

var const_jt = fn_S.cw(arg => {
  var value = const_At(),
    value2 = const_bt(),
    value3 = const_di();
  arg.exports = function (arg2, arg3, arg4) {
    var value4, value5;
    value2(arg2);
    try {
      if (value4 = value3(arg2, "return"), !value4) {
        if (arg3 === "throw") throw arg4;
        return arg4;
      }
      value4 = value(value4, arg2);
    } catch (error) {
      value5 = !0, value4 = error;
    }
    if (arg3 === "throw") throw arg4;
    if (value5) throw value4;
    return value2(value4), arg4;
  };
});

var const_Ps = fn_S.cw(arg => {
  var value = const_At(),
    value2 = const_fi(),
    value3 = const_oi(),
    value4 = const_lo(),
    value5 = const_se(),
    value6 = const_ui(),
    value7 = const_di(),
    IteratorPrototype = const_Wn().IteratorPrototype,
    value8 = fn_oo(),
    value9 = const_jt(),
    value10 = const_ko(),
    value11 = fn_Io(),
    value12 = value5("toStringTag"),
    value13 = "IteratorHelper",
    value14 = "WrapForValidIterator",
    value15 = "normal",
    value16 = "throw",
    set2 = value6.set,
    fn = function (arg2) {
      var value19 = value6.getterFor(arg2 ? value14 : value13);
      return value4(value2(IteratorPrototype), {
        next: function () {
          var value20 = value19(this);
          if (arg2) return value20.nextHandler();
          if (value20.done) return value8(void 0, !0);
          try {
            var value21 = value20.nextHandler();
            return value20.done && value11(value20), value20.returnHandlerResult ? value21 : value8(value21, value20.done);
          } catch (error) {
            throw value20.done = !0, value11(value20), error;
          }
        },
        return: function () {
          var value20 = value19(this),
            iterator = value20.iterator,
            inner = value20.inner,
            openIters = value20.openIters,
            done = value20.done;
          if (value20.done = !0, arg2) {
            var value21 = value7(iterator, "return");
            return value21 ? value(value21, iterator) : value8(void 0, !0);
          }
          if (value11(value20), done) return value8(void 0, !0);
          if (inner) try {
            value9(inner.iterator, value15);
          } catch (error) {
            return value9(iterator, value16, error);
          }
          if (openIters) try {
            value10(openIters, value15);
          } catch (error) {
            if (iterator) return value9(iterator, value16, error);
            throw error;
          }
          return iterator && value9(iterator, value15), value8(void 0, !0);
        }
      });
    },
    value17 = fn(!0),
    value18 = fn(!1);
  value3(value18, value12, "Iterator Helper"), arg.exports = function (nextHandler, arg2, arg3) {
    var fn2 = function (arg4, arg5) {
      arg5 ? (arg5.iterator = arg4.iterator, arg5.next = arg4.next) : arg5 = arg4, arg5.type = arg2 ? value14 : value13, arg5.returnHandlerResult = !!arg3, arg5.nextHandler = nextHandler, arg5.counter = 0, arg5.done = !1, set2(this, arg5);
    };
    return fn2.prototype = arg2 ? value17 : value18, fn2;
  };
});

var fn_Is = () => fn_S(684);

var const_Ae = fn_S.cw(arg => {
  var value = const_gt();
  arg.exports = function (arg2, arg3) {
    var Iterator2 = value.Iterator,
      value2 = Iterator2 && Iterator2.prototype,
      value3 = value2 && value2[arg2],
      value4 = !1;
    if (value3) try {
      value3.call({
        next: function () {
          return {
            done: !0
          };
        },
        return: function () {
          value4 = !0;
        }
      }, -1);
    } catch (error) {
      error instanceof arg3 || (value4 = !1);
    }
    if (!value4) return value3;
  };
});

var const_Wn = fn_S.cw(arg => {
  var value = const_wt(),
    value2 = const_Ct(),
    value3 = const_Ut(),
    value4 = const_fi(),
    value5 = const_br(),
    value6 = const_ci(),
    value7 = const_se(),
    value8 = const_zt(),
    value9 = value7("iterator"),
    IteratorPrototype,
    value10,
    value11;
  [].keys && (value11 = [].keys(), "next" in value11 && (value10 = value5(value5(value11)), value10 !== Object.prototype && (IteratorPrototype = value10)));
  var value12 = !value3(IteratorPrototype) || value(function () {
    var value13 = {};
    return IteratorPrototype[value9].call(value13) !== value13;
  });
  value12 ? IteratorPrototype = {} : value8 && (IteratorPrototype = value4(IteratorPrototype)), value2(IteratorPrototype[value9]) || value6(IteratorPrototype, value9, function () {
    return this;
  }), arg.exports = {
    IteratorPrototype
  };
});

var fn_Oo2 = () => fn_S(269);

var const_cs = fn_S.cw(arg => {
  var value = fn_Zo();
  arg.exports = function (arg2) {
    return value(arg2.length);
  };
});

var const_zn = fn_S.cw(arg => {
  var value = const_pt(),
    value2 = const_wt(),
    value3 = const_Ct(),
    value4 = const_Bt2(),
    value5 = const_Lt(),
    CONFIGURABLE = const_vo().CONFIGURABLE,
    value6 = const_So2(),
    value7 = const_ui(),
    enforce = value7.enforce,
    get = value7.get,
    value8 = String,
    defineProperty = Object.defineProperty,
    value9 = value("".slice),
    value10 = value("".replace),
    value11 = value([].join),
    value12 = value5 && !value2(function () {
      return defineProperty(function () {}, "length", {
        value: 8
      }).length !== 8;
    }),
    value13 = String(String).split("String"),
    value14 = arg.exports = function (arg2, value15, arg3) {
      value9(value8(value15), 0, 7) === "Symbol(" && (value15 = "[" + value10(value8(value15), /^Symbol\(([^)]*)\).*$/, "$1") + "]"), arg3 && arg3.getter && (value15 = "get " + value15), arg3 && arg3.setter && (value15 = "set " + value15), (!value4(arg2, "name") || CONFIGURABLE && arg2.name !== value15) && (value5 ? defineProperty(arg2, "name", {
        value: value15,
        configurable: !0
      }) : arg2.name = value15), value12 && arg3 && value4(arg3, "arity") && arg2.length !== arg3.arity && defineProperty(arg2, "length", {
        value: arg3.arity
      });
      try {
        arg3 && value4(arg3, "constructor") && arg3.constructor ? value5 && defineProperty(arg2, "prototype", {
          writable: !1
        }) : arg2.prototype && (arg2.prototype = void 0);
      } catch {}
      var value16 = enforce(arg2);
      return value4(value16, "source") || (value16.source = value11(value13, typeof value15 == "string" ? value15 : "")), arg2;
    };
  Function.prototype.toString = value14(function () {
    return value3(this) && get(this).source || value6(this);
  }, "toString");
});

var const_Vn = fn_S.cw(arg => {
  var value = const_pt(),
    prototype = Map.prototype;
  arg.exports = {
    Map,
    set: value(prototype.set),
    get: value(prototype.get),
    has: value(prototype.has),
    remove: value(prototype.delete),
    proto: prototype
  };
});

var const_Mo2 = fn_S.cw(arg => {
  var value = const_wt();
  arg.exports = !value(function () {
    var value2 = "9007199254740993",
      value3 = JSON.rawJSON(value2);
    return !JSON.isRawJSON(value3) || JSON.stringify(value3) !== value2;
  });
});

var const_Xn = fn_S.cw(arg => {
  var value = const_Nt(),
    value2 = TypeError,
    fn = function (arg2) {
      var value3, value4;
      this.promise = new arg2(function (arg3, arg4) {
        if (value3 !== void 0 || value4 !== void 0) throw new value2("Bad Promise constructor");
        value3 = arg3, value4 = arg4;
      }), this.resolve = value(value3), this.reject = value(value4);
    };
  arg.exports.f = function (arg2) {
    return new fn(arg2);
  };
});

var const_Fo2 = fn_S.cw(arg => {
  var value = const_vi();
  arg.exports = function (arg2, arg3) {
    return arg2 === void 0 ? arguments.length < 2 ? "" : arg3 : value(arg2);
  };
});

var fn_Yn = () => fn_S(149);

var const_fi = fn_S.cw(arg => {
  var value = const_bt(),
    value2 = const_Ro2(),
    value3 = const_fr(),
    value4 = const_mr(),
    value5 = const_wo(),
    value6 = const_Un(),
    value7 = const_Ar(),
    value8 = ">",
    value9 = "<",
    value10 = "prototype",
    value11 = "script",
    value12 = value7("IE_PROTO"),
    fn = function () {},
    fn2 = function (arg2) {
      return value9 + value11 + value8 + arg2 + value9 + "/" + value11 + value8;
    },
    fn3 = function (arg2) {
      arg2.write(fn2("")), arg2.close();
      var Object2 = arg2.parentWindow.Object;
      return arg2 = null, Object2;
    },
    fn4 = function () {
      var value13 = value6("iframe"),
        value14 = "java" + value11 + ":",
        document2;
      return value13.style.display = "none", value5.appendChild(value13), value13.src = String(value14), document2 = value13.contentWindow.document, document2.open(), document2.write(fn2("document.F=Object")), document2.close(), document2.F;
    },
    activeXObject,
    fn5 = function () {
      try {
        activeXObject = new ActiveXObject("htmlfile");
      } catch {}
      fn5 = typeof document < "u" ? document.domain && activeXObject ? fn3(activeXObject) : fn4() : fn3(activeXObject);
      for (var length = value3.length; length--;) delete fn5[value10][value3[length]];
      return fn5();
    };
  value4[value12] = !0, arg.exports = Object.create || function (arg2, arg3) {
    var value13;
    return arg2 !== null ? (fn[value10] = value(arg2), value13 = new fn(), fn[value10] = null, value13[value12] = arg2) : value13 = fn5(), arg3 === void 0 ? value13 : value2.f(value13, arg3);
  };
});

var const_Ro2 = fn_S.cw((arg, arg2) => {
  var value = const_Lt(),
    value2 = const_aa(),
    value3 = const_Oe(),
    value4 = const_bt(),
    value5 = const_mi(),
    value6 = const_Lo2();
  arg2.f = value && !value2 ? Object.defineProperties : function (arg3, arg4) {
    value4(arg3);
    for (var value7 = value5(arg4), value8 = value6(arg4), length = value8.length, count = 0, value9; length > count;) value3.f(arg3, value9 = value8[count++], value7[value9]);
    return arg3;
  };
});

var const_Oe = fn_S.cw((arg, arg2) => {
  var value = const_Lt(),
    value2 = const_Sn(),
    value3 = const_aa(),
    value4 = const_bt(),
    value5 = const_ia(),
    value6 = TypeError,
    defineProperty = Object.defineProperty,
    getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor,
    value7 = "enumerable",
    value8 = "configurable",
    value9 = "writable";
  arg2.f = value ? value3 ? function (arg3, arg4, arg5) {
    if (value4(arg3), arg4 = value5(arg4), value4(arg5), typeof arg3 == "function" && arg4 === "prototype" && "value" in arg5 && value9 in arg5 && !arg5[value9]) {
      var value10 = getOwnPropertyDescriptor(arg3, arg4);
      value10 && value10[value9] && (arg3[arg4] = arg5.value, arg5 = {
        configurable: value8 in arg5 ? arg5[value8] : value10[value8],
        enumerable: value7 in arg5 ? arg5[value7] : value10[value7],
        writable: !1
      });
    }
    return defineProperty(arg3, arg4, arg5);
  } : defineProperty : function (arg3, arg4, arg5) {
    if (value4(arg3), arg4 = value5(arg4), value4(arg5), value2) try {
      return defineProperty(arg3, arg4, arg5);
    } catch {}
    if ("get" in arg5 || "set" in arg5) throw new value6("Accessors not supported");
    return "value" in arg5 && (arg3[arg4] = arg5.value), arg3;
  };
});

var const_Kn = fn_S.cw((arg, arg2) => {
  var value = const_Lt(),
    value2 = const_At(),
    value3 = const_Bo2(),
    value4 = const_li(),
    value5 = const_mi(),
    value6 = const_ia(),
    value7 = const_Bt2(),
    value8 = const_Sn(),
    getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
  arg2.f = value ? getOwnPropertyDescriptor : function (arg3, arg4) {
    if (arg3 = value5(arg3), arg4 = value6(arg4), value8) try {
      return getOwnPropertyDescriptor(arg3, arg4);
    } catch {}
    if (value7(arg3, arg4)) return value4(!value2(value3.f, arg3, arg4), arg3[arg4]);
  };
});

var const_Do = fn_S.cw((arg, arg2) => {
  var value = const_qn(),
    value2 = const_fr(),
    value3 = value2.concat("length", "prototype");
  arg2.f = Object.getOwnPropertyNames || function (arg3) {
    return value(arg3, value3);
  };
});

var fn_No = () => fn_S(717);

var const_br = fn_S.cw(arg => {
  var value = const_Bt2(),
    value2 = const_Ct(),
    value3 = fn_Tr(),
    value4 = const_Ar(),
    value5 = const_ao(),
    value6 = value4("IE_PROTO"),
    value7 = Object,
    prototype = value7.prototype;
  arg.exports = value5 ? value7.getPrototypeOf : function (arg2) {
    var value8 = value3(arg2);
    if (value(value8, value6)) return value8[value6];
    var constructor = value8.constructor;
    return value2(constructor) && value8 instanceof constructor ? constructor.prototype : value8 instanceof value7 ? prototype : null;
  };
});

var const_pi = fn_S.cw(arg => {
  var value = const_pt();
  arg.exports = value({}.isPrototypeOf);
});

var const_qn = fn_S.cw(arg => {
  var value = const_pt(),
    value2 = const_Bt2(),
    value3 = const_mi(),
    indexOf = const_hr().indexOf,
    value4 = const_mr(),
    value5 = value([].push);
  arg.exports = function (arg2, arg3) {
    var value6 = value3(arg2),
      count = 0,
      list = [],
      value7;
    for (value7 in value6) !value2(value4, value7) && value2(value6, value7) && value5(list, value7);
    for (; arg3.length > count;) value2(value6, value7 = arg3[count++]) && (~indexOf(list, value7) || value5(list, value7));
    return list;
  };
});

var const_Lo2 = fn_S.cw(arg => {
  var value = const_qn(),
    value2 = const_fr();
  arg.exports = Object.keys || function (arg2) {
    return value(arg2, value2);
  };
});

var const_Bo2 = fn_S.cw((arg, arg2) => {
  var propertyIsEnumerable = {}.propertyIsEnumerable,
    getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor,
    value = getOwnPropertyDescriptor && !propertyIsEnumerable.call({
      1: 2
    }, 1);
  arg2.f = value ? function (arg3) {
    var value2 = getOwnPropertyDescriptor(this, arg3);
    return !!value2 && value2.enumerable;
  } : propertyIsEnumerable;
});

var const_wr = fn_S.cw(arg => {
  var value = const_pr(),
    value2 = const_Ut(),
    value3 = fn_Qn(),
    value4 = const_Ka();
  arg.exports = Object.setPrototypeOf || ("__proto__" in {} ? function () {
    var value5 = !1,
      value6 = {},
      value7;
    try {
      value7 = value(Object.prototype, "__proto__", "set"), value7(value6, []), value5 = value6 instanceof Array;
    } catch {}
    return function (arg2, __proto__) {
      return value3(arg2), value4(__proto__), value2(arg2) && (value5 ? value7(arg2, __proto__) : arg2.__proto__ = __proto__), arg2;
    };
  }() : void 0);
});

var const_Uo2 = fn_S.cw(arg => {
  var value = const_At(),
    value2 = const_Ct(),
    value3 = const_Ut(),
    value4 = TypeError;
  arg.exports = function (arg2, arg3) {
    var toString, value5;
    if (arg3 === "string" && value2(toString = arg2.toString) && !value3(value5 = value(toString, arg2)) || value2(toString = arg2.valueOf) && !value3(value5 = value(toString, arg2)) || arg3 !== "string" && value2(toString = arg2.toString) && !value3(value5 = value(toString, arg2))) return value5;
    throw new value4("Can't convert object to primitive value");
  };
});

var const_jo = fn_S.cw(arg => {
  var value = const_ke(),
    value2 = const_pt(),
    value3 = const_Do(),
    value4 = fn_No(),
    value5 = const_bt(),
    value6 = value2([].concat);
  arg.exports = value("Reflect", "ownKeys") || function (arg2) {
    var value7 = value3.f(value5(arg2)),
      value8 = value4.f;
    return value8 ? value6(value7, value8(arg2)) : value7;
  };
});

var const_Jn = fn_S.cw(arg => {
  var value = const_pt(),
    value2 = const_Bt2(),
    value3 = SyntaxError,
    value4 = parseInt,
    fromCharCode = String.fromCharCode,
    value5 = value("".charAt),
    value6 = value("".slice),
    value7 = value(/./.exec),
    value8 = {
      '\\"': '"',
      "\\\\": "\\",
      "\\/": "/",
      "\\b": "\b",
      "\\f": "\f",
      "\\n": `
`,
      "\\r": "\r",
      "\\t": "	"
    },
    value9 = /^[\da-f]{4}$/i,
    value10 = /^[\u0000-\u001F]$/;
  arg.exports = function (arg2, end) {
    for (var value11 = !0, value12 = ""; end < arg2.length;) {
      var value13 = value5(arg2, end);
      if (value13 === "\\") {
        var value14 = value6(arg2, end, end + 2);
        if (value2(value8, value14)) value12 += value8[value14], end += 2;else if (value14 === "\\u") {
          end += 2;
          var value15 = value6(arg2, end, end + 4);
          if (!value7(value9, value15)) throw new value3("Bad Unicode escape at: " + end);
          value12 += fromCharCode(value4(value15, 16)), end += 4;
        } else throw new value3('Unknown escape sequence: "' + value14 + '"');
      } else if (value13 === '"') {
        value11 = !1, end++;
        break;
      } else {
        if (value7(value10, value13)) throw new value3("Bad control character in string literal at: " + end);
        value12 += value13, end++;
      }
    }
    if (value11) throw new value3("Unterminated string at: " + end);
    return {
      value: value12,
      end
    };
  };
});

var fn_Ho2 = () => fn_S(103);

var const_So3 = fn_S.cw(arg => {
  var value = const_bt(),
    value2 = const_Ut(),
    value3 = const_Xn();
  arg.exports = function (arg2, arg3) {
    if (value(arg2), value2(arg3) && arg3.constructor === arg2) return arg3;
    var value4 = value3.f(arg2),
      resolve = value4.resolve;
    return resolve(arg3), value4.promise;
  };
});

var fn_Qn = () => fn_S(750);

var const__r = fn_S.cw(arg => {
  var value = const_fe(),
    value2 = const_ks(),
    Set2 = value.Set,
    add = value.add;
  arg.exports = function (arg2) {
    var value3 = new Set2();
    return value2(arg2, function (arg3) {
      add(value3, arg3);
    }), value3;
  };
});

var const_Go2 = fn_S.cw(arg => {
  var value = const_ze(),
    value2 = const_fe(),
    value3 = const__r(),
    value4 = const_Os(),
    value5 = const_Xe(),
    value6 = const_ks(),
    value7 = const_Ye(),
    has = value2.has,
    remove = value2.remove;
  arg.exports = function (arg2) {
    var value8 = value(this),
      value9 = value5(arg2),
      value10 = value3(value8);
    return value4(value10) <= value9.size ? value6(value10, function (arg3) {
      value9.includes(arg3) && remove(value10, arg3);
    }) : value7(value9.getIterator(), function (arg3) {
      has(value10, arg3) && remove(value10, arg3);
    }), value10;
  };
});

var const_fe = fn_S.cw(arg => {
  var value = const_pt(),
    prototype = Set.prototype;
  arg.exports = {
    Set,
    add: value(prototype.add),
    has: value(prototype.has),
    remove: value(prototype.delete),
    proto: prototype
  };
});

var const_Wo2 = fn_S.cw(arg => {
  var value = const_ze(),
    value2 = const_fe(),
    value3 = const_Os(),
    value4 = const_Xe(),
    value5 = const_ks(),
    value6 = const_Ye(),
    Set2 = value2.Set,
    add = value2.add,
    has = value2.has;
  arg.exports = function (arg2) {
    var value7 = value(this),
      value8 = value4(arg2),
      value9 = new Set2();
    return value3(value7) > value8.size ? value6(value8.getIterator(), function (arg3) {
      has(value7, arg3) && add(value9, arg3);
    }) : value5(value7, function (arg3) {
      value8.includes(arg3) && add(value9, arg3);
    }), value9;
  };
});

var const_zo = fn_S.cw(arg => {
  var value = const_ze(),
    has = const_fe().has,
    value2 = const_Os(),
    value3 = const_Xe(),
    value4 = const_ks(),
    value5 = const_Ye(),
    value6 = const_jt();
  arg.exports = function (arg2) {
    var value7 = value(this),
      value8 = value3(arg2);
    if (value2(value7) <= value8.size) return value4(value7, function (arg3) {
      if (value8.includes(arg3)) return !1;
    }, !0) !== !1;
    var iterator = value8.getIterator();
    return value5(iterator, function (arg3) {
      if (has(value7, arg3)) return value6(iterator.iterator, "normal", !1);
    }) !== !1;
  };
});

var const_Vo2 = fn_S.cw(arg => {
  var value = const_ze(),
    value2 = const_Os(),
    value3 = const_ks(),
    value4 = const_Xe();
  arg.exports = function (arg2) {
    var value5 = value(this),
      value6 = value4(arg2);
    return value2(value5) > value6.size ? !1 : value3(value5, function (arg3) {
      if (!value6.includes(arg3)) return !1;
    }, !0) !== !1;
  };
});

var const_Xo2 = fn_S.cw(arg => {
  var value = const_ze(),
    has = const_fe().has,
    value2 = const_Os(),
    value3 = const_Xe(),
    value4 = const_Ye(),
    value5 = const_jt();
  arg.exports = function (arg2) {
    var value6 = value(this),
      value7 = value3(arg2);
    if (value2(value6) < value7.size) return !1;
    var iterator = value7.getIterator();
    return value4(iterator, function (arg3) {
      if (!has(value6, arg3)) return value5(iterator.iterator, "normal", !1);
    }) !== !1;
  };
});

var const_ks = fn_S.cw(arg => {
  var value = const_pt(),
    value2 = const_Ye(),
    value3 = const_fe(),
    Set2 = value3.Set,
    proto = value3.proto,
    value4 = value(proto.forEach),
    value5 = value(proto.keys),
    next = value5(new Set2()).next;
  arg.exports = function (arg2, arg3, arg4) {
    return arg4 ? value2({
      iterator: value5(arg2),
      next
    }, arg3) : value4(arg2, arg3);
  };
});

var const_Ke2 = fn_S.cw(arg => {
  var value = const_ke(),
    fn = function (size) {
      return {
        size,
        has: function () {
          return !1;
        },
        keys: function () {
          return {
            next: function () {
              return {
                done: !0
              };
            }
          };
        }
      };
    },
    fn2 = function (size) {
      return {
        size,
        has: function () {
          return !0;
        },
        keys: function () {
          throw new Error("e");
        }
      };
    };
  arg.exports = function (arg2, arg3) {
    var value2 = value("Set");
    try {
      new value2()[arg2](fn(0));
      try {
        return new value2()[arg2](fn(-1)), !1;
      } catch {
        if (!arg3) return !0;
        try {
          return new value2()[arg2](fn2(-1 / 0)), !1;
        } catch {
          var value3 = new value2([1, 2]);
          return arg3(value3[arg2](fn2(1 / 0)));
        }
      }
    } catch {
      return !1;
    }
  };
});

var fn_Zn = () => fn_S(835);

var const_Os = fn_S.cw(arg => {
  var value = const_pr(),
    value2 = const_fe();
  arg.exports = value(value2.proto, "size", "get") || function (arg2) {
    return arg2.size;
  };
});

var const_Yo2 = fn_S.cw(arg => {
  var value = const_ze(),
    value2 = const_fe(),
    value3 = const__r(),
    value4 = const_Xe(),
    value5 = const_Ye(),
    add = value2.add,
    has = value2.has,
    remove = value2.remove;
  arg.exports = function (arg2) {
    var value6 = value(this),
      iterator = value4(arg2).getIterator(),
      value7 = value3(value6);
    return value5(iterator, function (arg3) {
      has(value6, arg3) ? remove(value7, arg3) : add(value7, arg3);
    }), value7;
  };
});

var const_Ko2 = fn_S.cw(arg => {
  var value = const_ze(),
    add = const_fe().add,
    value2 = const__r(),
    value3 = const_Xe(),
    value4 = const_Ye();
  arg.exports = function (arg2) {
    var value5 = value(this),
      iterator = value3(arg2).getIterator(),
      value6 = value2(value5);
    return value4(iterator, function (arg3) {
      add(value6, arg3);
    }), value6;
  };
});

var const_Ar = fn_S.cw(arg => {
  var value = const_ta(),
    value2 = const_bi(),
    value3 = value("keys");
  arg.exports = function (arg2) {
    return value3[arg2] || (value3[arg2] = value2(arg2));
  };
});

var const_Sr = fn_S.cw(arg => {
  var value = const_zt(),
    value2 = const_gt(),
    value3 = const_ur(),
    value4 = "__core-js_shared__",
    value5 = arg.exports = value2[value4] || value3(value4, {});
  (value5.versions || (value5.versions = [])).push({
    version: "3.51.0",
    mode: value ? "pure" : "global",
    copyright: "\xA9 2013\u20132025 Denis Pushkarev (zloirock.ru), 2025\u20132026 CoreJS Company (core-js.io). All rights reserved.",
    license: "https://github.com/zloirock/core-js/blob/v3.51.0/LICENSE",
    source: "https://github.com/zloirock/core-js"
  });
});

var const_ta = fn_S.cw(arg => {
  var value = const_Sr(),
    create = Object.create || Object;
  arg.exports = function (arg2, arg3) {
    return value[arg2] || (value[arg2] = arg3 || create(null));
  };
});

var const_gi = fn_S.cw(arg => {
  var value = const_fo(),
    value2 = const_wt(),
    value3 = const_gt(),
    String2 = value3.String;
  arg.exports = !!Object.getOwnPropertySymbols && !value2(function () {
    var value4 = Symbol("symbol detection");
    return !String2(value4) || !(Object(value4) instanceof Symbol) || !Symbol.sham && value && value < 41;
  });
});

var const_qo = fn_S.cw(arg => {
  var value = const_pt();
  arg.exports = value(1.1.valueOf);
});

var const_Jo2 = fn_S.cw(arg => {
  var value = fn_Er(),
    max = Math.max,
    min = Math.min;
  arg.exports = function (arg2, arg3) {
    var value2 = value(arg2);
    return value2 < 0 ? max(value2 + arg3, 0) : min(value2, arg3);
  };
});

var const_Qo2 = fn_S.cw(arg => {
  var value = const_sa(),
    value2 = TypeError;
  arg.exports = function (arg2) {
    var value3 = value(arg2, "number");
    if (typeof value3 == "number") throw new value2("Can't convert number to bigint");
    return BigInt(value3);
  };
});

var const_mi = fn_S.cw(arg => {
  var value = const__o(),
    value2 = fn_Qn();
  arg.exports = function (arg2) {
    return value(value2(arg2));
  };
});

var fn_Er = () => fn_S(291);

var fn_Zo = () => fn_S(14);

var fn_Tr = () => fn_S(981);

var fn_ea = () => fn_S(590);

var const_sa = fn_S.cw(arg => {
  var value = const_At(),
    value2 = const_Ut(),
    value3 = const_yr(),
    value4 = const_di(),
    value5 = const_Uo2(),
    value6 = const_se(),
    value7 = TypeError,
    value8 = value6("toPrimitive");
  arg.exports = function (arg2, arg3) {
    if (!value2(arg2) || value3(arg2)) return arg2;
    var value9 = value4(arg2, value8),
      value10;
    if (value9) {
      if (arg3 === void 0 && (arg3 = "default"), value10 = value(value9, arg2, arg3), !value2(value10) || value3(value10)) return value10;
      throw new value7("Can't convert object to primitive value");
    }
    return arg3 === void 0 && (arg3 = "number"), value5(arg2, arg3);
  };
});

var const_ia = fn_S.cw(arg => {
  var value = const_sa(),
    value2 = const_yr();
  arg.exports = function (arg2) {
    var value3 = value(arg2, "string");
    return value2(value3) ? value3 : value3 + "";
  };
});

var const_tl = fn_S.cw(arg => {
  var value = const_se(),
    value2 = value("toStringTag"),
    value3 = {};
  value3[value2] = "z", arg.exports = String(value3) === "[object z]";
});

var const_vi = fn_S.cw(arg => {
  var value = const_ai(),
    value2 = String;
  arg.exports = function (arg2) {
    if (value(arg2) === "Symbol") throw new TypeError("Cannot convert a Symbol value to a string");
    return value2(arg2);
  };
});

var const_yi = fn_S.cw(arg => {
  var value = String;
  arg.exports = function (arg2) {
    try {
      return value(arg2);
    } catch {
      return "Object";
    }
  };
});

var const_bi = fn_S.cw(arg => {
  var value = const_pt(),
    count = 0,
    value2 = Math.random(),
    value3 = value(1.1.toString);
  arg.exports = function (arg2) {
    return "Symbol(" + (arg2 === void 0 ? "" : arg2) + ")_" + value3(++count + value2, 36);
  };
});

var const_ra = fn_S.cw(arg => {
  var value = const_gt(),
    value2 = const_pt(),
    value3 = const_Rn(),
    value4 = fn_Mn(),
    value5 = const_Bt2(),
    value6 = fn_Nn(),
    value7 = fn_jn(),
    value8 = const_ni(),
    c2i = value6.c2i,
    c2iUrl = value6.c2iUrl,
    SyntaxError2 = value.SyntaxError,
    TypeError2 = value.TypeError,
    Array2 = value.Array,
    value9 = value2("".charAt),
    floor2 = Math.floor,
    fn = function (arg2, arg3) {
      for (var length = arg2.length; arg3 < length; arg3++) {
        var value10 = value9(arg2, arg3);
        if (value10 !== " " && value10 !== "	" && value10 !== `
` && value10 !== "\f" && value10 !== "\r") break;
      }
      return arg3;
    },
    fn2 = function (arg2, arg3, arg4) {
      var length = arg2.length;
      length < 4 && (arg2 += length === 2 ? "AA" : "A");
      var value10 = (arg3[value9(arg2, 0)] << 18) + (arg3[value9(arg2, 1)] << 12) + (arg3[value9(arg2, 2)] << 6) + arg3[value9(arg2, 3)],
        list = [value10 >> 16 & 255, value10 >> 8 & 255, value10 & 255];
      if (length === 2) {
        if (arg4 && list[1] !== 0) throw new SyntaxError2("Extra bits");
        return [list[0]];
      }
      if (length === 3) {
        if (arg4 && list[2] !== 0) throw new SyntaxError2("Extra bits");
        return [list[0], list[1]];
      }
      return list;
    },
    fn3 = function (arg2, arg3, arg4) {
      for (var length = arg3.length, count = 0; count < length; count++) arg2[arg4 + count] = arg3[count];
      return arg4 + length;
    };
  arg.exports = function (arg2, arg3, arg4, arg5) {
    value4(arg2), value3(arg3);
    var value10 = value7(arg3) === "base64" ? c2i : c2iUrl,
      value11 = arg3 ? arg3.lastChunkHandling : void 0;
    if (value11 === void 0 && (value11 = "loose"), value11 !== "loose" && value11 !== "strict" && value11 !== "stop-before-partial") throw new TypeError2("Incorrect `lastChunkHandling` option");
    arg4 && value8(arg4.buffer);
    var length = arg2.length,
      bytes = arg4 || Array2(floor2(length * 3 / 4)),
      written = 0,
      read = 0,
      value12 = "",
      count = 0;
    if (arg5) for (;;) {
      if (count = fn(arg2, count), count === length) {
        if (value12.length > 0) {
          if (value11 === "stop-before-partial") break;
          if (value11 === "loose") {
            if (value12.length === 1) throw new SyntaxError2("Malformed padding: exactly one additional character");
            written = fn3(bytes, fn2(value12, value10, !1), written);
          } else throw new SyntaxError2("Missing padding");
        }
        read = length;
        break;
      }
      var value13 = value9(arg2, count);
      if (++count, value13 === "=") {
        if (value12.length < 2) throw new SyntaxError2("Padding is too early");
        if (count = fn(arg2, count), value12.length === 2) {
          if (count === length) {
            if (value11 === "stop-before-partial") break;
            throw new SyntaxError2("Malformed padding: only one =");
          }
          value9(arg2, count) === "=" && (++count, count = fn(arg2, count));
        }
        if (count < length) throw new SyntaxError2("Unexpected character after padding");
        written = fn3(bytes, fn2(value12, value10, value11 === "strict"), written), read = length;
        break;
      }
      if (!value5(value10, value13)) throw new SyntaxError2("Unexpected character");
      var value14 = arg5 - written;
      if (value14 === 1 && value12.length === 2 || value14 === 2 && value12.length === 3 || (value12 += value13, value12.length === 4 && (written = fn3(bytes, fn2(value12, value10, !1), written), value12 = "", read = count, written === arg5))) break;
    }
    return arg4 || (bytes.length = written), {
      bytes,
      read,
      written
    };
  };
});

var const_el = fn_S.cw(arg => {
  var value = const_gt(),
    value2 = const_pt(),
    Uint8Array2 = value.Uint8Array,
    SyntaxError2 = value.SyntaxError,
    min = Math.min,
    value3 = value2("".match);
  arg.exports = function (arg2, arg3) {
    var length = arg2.length;
    if (length % 2 !== 0) throw new SyntaxError2("String should be an even number of characters");
    for (var value4 = arg3 ? min(arg3.length, length / 2) : length / 2, bytes = arg3 || new Uint8Array2(value4), value5 = value3(arg2, /[\S\s]{2}/g), count = 0; count < value4; count++) {
      var value6 = +("0x" + value5[count] + "0");
      if (value6 !== value6) throw new SyntaxError2("String should only contain hex characters");
      bytes[count] = value6 >> 4;
    }
    return {
      bytes,
      read: count << 1
    };
  };
});

var const_sl = fn_S.cw(arg => {
  var value = const_wt(),
    value2 = const_se(),
    value3 = const_Lt(),
    value4 = const_zt(),
    value5 = value2("iterator");
  arg.exports = !value(function () {
    var uRL = new URL("b?a=1&b=2&c=3", "https://a"),
      searchParams = uRL.searchParams,
      uRLSearchParams = new URLSearchParams("a=1&a=2&b=3"),
      value6 = "";
    return uRL.pathname = "c%20d", searchParams.forEach(function (searchParam, index) {
      searchParams.delete("b"), value6 += index + searchParam;
    }), uRLSearchParams.delete("a", 2), uRLSearchParams.delete("b", void 0), value4 && (!uRL.toJSON || !uRLSearchParams.has("a", 1) || uRLSearchParams.has("a", 2) || !uRLSearchParams.has("a", void 0) || uRLSearchParams.has("b")) || !searchParams.size && (value4 || !value3) || !searchParams.sort || uRL.href !== "https://a/c%20d?a=1&c=3" || searchParams.get("c") !== "3" || String(new URLSearchParams("?a=1")) !== "a=1" || !searchParams[value5] || new URL("https://a@b").username !== "a" || new URLSearchParams(new URLSearchParams("a=b")).get("a") !== "b" || new URL("https://\u0442\u0435\u0441\u0442").host !== "xn--e1aybc" || new URL("https://a#\u0431").hash !== "#%D0%B1" || value6 !== "a1c3" || new URL("https://x", void 0).host !== "x";
  });
});

var const_na = fn_S.cw(arg => {
  var value = const_gi();
  arg.exports = value && !Symbol.sham && typeof Symbol.iterator == "symbol";
});

var const_aa = fn_S.cw(arg => {
  var value = const_Lt(),
    value2 = const_wt();
  arg.exports = value && value2(function () {
    return Object.defineProperty(function () {}, "prototype", {
      value: 42,
      writable: !1
    }).prototype !== 42;
  });
});

var fn_il = () => fn_S(812);

var const_rl = fn_S.cw(arg => {
  var value = const_gt(),
    value2 = const_Ct(),
    WeakMap2 = value.WeakMap;
  arg.exports = value2(WeakMap2) && /native code/.test(String(WeakMap2));
});

var const_wi = fn_S.cw(arg => {
  var value = const_pt(),
    prototype = WeakMap.prototype;
  arg.exports = {
    WeakMap,
    set: value(prototype.set),
    get: value(prototype.get),
    has: value(prototype.has),
    remove: value(prototype.delete)
  };
});

var const_se = fn_S.cw(arg => {
  var value = const_gt(),
    value2 = const_ta(),
    value3 = const_Bt2(),
    value4 = const_bi(),
    value5 = const_gi(),
    value6 = const_na(),
    Symbol2 = value.Symbol,
    value7 = value2("wks"),
    value8 = value6 ? Symbol2.for || Symbol2 : Symbol2 && Symbol2.withoutSetter || value4;
  arg.exports = function (arg2) {
    return value3(value7, arg2) || (value7[arg2] = value5 && value3(Symbol2, arg2) ? Symbol2[arg2] : value8("Symbol." + arg2)), value7[arg2];
  };
});

var const_nl = fn_S.cw(() => {
  var value = const_rt(),
    includes = const_hr().includes,
    value2 = const_wt(),
    value3 = const_Qa2(),
    value4 = value2(function () {
      return !Array(1).includes();
    }),
    value5 = value2(function () {
      return [, 1].includes(void 0, 1);
    });
  value({
    target: "Array",
    proto: !0,
    forced: value4 || value5
  }, {
    includes: function (arg) {
      return includes(this, arg, arguments.length > 1 ? arguments[1] : void 0);
    }
  }), value3("includes");
});

var const_al = fn_S.cw(() => {
  var value = const_rt(),
    value2 = fn_Tr(),
    value3 = const_cs(),
    value4 = const_io(),
    value5 = fn_co(),
    value6 = const_wt(),
    value7 = value6(function () {
      return [].push.call({
        length: 4294967296
      }, 1) !== 4294967297;
    }),
    fn = function () {
      try {
        Object.defineProperty([], "length", {
          writable: !1
        }).push();
      } catch (error) {
        return error instanceof TypeError;
      }
    },
    forced = value7 || !fn();
  value({
    target: "Array",
    proto: !0,
    arity: 1,
    forced
  }, {
    push: function (arg) {
      var value8 = value2(this),
        value9 = value3(value8),
        length = arguments.length;
      value5(value9 + length);
      for (var count = 0; count < length; count++) value8[value9] = arguments[count], value9++;
      return value4(value8, value9), value9;
    }
  });
});

var const_ol = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_gt(),
    value3 = const_Fn(),
    value4 = const_bt(),
    value5 = const_Ct(),
    value6 = const_br(),
    value7 = const_Bn(),
    value8 = const_dr(),
    value9 = const_wt(),
    value10 = const_Bt2(),
    value11 = const_se(),
    IteratorPrototype = const_Wn().IteratorPrototype,
    value12 = const_Lt(),
    value13 = const_zt(),
    value14 = "constructor",
    value15 = "Iterator",
    value16 = value11("toStringTag"),
    value17 = TypeError,
    value18 = value2[value15],
    forced = value13 || !value5(value18) || value18.prototype !== IteratorPrototype || !value9(function () {
      value18({});
    }),
    Iterator2 = function () {
      if (value3(this, IteratorPrototype), value6(this) === IteratorPrototype) throw new value17("Abstract class Iterator not directly constructable");
    },
    fn = function (arg, arg2) {
      value12 ? value7(IteratorPrototype, arg, {
        configurable: !0,
        get: function () {
          return arg2;
        },
        set: function (arg3) {
          if (value4(this), this === IteratorPrototype) throw new value17("You can't redefine this property");
          value10(this, arg) ? this[arg] = arg3 : value8(this, arg, arg3);
        }
      }) : IteratorPrototype[arg] = arg2;
    };
  value10(IteratorPrototype, value16) || fn(value16, value15), (forced || !value10(IteratorPrototype, value14) || IteratorPrototype[value14] === Object) && fn(value14, Iterator2), Iterator2.prototype = IteratorPrototype, value({
    global: !0,
    constructor: !0,
    forced
  }, {
    Iterator: Iterator2
  });
});

var const_ll = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_At(),
    value3 = const_bt(),
    value4 = fn_ee(),
    value5 = fn_Yn(),
    value6 = fn_ea(),
    value7 = const_jt(),
    value8 = const_Ps(),
    value9 = fn_Is(),
    value10 = const_Ae(),
    value11 = const_zt(),
    value12 = RangeError,
    value13 = 1 / 0,
    value14 = !value11 && !value9("drop", 0),
    value15 = !value11 && !value14 && value10("drop", RangeError),
    forced = value11 || value14 || value15 || !function () {
      try {
        Iterator.prototype.drop.call({
          next: function () {
            return {
              done: !0
            };
          }
        }, 9007199254740992);
      } catch (error) {
        return error instanceof value12;
      }
    }(),
    value16 = value8(function () {
      for (var iterator = this.iterator, next = this.next, value17, value18; this.remaining;) if (this.remaining--, value17 = value3(value2(next, iterator)), value18 = this.done = !!value17.done, value18) return;
      if (value17 = value3(value2(next, iterator)), value18 = this.done = !!value17.done, !value18) return value17.value;
    });
  value({
    target: "Iterator",
    proto: !0,
    real: !0,
    forced
  }, {
    drop: function (arg) {
      value3(this);
      var remaining;
      try {
        if (remaining = value6(value5(+arg)), remaining > 9007199254740991 && remaining !== value13) throw new value12("The argument should be a safe integer");
      } catch (error) {
        value7(this, "throw", error);
      }
      return value15 ? value2(value15, this, remaining) : new value16(value4(this), {
        remaining
      });
    }
  });
});

var const_cl = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_At(),
    value3 = const_ls(),
    value4 = const_Nt(),
    value5 = const_bt(),
    value6 = fn_ee(),
    value7 = const_jt(),
    value8 = const_Ae(),
    forced = value8("every", TypeError);
  value({
    target: "Iterator",
    proto: !0,
    real: !0,
    forced
  }, {
    every: function (arg) {
      value5(this);
      try {
        value4(arg);
      } catch (error) {
        value7(this, "throw", error);
      }
      if (forced) return value2(forced, this, arg);
      var value9 = value6(this),
        count = 0;
      return !value3(value9, function (arg2, arg3) {
        if (!arg(arg2, count++)) return arg3();
      }, {
        IS_RECORD: !0,
        INTERRUPTED: !0
      }).stopped;
    }
  });
});

var const_hl = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_At(),
    value3 = const_Nt(),
    value4 = const_bt(),
    value5 = fn_ee(),
    value6 = const_Ps(),
    value7 = const_Ln(),
    value8 = const_zt(),
    value9 = const_jt(),
    value10 = fn_Is(),
    value11 = const_Ae(),
    value12 = !value8 && !value10("filter", function () {}),
    value13 = !value8 && !value12 && value11("filter", TypeError),
    forced = value8 || value12 || value13,
    value14 = value6(function () {
      for (var iterator = this.iterator, predicate = this.predicate, next = this.next, value15, value16, value17;;) {
        if (value15 = value4(value2(next, iterator)), value16 = this.done = !!value15.done, value16) return;
        if (value17 = value15.value, value7(iterator, predicate, [value17, this.counter++], !0)) return value17;
      }
    });
  value({
    target: "Iterator",
    proto: !0,
    real: !0,
    forced
  }, {
    filter: function (predicate) {
      value4(this);
      try {
        value3(predicate);
      } catch (error) {
        value9(this, "throw", error);
      }
      return value13 ? value2(value13, this, predicate) : new value14(value5(this), {
        predicate
      });
    }
  });
});

var const_dl = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_At(),
    value3 = const_ls(),
    value4 = const_Nt(),
    value5 = const_bt(),
    value6 = fn_ee(),
    value7 = const_jt(),
    value8 = const_Ae(),
    forced = value8("find", TypeError);
  value({
    target: "Iterator",
    proto: !0,
    real: !0,
    forced
  }, {
    find: function (arg) {
      value5(this);
      try {
        value4(arg);
      } catch (error) {
        value7(this, "throw", error);
      }
      if (forced) return value2(forced, this, arg);
      var value9 = value6(this),
        count = 0;
      return value3(value9, function (arg2, arg3) {
        if (arg(arg2, count++)) return arg3(arg2);
      }, {
        IS_RECORD: !0,
        INTERRUPTED: !0
      }).result;
    }
  });
});

var const_ul = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_At(),
    value3 = const_Nt(),
    value4 = const_bt(),
    value5 = fn_ee(),
    value6 = const_bo(),
    value7 = const_Ps(),
    value8 = const_jt(),
    value9 = const_wt(),
    value10 = const_zt(),
    value11 = fn_Is(),
    value12 = const_Ae(),
    value13 = !value10 && value9(function () {
      return [1].values().flatMap(function () {
        return [1];
      }).find(function () {
        return !0;
      }) !== 1;
    }),
    value14 = !value10 && !value13 && !value11("flatMap", function () {}),
    value15 = !value10 && !value13 && !value14 && value12("flatMap", TypeError),
    forced = value10 || value13 || value14 || value15,
    value16 = value7(function () {
      for (var iterator = this.iterator, mapper = this.mapper, value17, inner;;) {
        if (inner = this.inner) try {
          if (value17 = value4(value2(inner.next, inner.iterator)), !value17.done) return value17.value;
          this.inner = null;
        } catch (error) {
          value8(iterator, "throw", error);
        }
        if (value17 = value4(value2(this.next, iterator)), this.done = !!value17.done) return;
        try {
          this.inner = value6(mapper(value17.value, this.counter++), !1);
        } catch (error) {
          value8(iterator, "throw", error);
        }
      }
    });
  value({
    target: "Iterator",
    proto: !0,
    real: !0,
    forced
  }, {
    flatMap: function (mapper) {
      value4(this);
      try {
        value3(mapper);
      } catch (error) {
        value8(this, "throw", error);
      }
      return value15 ? value2(value15, this, mapper) : new value16(value5(this), {
        mapper,
        inner: null
      });
    }
  });
});

var const_fl = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_At(),
    value3 = const_ls(),
    value4 = const_Nt(),
    value5 = const_bt(),
    value6 = fn_ee(),
    value7 = const_jt(),
    value8 = const_Ae(),
    forced = value8("forEach", TypeError);
  value({
    target: "Iterator",
    proto: !0,
    real: !0,
    forced
  }, {
    forEach: function (arg) {
      value5(this);
      try {
        value4(arg);
      } catch (error) {
        value7(this, "throw", error);
      }
      if (forced) return value2(forced, this, arg);
      var value9 = value6(this),
        count = 0;
      value3(value9, function (arg2) {
        arg(arg2, count++);
      }, {
        IS_RECORD: !0
      });
    }
  });
});

var const_pl = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_At(),
    value3 = const_Nt(),
    value4 = const_bt(),
    value5 = fn_ee(),
    value6 = const_Ps(),
    value7 = const_Ln(),
    value8 = const_jt(),
    value9 = fn_Is(),
    value10 = const_Ae(),
    value11 = const_zt(),
    value12 = !value11 && !value9("map", function () {}),
    value13 = !value11 && !value12 && value10("map", TypeError),
    forced = value11 || value12 || value13,
    value14 = value6(function () {
      var iterator = this.iterator,
        value15 = value4(value2(this.next, iterator)),
        value16 = this.done = !!value15.done;
      if (!value16) return value7(iterator, this.mapper, [value15.value, this.counter++], !0);
    });
  value({
    target: "Iterator",
    proto: !0,
    real: !0,
    forced
  }, {
    map: function (mapper) {
      value4(this);
      try {
        value3(mapper);
      } catch (error) {
        value8(this, "throw", error);
      }
      return value13 ? value2(value13, this, mapper) : new value14(value5(this), {
        mapper
      });
    }
  });
});

var const_gl = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_At(),
    value3 = const_ls(),
    value4 = const_Nt(),
    value5 = const_bt(),
    value6 = fn_ee(),
    value7 = const_jt(),
    value8 = const_Ae(),
    forced = value8("some", TypeError);
  value({
    target: "Iterator",
    proto: !0,
    real: !0,
    forced
  }, {
    some: function (arg) {
      value5(this);
      try {
        value4(arg);
      } catch (error) {
        value7(this, "throw", error);
      }
      if (forced) return value2(forced, this, arg);
      var value9 = value6(this),
        count = 0;
      return value3(value9, function (arg2, arg3) {
        if (arg(arg2, count++)) return arg3();
      }, {
        IS_RECORD: !0,
        INTERRUPTED: !0
      }).stopped;
    }
  });
});

var const_ml = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_At(),
    value3 = const_bt(),
    value4 = fn_ee(),
    value5 = fn_Yn(),
    value6 = fn_ea(),
    value7 = const_Ps(),
    value8 = const_jt(),
    value9 = fn_Is(),
    value10 = const_Ae(),
    value11 = const_zt(),
    value12 = RangeError,
    value13 = 1 / 0,
    value14 = !value11 && !value9("take", 1),
    value15 = !value11 && !value14 && value10("take", RangeError),
    forced = value11 || value14 || value15 || !function () {
      try {
        Iterator.prototype.take.call({
          next: function () {
            return {
              done: !0
            };
          }
        }, 9007199254740992);
      } catch (error) {
        return error instanceof value12;
      }
    }(),
    value16 = value7(function () {
      var iterator = this.iterator;
      if (!this.remaining--) return this.done = !0, value8(iterator, "normal", void 0);
      var value17 = value3(value2(this.next, iterator)),
        value18 = this.done = !!value17.done;
      if (!value18) return value17.value;
    });
  value({
    target: "Iterator",
    proto: !0,
    real: !0,
    forced
  }, {
    take: function (arg) {
      value3(this);
      var remaining;
      try {
        if (remaining = value6(value5(+arg)), remaining > 9007199254740991 && remaining !== value13) throw new value12("The argument should be a safe integer");
      } catch (error) {
        value8(this, "throw", error);
      }
      return value15 ? value2(value15, this, remaining) : new value16(value4(this), {
        remaining
      });
    }
  });
});

var const_vl = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_bt(),
    value3 = const_dr(),
    value4 = const_ls(),
    value5 = fn_ee();
  value({
    target: "Iterator",
    proto: !0,
    real: !0
  }, {
    toArray: function () {
      var list = [],
        count = 0;
      return value4(value5(value2(this)), function (arg) {
        value3(list, count++, arg);
      }, {
        IS_RECORD: !0
      }), list;
    }
  });
});

var const_yl = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_Lt(),
    value3 = const_gt(),
    value4 = const_ke(),
    value5 = const_pt(),
    value6 = const_At(),
    value7 = const_Ct(),
    value8 = const_Ut(),
    value9 = const_vr(),
    value10 = const_Bt2(),
    value11 = const_vi(),
    value12 = const_cs(),
    value13 = const_dr(),
    value14 = const_wt(),
    value15 = const_Jn(),
    value16 = const_gi(),
    JSON2 = value3.JSON,
    Number2 = value3.Number,
    SyntaxError2 = value3.SyntaxError,
    value17 = JSON2 && JSON2.parse,
    value18 = value4("Object", "keys"),
    getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor,
    value19 = value5("".charAt),
    value20 = value5("".slice),
    value21 = value5(/./.exec),
    value22 = value5([].push),
    value23 = /^\d$/,
    value24 = /^[1-9]$/,
    value25 = /^[\d-]$/,
    value26 = /^[\t\n\r ]$/,
    count = 0,
    count2 = 1,
    fn = function (arg, arg2) {
      arg = value11(arg);
      var value28 = new fn5(arg, 0),
        value29 = value28.parse(),
        value30 = value29.value,
        value31 = value28.skip(value26, value29.end);
      if (value31 < arg.length) throw new SyntaxError2('Unexpected extra character: "' + value19(arg, value31) + '" after the parsed data at: ' + value31);
      return value7(arg2) ? fn2({
        "": value30
      }, "", arg2, value29) : value30;
    },
    fn2 = function (arg, arg2, arg3, arg4) {
      var value28 = arg[arg2],
        value29 = arg4 && value28 === arg4.value,
        value30 = value29 && typeof arg4.source == "string" ? {
          source: arg4.source
        } : {},
        length,
        value31,
        value32,
        value33,
        value34;
      if (value8(value28)) {
        var value35 = value9(value28),
          value36 = value29 ? arg4.nodes : value35 ? [] : {};
        if (value35) for (length = value36.length, value32 = value12(value28), value33 = 0; value33 < value32; value33++) fn3(value28, value33, fn2(value28, "" + value33, arg3, value33 < length ? value36[value33] : void 0));else for (value31 = value18(value28), value32 = value12(value31), value33 = 0; value33 < value32; value33++) value34 = value31[value33], fn3(value28, value34, fn2(value28, value34, arg3, value10(value36, value34) ? value36[value34] : void 0));
      }
      return value6(arg3, arg, arg2, value28, value30);
    },
    fn3 = function (arg, arg2, arg3) {
      if (value2) {
        var value28 = getOwnPropertyDescriptor(arg, arg2);
        if (value28 && !value28.configurable) return;
      }
      arg3 === void 0 ? delete arg[arg2] : value13(arg, arg2, arg3);
    },
    fn4 = function (value28, end, source, nodes) {
      this.value = value28, this.end = end, this.source = source, this.nodes = nodes;
    },
    fn5 = function (source, index) {
      this.source = source, this.index = index;
    };
  fn5.prototype = {
    fork: function (arg) {
      return new fn5(this.source, arg);
    },
    parse: function () {
      var source = this.source,
        value28 = this.skip(value26, this.index),
        value29 = this.fork(value28),
        value30 = value19(source, value28);
      if (value21(value25, value30)) return value29.number();
      switch (value30) {
        case "{":
          return value29.object();
        case "[":
          return value29.array();
        case '"':
          return value29.string();
        case "t":
          return value29.keyword(!0);
        case "f":
          return value29.keyword(!1);
        case "n":
          return value29.keyword(null);
      }
      throw new SyntaxError2('Unexpected character: "' + value30 + '" at: ' + value28);
    },
    node: function (arg, arg2, arg3, arg4, arg5) {
      return new fn4(arg2, arg4, arg ? null : value20(this.source, arg3, arg4), arg5);
    },
    object: function () {
      for (var source = this.source, end = this.index + 1, value28 = !1, value29 = {}, value30 = {}, value31 = !1; end < source.length;) {
        if (end = this.until(['"', "}"], end), value19(source, end) === "}" && !value28) {
          end++, value31 = !0;
          break;
        }
        var value32 = this.fork(end).string(),
          value33 = value32.value;
        end = value32.end, end = this.until([":"], end) + 1, end = this.skip(value26, end), value32 = this.fork(end).parse(), value13(value30, value33, value32), value13(value29, value33, value32.value), end = this.until([",", "}"], value32.end);
        var value34 = value19(source, end);
        if (value34 === ",") value28 = !0, end++;else if (value34 === "}") {
          end++, value31 = !0;
          break;
        }
      }
      if (!value31) throw new SyntaxError2("Unterminated object at: " + end);
      return this.node(count2, value29, this.index, end, value30);
    },
    array: function () {
      for (var source = this.source, value28 = this.index + 1, value29 = !1, list = [], list2 = [], value30 = !1; value28 < source.length;) {
        if (value28 = this.skip(value26, value28), value19(source, value28) === "]" && !value29) {
          value28++, value30 = !0;
          break;
        }
        var value31 = this.fork(value28).parse();
        if (value22(list2, value31), value22(list, value31.value), value28 = this.until([",", "]"], value31.end), value19(source, value28) === ",") value29 = !0, value28++;else if (value19(source, value28) === "]") {
          value28++, value30 = !0;
          break;
        }
      }
      if (!value30) throw new SyntaxError2("Unterminated array at: " + value28);
      return this.node(count2, list, this.index, value28, list2);
    },
    string: function () {
      var index = this.index,
        value28 = value15(this.source, this.index + 1);
      return this.node(count, value28.value, index, value28.end);
    },
    number: function () {
      var source = this.source,
        index = this.index,
        value28 = index;
      if (value19(source, value28) === "-" && value28++, value19(source, value28) === "0") value28++;else if (value21(value24, value19(source, value28))) value28 = this.skip(value23, value28 + 1);else throw new SyntaxError2("Failed to parse number at: " + value28);
      if (value19(source, value28) === ".") {
        var value29 = value28 + 1;
        if (value28 = this.skip(value23, value29), value29 === value28) throw new SyntaxError2("Failed to parse number's fraction at: " + value28);
      }
      if (value19(source, value28) === "e" || value19(source, value28) === "E") {
        value28++, (value19(source, value28) === "+" || value19(source, value28) === "-") && value28++;
        var value30 = value28;
        if (value28 = this.skip(value23, value28), value30 === value28) throw new SyntaxError2("Failed to parse number's exponent value at: " + value28);
      }
      return this.node(count, Number2(value20(source, index, value28)), index, value28);
    },
    keyword: function (arg) {
      var value28 = "" + arg,
        index = this.index,
        value29 = index + value28.length;
      if (value20(this.source, index, value29) !== value28) throw new SyntaxError2("Failed to parse value at: " + index);
      return this.node(count, arg, index, value29);
    },
    skip: function (arg, arg2) {
      for (var source = this.source; arg2 < source.length && value21(arg, value19(source, arg2)); arg2++);
      return arg2;
    },
    until: function (arg, arg2) {
      arg2 = this.skip(value26, arg2);
      for (var value28 = value19(this.source, arg2), count3 = 0; count3 < arg.length; count3++) if (arg[count3] === value28) return arg2;
      throw new SyntaxError2('Unexpected character: "' + value28 + '" at: ' + arg2);
    }
  };
  var forced = value14(function () {
      var value28 = "9007199254740993",
        source;
      return value17(value28, function (arg, arg2, arg3) {
        source = arg3.source;
      }), source !== value28;
    }),
    value27 = value16 && !value14(function () {
      return 1 / value17("-0 	") !== -1 / 0;
    });
  value({
    target: "JSON",
    stat: !0,
    forced
  }, {
    parse: function (arg, arg2) {
      return value27 && !value7(arg2) ? value17(arg) : fn(arg, arg2);
    }
  });
});

var const_bl = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_ke(),
    value3 = const_At(),
    value4 = const_pt(),
    value5 = const_wt(),
    value6 = const_vr(),
    value7 = const_Ct(),
    value8 = const_Ut(),
    value9 = const_fi(),
    value10 = const_Po2(),
    value11 = const_yr(),
    value12 = const_Ve(),
    value13 = const_qo(),
    includes = const_hr().includes,
    value14 = const_Bt2(),
    value15 = const_vi(),
    value16 = const_Jn(),
    value17 = const_bi(),
    value18 = const_gi(),
    value19 = const_Mo2(),
    value20 = String,
    value21 = TypeError,
    value22 = value2("JSON", "stringify"),
    value23 = value2("BigInt"),
    value24 = value4("".valueOf),
    value25 = value4((!0).valueOf),
    value26 = value23 && value4(value23.prototype.valueOf),
    value27 = value4(/./.exec),
    value28 = value4("".charAt),
    value29 = value4("".charCodeAt),
    value30 = value4("".replace),
    value31 = value4("".slice),
    value32 = value4([].push),
    value33 = value4([].pop),
    value34 = value4(1.1.toString),
    value35 = /[\uD800-\uDFFF]/g,
    value36 = /^[\uD800-\uDBFF]$/,
    value37 = /^[\uDC00-\uDFFF]$/,
    value38 = /^\d+$/,
    value39 = value17(),
    value40 = value17(),
    value41 = value17(),
    length = value39.length,
    length2 = value40.length,
    value42 = !value18 || value5(function () {
      var value46 = value2("Symbol")("stringify detection");
      return value22([value46]) !== "[null]" || value22({
        a: value46
      }) !== "{}" || value22(Object(value46)) !== "{}";
    }),
    value43 = value5(function () {
      return value22("\uDF06\uD834") !== '"\\udf06\\ud834"' || value22("\uDEAD") !== '"\\udead"';
    }),
    value44 = value19 ? value2("JSON", "isRawJSON") : value10,
    value45 = value42 ? function (arg, arg2, arg3) {
      return value22(arg, function (arg4, arg5) {
        var value46 = value3(arg2, this, arg4, arg5);
        if (!value11(value46)) return value46;
      }, arg3);
    } : value22,
    fn = function (arg, arg2, arg3) {
      var value46 = value28(arg3, arg2 - 1),
        value47 = value28(arg3, arg2 + 1);
      return value27(value36, arg) && !value27(value37, value47) || value27(value37, arg) && !value27(value36, value46) ? "\\u" + value34(value29(arg, 0), 16) : arg;
    },
    fn2 = function (arg) {
      if (value6(arg)) {
        for (var length3 = arg.length, list = [], value46 = value9(null), count = 0; count < length3; count++) {
          var value47 = arg[count],
            value48;
          if (typeof value47 == "string") value48 = value47;else if (typeof value47 == "number" || value12(value47) === "Number" || value12(value47) === "String") value48 = value15(value47);else continue;
          value14(value46, value48) || (value46[value48] = !0, value32(list, value48));
        }
        return list;
      }
    },
    fn3 = function (arg, arg2) {
      try {
        return arg(arg2), !0;
      } catch {
        return !1;
      }
    },
    fn4 = function (arg) {
      var value46 = value12(arg);
      return value46 === "Number" && fn3(value13, arg) || value46 === "String" && fn3(value24, arg) || value46 === "Boolean" && fn3(value25, arg) || !!value26 && value46 === "BigInt" && fn3(value26, arg);
    },
    fn5 = function (arg) {
      if (!value8(arg) || value7(arg) || value6(arg)) return !1;
      try {
        return !fn4(arg);
      } catch {
        return !0;
      }
    },
    fn6 = function (arg, arg2) {
      return {
        toJSON: function () {
          var value46 = arg[arg2];
          if (value8(value46) || typeof value46 == "bigint") {
            var toJSON = value46.toJSON;
            value7(toJSON) && (value46 = value3(toJSON, value46, arg2));
          }
          return value46;
        }
      };
    },
    fn7 = function (arg) {
      for (var count = 0, length3 = arg.length; count < length3; count++) if (value27(value38, arg[count])) return value40;
      return "";
    },
    fn8 = function (arg, arg2, arg3) {
      for (var value46 = value9(null), count = 0, length3 = arg2.length; count < length3; count++) {
        var value47 = arg2[count];
        value46[arg3 + value47] = fn6(arg, value47);
      }
      return value46[value41] = null, value46;
    };
  value22 && value({
    target: "JSON",
    stat: !0,
    arity: 3,
    forced: value42 || value43 || !value19
  }, {
    stringify: function (arg, arg2, arg3) {
      var value46 = value7(arg2) ? arg2 : void 0,
        value47 = value46 ? void 0 : fn2(arg2),
        value48 = value47 && fn7(value47),
        list = [],
        list2 = [],
        list3 = [],
        value49,
        value50 = !1,
        value51 = !0,
        value52 = value45(arg, function (arg4, arg5) {
          if (arg4 = value20(arg4), value47) {
            if (arg4 === value41) {
              value33(list2), value49 = value33(list3);
              return;
            }
            if (value51) value51 = !1;else if (this !== value49 && !value6(this) && !includes(value47, arg4)) return;
          } else value46 && (arg5 = value3(value46, this, arg4, arg5));
          if (value44(arg5)) return value19 ? arg5 : (value50 = !0, value39 + (value32(list, arg5.rawJSON) - 1));
          if (value47 && fn5(arg5)) {
            if (includes(list2, arg5)) throw new value21("Converting circular structure to JSON");
            var value57 = fn8(arg5, value47, value48);
            return value32(list2, arg5), value32(list3, value49), value49 = value57, value48 && (value50 = !0), value57;
          }
          return arg5;
        }, arg3);
      if (typeof value52 != "string" || (value43 && (value52 = value30(value52, value35, fn)), !value50)) return value52;
      for (var value53 = "", length3 = value52.length, count = 0; count < length3; count++) {
        var value54 = value28(value52, count);
        if (value54 === '"') {
          var value55 = value16(value52, ++count).end - 1,
            value56 = value31(value52, count, value55);
          value31(value56, 0, length) === value39 ? value53 += list[value31(value56, length)] : value31(value56, 0, length2) === value40 ? value53 += '"' + value31(value56, length2) + '"' : value53 += '"' + value56 + '"', count = value55;
        } else value53 += value54;
      }
      return value53;
    }
  });
});

var const_wl = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_Nt(),
    value3 = const_Vn(),
    forced = const_zt(),
    get = value3.get,
    has = value3.has,
    set2 = value3.set;
  value({
    target: "Map",
    proto: !0,
    real: !0,
    forced
  }, {
    getOrInsertComputed: function (arg, arg2) {
      var value4 = has(this, arg);
      if (value2(arg2), value4) return get(this, arg);
      arg === 0 && 1 / arg === -1 / 0 && (arg = 0);
      var value5 = arg2(arg);
      return set2(this, arg, value5), value5;
    }
  });
});

var const__l = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_Vn(),
    forced = const_zt(),
    get = value2.get,
    has = value2.has,
    set2 = value2.set;
  value({
    target: "Map",
    proto: !0,
    real: !0,
    forced
  }, {
    getOrInsert: function (arg, arg2) {
      return has(this, arg) ? get(this, arg) : (set2(this, arg, arg2), arg2);
    }
  });
});

var const_Al2 = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_pt(),
    value3 = const_ls(),
    value4 = const_wt(),
    value5 = const_Hn(),
    value6 = const_wr(),
    value7 = const_se(),
    value8 = RangeError,
    value9 = TypeError,
    value10 = 1 / 0,
    value11 = NaN,
    sumPrecise = Math.sumPrecise,
    abs = Math.abs,
    pow = Math.pow,
    value12 = value2([].push),
    value13 = value7("iterator"),
    value14 = pow(2, 1023),
    value15 = pow(2, 53) - 1,
    MAX_VALUE = Number.MAX_VALUE,
    value16 = pow(2, 971),
    value17 = {},
    value18 = {},
    value19 = {},
    value20 = {},
    value21 = {},
    forced = value4(function () {
      if (sumPrecise([-1]) !== -1 || sumPrecise([-MAX_VALUE]) !== -MAX_VALUE) return !0;
      if (!value6) return !1;
      try {
        return sumPrecise(value6([1], {})), !0;
      } catch {}
      try {
        var value22 = {};
        return value22[value13] = function () {
          return this;
        }, sumPrecise(value6(value5([1]), value22)), !0;
      } catch {}
    }),
    fn = function (arg, arg2) {
      var hi = arg + arg2,
        lo = arg2 - (hi - arg);
      return {
        hi,
        lo
      };
    };
  value({
    target: "Math",
    stat: !0,
    forced
  }, {
    sumPrecise: function (arg) {
      var list = [],
        count = 0,
        value22 = value20;
      switch (value3(arg, function (arg2) {
        if (++count > value15) throw new value8("Maximum allowed index exceeded");
        if (typeof arg2 != "number") throw new value9("Value is not a number");
        value22 !== value17 && (arg2 !== arg2 ? value22 = value17 : arg2 === value10 ? value22 = value22 === value18 ? value17 : value19 : arg2 === -value10 ? value22 = value22 === value19 ? value17 : value18 : (arg2 !== 0 || 1 / arg2 === value10) && (value22 === value20 || value22 === value21) && (value22 = value21, value12(list, arg2)));
      }), value22) {
        case value17:
          return value11;
        case value18:
          return -value10;
        case value19:
          return value10;
        case value20:
          return -0;
      }
      for (var list2 = [], count2 = 0, value23, value24, value25, hi, lo, value26, count3 = 0; count3 < list.length; count3++) {
        value23 = list[count3];
        for (var length = 0, count4 = 0; count4 < list2.length; count4++) {
          if (value24 = list2[count4], abs(value23) < abs(value24) && (value26 = value23, value23 = value24, value24 = value26), value25 = fn(value23, value24), hi = value25.hi, lo = value25.lo, abs(hi) === value10) {
            var value27 = hi === value10 ? 1 : -1;
            count2 += value27, value23 = value23 - value27 * value14 - value27 * value14, abs(value23) < abs(value24) && (value26 = value23, value23 = value24, value24 = value26), value25 = fn(value23, value24), hi = value25.hi, lo = value25.lo;
          }
          lo !== 0 && (list2[length++] = lo), value23 = hi;
        }
        list2.length = length, value23 !== 0 && value12(list2, value23);
      }
      var value28 = list2.length - 1;
      if (hi = 0, lo = 0, count2 !== 0) {
        var value29 = value28 >= 0 ? list2[value28] : 0;
        if (value28--, abs(count2) > 1 || count2 > 0 && value29 > 0 || count2 < 0 && value29 < 0) return count2 > 0 ? value10 : -value10;
        if (value25 = fn(count2 * value14, value29 / 2), hi = value25.hi, lo = value25.lo, lo *= 2, abs(2 * hi) === value10) return hi > 0 ? hi === value14 && lo === -(value16 / 2) && value28 >= 0 && list2[value28] < 0 ? MAX_VALUE : value10 : hi === -value14 && lo === value16 / 2 && value28 >= 0 && list2[value28] > 0 ? -MAX_VALUE : -value10;
        lo !== 0 && (list2[++value28] = lo, lo = 0), hi *= 2;
      }
      for (; value28 >= 0 && (value25 = fn(hi, list2[value28--]), hi = value25.hi, lo = value25.lo, lo === 0););
      return value28 >= 0 && (lo < 0 && list2[value28] < 0 || lo > 0 && list2[value28] > 0) && (value24 = lo * 2, value23 = hi + value24, value24 === value23 - hi && (hi = value23)), hi;
    }
  });
});

var const_Sl2 = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_gt(),
    value3 = const_go(),
    value4 = const_ro(),
    value5 = const_So3(),
    value6 = const_Xn(),
    value7 = const_Nt(),
    value8 = fn_Ho2(),
    value9 = const_wt(),
    Promise2 = value2.Promise,
    value10 = !1,
    forced = !Promise2 || !Promise2.try || value9(function () {
      var value11 = Promise2.resolve();
      return Promise2.try(function (arg) {
        return value10 = arg === 8, value11;
      }, 8) !== value11;
    }) || !value10;
  value({
    target: "Promise",
    stat: !0,
    forced
  }, {
    try: function (arg) {
      var value11 = arguments.length > 1 ? value4(arguments, 1) : [],
        value12 = value8(function () {
          return value3(value7(arg), void 0, value11);
        });
      if (!value12.error) return value5(this, value12.value);
      var value13 = value6.f(this),
        reject = value13.reject;
      return reject(value12.value), value13.promise;
    }
  });
});

var const_El2 = fn_S.cw(() => {
  var value = const_rt(),
    difference = const_Go2(),
    value2 = const_wt(),
    value3 = const_Ke2(),
    value4 = !value3("difference", function (arg) {
      return arg.size === 0;
    }),
    forced = value4 || value2(function () {
      var value5 = {
          size: 1,
          has: function () {
            return !0;
          },
          keys: function () {
            var count = 0;
            return {
              next: function () {
                var done = count++ > 1;
                return set2.has(1) && set2.clear(), {
                  done,
                  value: 2
                };
              }
            };
          }
        },
        set2 = new Set([1, 2, 3, 4]);
      return set2.difference(value5).size !== 3;
    });
  value({
    target: "Set",
    proto: !0,
    real: !0,
    forced
  }, {
    difference
  });
});

var const_Tl2 = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_wt(),
    intersection = const_Wo2(),
    value3 = const_Ke2(),
    forced = !value3("intersection", function (arg) {
      return arg.size === 2 && arg.has(1) && arg.has(2);
    }) || value2(function () {
      return String(Array.from(new Set([1, 2, 3]).intersection(new Set([3, 2])))) !== "3,2";
    });
  value({
    target: "Set",
    proto: !0,
    real: !0,
    forced
  }, {
    intersection
  });
});

var const_xl = fn_S.cw(() => {
  var value = const_rt(),
    isDisjointFrom = const_zo(),
    value2 = const_Ke2(),
    forced = !value2("isDisjointFrom", function (arg) {
      return !arg;
    });
  value({
    target: "Set",
    proto: !0,
    real: !0,
    forced
  }, {
    isDisjointFrom
  });
});

var const_Cl2 = fn_S.cw(() => {
  var value = const_rt(),
    isSubsetOf = const_Vo2(),
    value2 = const_Ke2(),
    forced = !value2("isSubsetOf", function (arg) {
      return arg;
    });
  value({
    target: "Set",
    proto: !0,
    real: !0,
    forced
  }, {
    isSubsetOf
  });
});

var const_Pl2 = fn_S.cw(() => {
  var value = const_rt(),
    isSupersetOf = const_Xo2(),
    value2 = const_Ke2(),
    forced = !value2("isSupersetOf", function (arg) {
      return !arg;
    });
  value({
    target: "Set",
    proto: !0,
    real: !0,
    forced
  }, {
    isSupersetOf
  });
});

var const_Il = fn_S.cw(() => {
  var value = const_rt(),
    symmetricDifference = const_Yo2(),
    value2 = fn_Zn(),
    value3 = const_Ke2(),
    forced = !value3("symmetricDifference") || !value2("symmetricDifference");
  value({
    target: "Set",
    proto: !0,
    real: !0,
    forced
  }, {
    symmetricDifference
  });
});

var const_kl = fn_S.cw(() => {
  var value = const_rt(),
    union = const_Ko2(),
    value2 = fn_Zn(),
    value3 = const_Ke2(),
    forced = !value3("union") || !value2("union");
  value({
    target: "Set",
    proto: !0,
    real: !0,
    forced
  }, {
    union
  });
});

var const_Ol2 = fn_S.cw(() => {
  var value = const_eo(),
    value2 = const_To2(),
    value3 = const_cs(),
    value4 = fn_Er(),
    value5 = const_Qo2(),
    aTypedArray = value.aTypedArray,
    getTypedArrayConstructor = value.getTypedArrayConstructor,
    exportTypedArrayMethod = value.exportTypedArrayMethod,
    value6 = RangeError,
    value7 = function () {
      try {
        new Int8Array(1).with(2, {
          valueOf: function () {
            throw 8;
          }
        });
      } catch (error) {
        return error === 8;
      }
    }(),
    value8 = value7 && function () {
      try {
        new Int8Array(1).with(-.5, 1);
      } catch {
        return !0;
      }
    }();
  exportTypedArrayMethod("with", function (arg, arg2) {
    var value9 = aTypedArray(this),
      value10 = value3(value9),
      value11 = value4(arg),
      value12 = value11 < 0 ? value10 + value11 : value11,
      value13 = value2(value9) ? value5(arg2) : +arg2;
    if (value12 >= value10 || value12 < 0) throw new value6("Incorrect index");
    for (var value14 = new (getTypedArrayConstructor(value9))(value10), count = 0; count < value10; count++) value14[count] = count === value12 ? value13 : value9[count];
    return value14;
  }, !value7 || value8);
});

var const_Ml2 = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_gt(),
    value3 = const_so(),
    value4 = const_ra(),
    Uint8Array2 = value2.Uint8Array,
    forced = !Uint8Array2 || !Uint8Array2.fromBase64 || !function () {
      try {
        Uint8Array2.fromBase64("a");
        return;
      } catch {}
      try {
        Uint8Array2.fromBase64("", null);
      } catch {
        return !0;
      }
    }();
  Uint8Array2 && value({
    target: "Uint8Array",
    stat: !0,
    forced
  }, {
    fromBase64: function (arg) {
      var value5 = value4(arg, arguments.length > 1 ? arguments[1] : void 0, null, 9007199254740991);
      return value3(Uint8Array2, value5.bytes);
    }
  });
});

var const_Fl2 = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_gt(),
    value3 = const_ra(),
    value4 = const_ri(),
    Uint8Array2 = value2.Uint8Array,
    forced = !Uint8Array2 || !Uint8Array2.prototype.setFromBase64 || !function () {
      var value5 = new Uint8Array2([255, 255, 255, 255, 255]);
      try {
        value5.setFromBase64("", null);
        return;
      } catch {}
      try {
        value5.setFromBase64("a");
        return;
      } catch {}
      try {
        value5.setFromBase64("MjYyZg===");
      } catch {
        return value5[0] === 50 && value5[1] === 54 && value5[2] === 50 && value5[3] === 255 && value5[4] === 255;
      }
    }();
  Uint8Array2 && value({
    target: "Uint8Array",
    proto: !0,
    forced
  }, {
    setFromBase64: function (arg) {
      value4(this);
      var value5 = value3(arg, arguments.length > 1 ? arguments[1] : void 0, this, this.length);
      return {
        read: value5.read,
        written: value5.written
      };
    }
  });
});

var const_Rl2 = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_gt(),
    value3 = fn_Mn(),
    value4 = const_ri(),
    value5 = const_ni(),
    value6 = const_el();
  function fn() {
    try {
      var arrayBuffer = new ArrayBuffer(16, {
        maxByteLength: 1024
      });
      new Uint8Array(arrayBuffer).setFromHex("cafed00d");
    } catch {
      return !0;
    }
  }
  value2.Uint8Array && value({
    target: "Uint8Array",
    proto: !0,
    forced: fn()
  }, {
    setFromHex: function (arg) {
      value4(this), value3(arg), value5(this.buffer);
      var read = value6(arg, this).read;
      return {
        read,
        written: read / 2
      };
    }
  });
});

var const_Dl2 = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_gt(),
    value3 = const_pt(),
    value4 = const_Rn(),
    value5 = const_ri(),
    value6 = const_ni(),
    value7 = fn_Nn(),
    value8 = fn_jn(),
    i2c = value7.i2c,
    i2cUrl = value7.i2cUrl,
    floor2 = Math.floor,
    ceil2 = Math.ceil,
    value9 = value3("".charAt),
    Uint8Array2 = value2.Uint8Array,
    Array2 = value2.Array,
    value10 = value3([].join),
    forced = !Uint8Array2 || !Uint8Array2.prototype.toBase64 || !function () {
      try {
        var value11 = new Uint8Array2();
        value11.toBase64(null);
      } catch {
        return !0;
      }
    }();
  Uint8Array2 && value({
    target: "Uint8Array",
    proto: !0,
    forced
  }, {
    toBase64: function () {
      var value11 = value5(this),
        value12 = arguments.length ? value4(arguments[0]) : void 0,
        value13 = value8(value12) === "base64" ? i2c : i2cUrl,
        value14 = !!value12 && !!value12.omitPadding;
      value6(this.buffer);
      for (var count = 0, length = value11.length, value15 = Array2(value14 ? floor2(length / 3) * 4 + (length % 3 ? length % 3 + 1 : 0) : ceil2(length / 3) * 4), count2 = 0, value16, fn = function (arg) {
          return value9(value13, value16 >> 6 * arg & 63);
        }; count + 2 < length; count += 3) value16 = (value11[count] << 16) + (value11[count + 1] << 8) + value11[count + 2], value15[count2++] = fn(3), value15[count2++] = fn(2), value15[count2++] = fn(1), value15[count2++] = fn(0);
      return count + 2 === length ? (value16 = (value11[count] << 16) + (value11[count + 1] << 8), value15[count2++] = fn(3), value15[count2++] = fn(2), value15[count2++] = fn(1), value14 || (value15[count2++] = "=")) : count + 1 === length && (value16 = value11[count] << 16, value15[count2++] = fn(3), value15[count2++] = fn(2), value14 || (value15[count2++] = "=", value15[count2++] = "=")), value10(value15, "");
    }
  });
});

var const_Nl2 = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_gt(),
    value3 = const_pt(),
    value4 = const_ri(),
    value5 = const_ni(),
    value6 = value3(1.1.toString),
    value7 = value3([].join),
    value8 = Array,
    Uint8Array2 = value2.Uint8Array,
    forced = !Uint8Array2 || !Uint8Array2.prototype.toHex || !function () {
      try {
        var value9 = new Uint8Array2([255, 255, 255, 255, 255, 255, 255, 255]);
        return value9.toHex() === "ffffffffffffffff";
      } catch {
        return !1;
      }
    }();
  Uint8Array2 && value({
    target: "Uint8Array",
    proto: !0,
    forced
  }, {
    toHex: function () {
      value4(this), value5(this.buffer);
      for (var value9 = value8(this.length), count = 0, length = this.length; count < length; count++) {
        var value10 = value6(this[count], 16);
        value9[count] = value10.length === 1 ? "0" + value10 : value10;
      }
      return value7(value9, "");
    }
  });
});

var const_Ll2 = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_Nt(),
    value3 = const_Ja(),
    value4 = const_qa(),
    value5 = const_wi(),
    value6 = const_zt(),
    get = value5.get,
    has = value5.has,
    set2 = value5.set,
    forced = value6 || !function () {
      try {
        WeakMap.prototype.getOrInsertComputed && new WeakMap().getOrInsertComputed(1, function () {
          throw 1;
        });
      } catch (error) {
        return error instanceof TypeError;
      }
    }();
  value({
    target: "WeakMap",
    proto: !0,
    real: !0,
    forced
  }, {
    getOrInsertComputed: function (arg, arg2) {
      if (value6 || value3(this), value4(arg), value2(arg2), has(this, arg)) return get(this, arg);
      var value7 = arg2(arg);
      return set2(this, arg, value7), value7;
    }
  });
});

var const_Bl2 = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_wi(),
    forced = const_zt(),
    get = value2.get,
    has = value2.has,
    set2 = value2.set;
  value({
    target: "WeakMap",
    proto: !0,
    real: !0,
    forced
  }, {
    getOrInsert: function (arg, arg2) {
      return has(this, arg) ? get(this, arg) : (set2(this, arg, arg2), arg2);
    }
  });
});

var const_Ul2 = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_gt(),
    value3 = const_ke(),
    value4 = const_li(),
    value5 = const_Oe().f,
    value6 = const_Bt2(),
    value7 = const_Fn(),
    value8 = const_Ao2(),
    value9 = const_Fo2(),
    value10 = fn_ho(),
    value11 = const_po(),
    value12 = const_Lt(),
    value13 = const_zt(),
    name = "DOMException",
    value14 = value3("Error"),
    value15 = value3(name),
    fn = function () {
      value7(this, value16);
      var length = arguments.length,
        value26 = value9(length < 1 ? void 0 : arguments[0]),
        value27 = value9(length < 2 ? void 0 : arguments[1], "Error"),
        value28 = new value15(value26, value27),
        value29 = new value14(value26);
      return value29.name = name, value5(value28, "stack", value4(1, value11(value29.stack, 1))), value8(value28, this, fn), value28;
    },
    value16 = fn.prototype = value15.prototype,
    value17 = "stack" in new value14(name),
    value18 = "stack" in new value15(1, 2),
    value19 = value15 && value12 && Object.getOwnPropertyDescriptor(value2, name),
    value20 = !!value19 && !(value19.writable && value19.configurable),
    value21 = value17 && !value20 && !value18;
  value({
    global: !0,
    constructor: !0,
    forced: value13 || value21
  }, {
    DOMException: value21 ? fn : value15
  });
  var value22 = value3(name),
    prototype = value22.prototype;
  if (prototype.constructor !== value22) {
    value13 || value5(prototype, "constructor", value4(1, value22));
    for (var value23 in value10) if (value6(value10, value23)) {
      var value24 = value10[value23],
        value25 = value24.s;
      value6(value22, value25) || value5(value22, value25, value4(6, value24.c));
    }
  }
});

var const_jl = fn_S.cw(() => {
  var value = const_rt(),
    value2 = const_ke(),
    value3 = fn_il(),
    value4 = const_vi(),
    value5 = const_sl(),
    value6 = value2("URL");
  value({
    target: "URL",
    stat: !0,
    forced: !value5
  }, {
    parse: function (arg) {
      var value7 = value3(arguments.length, 1),
        value8 = value4(arg),
        value9 = value7 < 2 || arguments[1] === void 0 ? void 0 : value4(arguments[1]);
      try {
        return new value6(value8, value9);
      } catch {
        return null;
      }
    }
  });
});

const_nl(), const_al(), const_ol(), const_hl(), const__l(), const_wl(), const_El2(), const_Tl2(), const_xl(), const_Cl2(), const_Pl2(), const_Il(), const_kl(), const_Ol2(), const_Fl2(), const_Rl2(), const_Dl2(), const_Nl2(), const_jl();

const const_Yt = typeof process == "object" && process + "" == "[object process]" && !process.versions.nw && !(process.versions.electron && process.type && process.type !== "browser");

const const_ue = [1 / 0, 1 / 0, -1 / 0, -1 / 0];

const float32Array = new Float32Array(const_ue);

const const_Xi = [.001, 0, 0, .001, 0, 0];

const httpWwwW3Org2000SvgKey = "http://www.w3.org/2000/svg";

const const_Vt = {
  ANY: 1,
  DISPLAY: 2,
  PRINT: 4,
  ANNOTATIONS_FORMS: 16,
  ANNOTATIONS_STORAGE: 32,
  ANNOTATIONS_DISABLE: 64,
  IS_EDITING: 128,
  OPLIST: 256
};

export const AnnotationMode = {
  DISABLE: 0,
  ENABLE: 1,
  ENABLE_FORMS: 2,
  ENABLE_STORAGE: 3
};

const pdfjsInternalIdText = "pdfjs_internal_id_";

const pdfjsInternalEditorText = "pdfjs_internal_editor_";

export const AnnotationEditorType = {
  DISABLE: -1,
  NONE: 0,
  FREETEXT: 3,
  HIGHLIGHT: 9,
  STAMP: 13,
  INK: 15,
  POPUP: 16,
  SIGNATURE: 101,
  COMMENT: 102
};

export const AnnotationEditorParamsType = {
  RESIZE: 1,
  CREATE: 2,
  FREETEXT_SIZE: 11,
  FREETEXT_COLOR: 12,
  FREETEXT_OPACITY: 13,
  INK_COLOR: 21,
  INK_THICKNESS: 22,
  INK_OPACITY: 23,
  INK_COLOR_AND_OPACITY: 24,
  HIGHLIGHT_COLOR: 31,
  HIGHLIGHT_THICKNESS: 32,
  HIGHLIGHT_FREE: 33,
  HIGHLIGHT_SHOW_ALL: 34,
  DRAW_STEP: 41
};

export const PermissionFlag = {
  PRINT: 4,
  MODIFY_CONTENTS: 8,
  COPY: 16,
  MODIFY_ANNOTATIONS: 32,
  FILL_INTERACTIVE_FORMS: 256,
  COPY_FOR_ACCESSIBILITY: 512,
  ASSEMBLE: 1024,
  PRINT_HIGH_QUALITY: 2048
};

const const_Et = {
  FILL: 0,
  STROKE: 1,
  FILL_STROKE: 2,
  INVISIBLE: 3,
  FILL_STROKE_MASK: 3,
  ADD_TO_PATH_FLAG: 4
};

export const ImageKind = {
  GRAYSCALE_1BPP: 1,
  RGB_24BPP: 2,
  RGBA_32BPP: 3
};

export const AnnotationType = {
  TEXT: 1,
  LINK: 2,
  FREETEXT: 3,
  LINE: 4,
  SQUARE: 5,
  CIRCLE: 6,
  POLYGON: 7,
  POLYLINE: 8,
  HIGHLIGHT: 9,
  UNDERLINE: 10,
  SQUIGGLY: 11,
  STRIKEOUT: 12,
  STAMP: 13,
  CARET: 14,
  INK: 15,
  POPUP: 16,
  FILEATTACHMENT: 17,
  SOUND: 18,
  MOVIE: 19,
  WIDGET: 20,
  SCREEN: 21,
  PRINTERMARK: 22,
  TRAPNET: 23,
  WATERMARK: 24,
  THREED: 25,
  REDACT: 26,
  RICHMEDIA: 27
};

const const_es = {
  SOLID: 1,
  DASHED: 2,
  BEVELED: 3,
  INSET: 4,
  UNDERLINE: 5
};

export const VerbosityLevel = {
  ERRORS: 0,
  WARNINGS: 1,
  INFOS: 5
};

export const OPS = {
  dependency: 1,
  setLineWidth: 2,
  setLineCap: 3,
  setLineJoin: 4,
  setMiterLimit: 5,
  setDash: 6,
  setRenderingIntent: 7,
  setFlatness: 8,
  setGState: 9,
  save: 10,
  restore: 11,
  transform: 12,
  moveTo: 13,
  lineTo: 14,
  curveTo: 15,
  curveTo2: 16,
  curveTo3: 17,
  closePath: 18,
  rectangle: 19,
  stroke: 20,
  closeStroke: 21,
  fill: 22,
  eoFill: 23,
  fillStroke: 24,
  eoFillStroke: 25,
  closeFillStroke: 26,
  closeEOFillStroke: 27,
  endPath: 28,
  clip: 29,
  eoClip: 30,
  beginText: 31,
  endText: 32,
  setCharSpacing: 33,
  setWordSpacing: 34,
  setHScale: 35,
  setLeading: 36,
  setFont: 37,
  setTextRenderingMode: 38,
  setTextRise: 39,
  moveText: 40,
  setLeadingMoveText: 41,
  setTextMatrix: 42,
  nextLine: 43,
  showText: 44,
  showSpacedText: 45,
  nextLineShowText: 46,
  nextLineSetSpacingShowText: 47,
  setCharWidth: 48,
  setCharWidthAndBounds: 49,
  setStrokeColorSpace: 50,
  setFillColorSpace: 51,
  setStrokeColor: 52,
  setStrokeColorN: 53,
  setFillColor: 54,
  setFillColorN: 55,
  setStrokeGray: 56,
  setFillGray: 57,
  setStrokeRGBColor: 58,
  setFillRGBColor: 59,
  setStrokeCMYKColor: 60,
  setFillCMYKColor: 61,
  shadingFill: 62,
  beginInlineImage: 63,
  beginImageData: 64,
  endInlineImage: 65,
  paintXObject: 66,
  markPoint: 67,
  markPointProps: 68,
  beginMarkedContent: 69,
  beginMarkedContentProps: 70,
  endMarkedContent: 71,
  beginCompat: 72,
  endCompat: 73,
  paintFormXObjectBegin: 74,
  paintFormXObjectEnd: 75,
  beginGroup: 76,
  endGroup: 77,
  beginAnnotation: 80,
  endAnnotation: 81,
  paintImageMaskXObject: 83,
  paintImageMaskXObjectGroup: 84,
  paintImageXObject: 85,
  paintInlineImageXObject: 86,
  paintInlineImageXObjectGroup: 87,
  paintImageXObjectRepeat: 88,
  paintImageMaskXObjectRepeat: 89,
  paintSolidColorImageMask: 90,
  constructPath: 91,
  setStrokeTransparent: 92,
  setFillTransparent: 93,
  rawFillPath: 94
};

const const_ms = {
  moveTo: 0,
  lineTo: 1,
  curveTo: 2,
  quadraticCurveTo: 3,
  closePath: 4
};

export const PasswordResponses = {
  NEED_PASSWORD: 1,
  INCORRECT_PASSWORD: 2
};

let WARNINGS = VerbosityLevel.WARNINGS;

function fn_Gl(arg) {
  Number.isInteger(arg) && (WARNINGS = arg);
}

function fn_oa() {
  return WARNINGS;
}

function fn_Si(arg) {
  WARNINGS >= VerbosityLevel.INFOS && console.info(`Info: ${arg}`);
}

function fn_z(arg) {
  WARNINGS >= VerbosityLevel.WARNINGS && console.warn(`Warning: ${arg}`);
}

function fn_nt(arg) {
  throw new Error(arg);
}

function fn__t(arg, arg2) {
  arg || fn_nt(arg2);
}

function fn_Wl(arg) {
  switch (arg?.protocol) {
    case "http:":
    case "https:":
    case "ftp:":
    case "mailto:":
    case "tel:":
      return !0;
    default:
      return !1;
  }
}

export function createValidAbsoluteUrl(arg, arg2 = null, arg3 = null) {
  if (!arg) return null;
  if (arg3 && typeof arg == "string" && (arg3.addDefaultProtocol && arg.startsWith("www.") && arg.match(/\./g)?.length >= 2 && (arg = `http://${arg}`), arg3.tryConvertEncoding)) try {
    arg = fn_Xl(arg);
  } catch {}
  const value = arg2 ? URL.parse(arg, arg2) : URL.parse(arg);
  return fn_Wl(value) ? value : null;
}

export function updateUrlHash(arg, hash, arg2 = !1) {
  const value = URL.parse(arg);
  return value ? (value.hash = hash, value.href) : arg2 && createValidAbsoluteUrl(arg, "http://example.com") ? arg.split("#", 1)[0] + `${hash ? `#${hash}` : ""}` : "";
}

function fn_Yi(arg) {
  return arg.substring(arg.lastIndexOf("/") + 1);
}

export function shadow(arg, arg2, value, arg3 = !1) {
  return Object.defineProperty(arg, arg2, {
    value,
    enumerable: !arg3,
    configurable: !0,
    writable: !1
  }), value;
}

const const_qe = function () {
  function constructor(message, name) {
    this.message = message, this.name = name;
  }
  return constructor.prototype = new Error(), constructor.constructor = constructor, constructor;
}();

export class PasswordException extends const_qe {
  constructor(arg, code2) {
    super(arg, "PasswordException"), this.code = code2;
  }
}

class Class_Ns extends const_qe {
  constructor(arg, details) {
    super(arg, "UnknownErrorException"), this.details = details;
  }
}

export class InvalidPDFException extends const_qe {
  constructor(arg) {
    super(arg, "InvalidPDFException");
  }
}

export class ResponseException extends const_qe {
  constructor(arg, status, missing) {
    super(arg, "ResponseException"), this.status = status, this.missing = missing;
  }
}

class Class_zl extends const_qe {
  constructor(arg) {
    super(arg, "FormatError");
  }
}

export class AbortException extends const_qe {
  constructor(arg) {
    super(arg, "AbortException");
  }
}

function fn_Vl(arg) {
  (typeof arg != "object" || arg?.length === void 0) && fn_nt("Invalid argument for bytesToString");
  const length = arg.length,
    count = 8192;
  if (length < count) return String.fromCharCode.apply(null, arg);
  const list = [];
  for (let count2 = 0; count2 < length; count2 += count) {
    const value = Math.min(count2 + count, length),
      value2 = arg.subarray(count2, value);
    list.push(String.fromCharCode.apply(null, value2));
  }
  return list.join("");
}

function fn_Ei(arg) {
  typeof arg != "string" && fn_nt("Invalid argument for stringToBytes");
  const length = arg.length,
    uint8Array = new Uint8Array(length);
  for (let count = 0; count < length; ++count) uint8Array[count] = arg.charCodeAt(count) & 255;
  return uint8Array;
}

export class FeatureTest {
  static get isLittleEndian() {
    const uint8Array = new Uint8Array(4);
    uint8Array[0] = 1;
    const uint32Array = new Uint32Array(uint8Array.buffer, 0, 1);
    return shadow(this, "isLittleEndian", uint32Array[0] === 1);
  }
  static get isOffscreenCanvasSupported() {
    return shadow(this, "isOffscreenCanvasSupported", typeof OffscreenCanvas < "u");
  }
  static get isImageDecoderSupported() {
    return shadow(this, "isImageDecoderSupported", typeof ImageDecoder < "u");
  }
  static get isVideoFrameSupported() {
    return shadow(this, "isVideoFrameSupported", typeof VideoFrame < "u");
  }
  static get isFloat16ArraySupported() {
    return shadow(this, "isFloat16ArraySupported", typeof Float16Array < "u");
  }
  static get isSanitizerSupported() {
    return shadow(this, "isSanitizerSupported", typeof Sanitizer < "u");
  }
  static get platform() {
    const {
      platform,
      userAgent
    } = navigator;
    return shadow(this, "platform", {
      isAndroid: userAgent.includes("Android"),
      isLinux: platform.includes("Linux"),
      isMac: platform.includes("Mac"),
      isWindows: platform.includes("Win"),
      isFirefox: userAgent.includes("Firefox")
    });
  }
  static get isCanvasFilterSupported() {
    let context;
    return this.isOffscreenCanvasSupported ? context = new OffscreenCanvas(1, 1).getContext("2d") : typeof document < "u" && (context = document.createElement("canvas").getContext("2d")), shadow(this, "isCanvasFilterSupported", context?.filter !== void 0);
  }
  static get isAlphaColorInputSupported() {
    if (typeof document > "u") return shadow(this, "isAlphaColorInputSupported", !1);
    const element = document.createElement("input");
    return element.type = "color", element.setAttribute("alpha", ""), element.value = "#ff000080", shadow(this, "isAlphaColorInputSupported", element.value !== "#ff0000");
  }
  static get isBackdropFilterSupported() {
    return shadow(this, "isBackdropFilterSupported", typeof CSS < "u" && CSS.supports("backdrop-filter", "blur(1px)"));
  }
}

export class Util {
  static get hexNums() {
    return shadow(this, "hexNums", Array.from({
      length: 256
    }, (arg, arg2) => arg2.toString(16).padStart(2, "0")));
  }
  static makeHexColor(arg, arg2, arg3) {
    return `#${this.hexNums[arg]}${this.hexNums[arg2]}${this.hexNums[arg3]}`;
  }
  static get identity0to256Map() {
    return shadow(this, "identity0to256Map", Uint8Array.from({
      length: 256
    }, (arg, arg2) => arg2));
  }
  static transform(arg, arg2) {
    return [arg[0] * arg2[0] + arg[2] * arg2[1], arg[1] * arg2[0] + arg[3] * arg2[1], arg[0] * arg2[2] + arg[2] * arg2[3], arg[1] * arg2[2] + arg[3] * arg2[3], arg[0] * arg2[4] + arg[2] * arg2[5] + arg[4], arg[1] * arg2[4] + arg[3] * arg2[5] + arg[5]];
  }
  static multiplyByDOMMatrix(arg, arg2) {
    return [arg[0] * arg2.a + arg[2] * arg2.b, arg[1] * arg2.a + arg[3] * arg2.b, arg[0] * arg2.c + arg[2] * arg2.d, arg[1] * arg2.c + arg[3] * arg2.d, arg[0] * arg2.e + arg[2] * arg2.f + arg[4], arg[1] * arg2.e + arg[3] * arg2.f + arg[5]];
  }
  static applyTransform(arg, arg2, arg3 = 0) {
    const value = arg[arg3],
      value2 = arg[arg3 + 1];
    arg[arg3] = value * arg2[0] + value2 * arg2[2] + arg2[4], arg[arg3 + 1] = value * arg2[1] + value2 * arg2[3] + arg2[5];
  }
  static applyTransformToBezier(arg, arg2, arg3 = 0) {
    const value = arg2[0],
      value2 = arg2[1],
      value3 = arg2[2],
      value4 = arg2[3],
      value5 = arg2[4],
      value6 = arg2[5];
    for (let count = 0; count < 6; count += 2) {
      const value7 = arg[arg3 + count],
        value8 = arg[arg3 + count + 1];
      arg[arg3 + count] = value7 * value + value8 * value3 + value5, arg[arg3 + count + 1] = value7 * value2 + value8 * value4 + value6;
    }
  }
  static applyInverseTransform(arg, arg2) {
    const value = arg[0],
      value2 = arg[1],
      value3 = arg2[0] * arg2[3] - arg2[1] * arg2[2];
    arg[0] = (value * arg2[3] - value2 * arg2[2] + arg2[2] * arg2[5] - arg2[4] * arg2[3]) / value3, arg[1] = (-value * arg2[1] + value2 * arg2[0] + arg2[4] * arg2[1] - arg2[5] * arg2[0]) / value3;
  }
  static axialAlignedBoundingBox(arg, arg2, arg3) {
    const value = arg2[0],
      value2 = arg2[1],
      value3 = arg2[2],
      value4 = arg2[3],
      value5 = arg2[4],
      value6 = arg2[5],
      value7 = arg[0],
      value8 = arg[1],
      value9 = arg[2],
      value10 = arg[3];
    let value11 = value * value7 + value5,
      value12 = value11,
      value13 = value * value9 + value5,
      value14 = value13,
      value15 = value4 * value8 + value6,
      value16 = value15,
      value17 = value4 * value10 + value6,
      value18 = value17;
    if (value2 !== 0 || value3 !== 0) {
      const value19 = value2 * value7,
        value20 = value2 * value9,
        value21 = value3 * value8,
        value22 = value3 * value10;
      value11 += value21, value14 += value21, value13 += value22, value12 += value22, value15 += value19, value18 += value19, value17 += value20, value16 += value20;
    }
    arg3[0] = Math.min(arg3[0], value11, value13, Math.min(value12, value14)), arg3[1] = Math.min(arg3[1], value15, value17, Math.min(value16, value18)), arg3[2] = Math.max(arg3[2], value11, value13, Math.max(value12, value14)), arg3[3] = Math.max(arg3[3], value15, value17, Math.max(value16, value18));
  }
  static inverseTransform(arg) {
    const value = arg[0] * arg[3] - arg[1] * arg[2];
    return [arg[3] / value, -arg[1] / value, -arg[2] / value, arg[0] / value, (arg[2] * arg[5] - arg[4] * arg[3]) / value, (arg[4] * arg[1] - arg[5] * arg[0]) / value];
  }
  static singularValueDecompose2dScale(arg, arg2) {
    const value = arg[0],
      value2 = arg[1],
      value3 = arg[2],
      value4 = arg[3],
      value5 = value ** 2 + value2 ** 2,
      value6 = value * value3 + value2 * value4,
      value7 = value3 ** 2 + value4 ** 2,
      value8 = (value5 + value7) / 2,
      value9 = Math.sqrt(value8 ** 2 - (value5 * value7 - value6 ** 2));
    arg2[0] = Math.sqrt(value8 + value9 || 1), arg2[1] = Math.sqrt(value8 - value9 || 1);
  }
  static normalizeRect(arg) {
    const value = arg.slice(0);
    return arg[0] > arg[2] && (value[0] = arg[2], value[2] = arg[0]), arg[1] > arg[3] && (value[1] = arg[3], value[3] = arg[1]), value;
  }
  static intersect(arg, arg2) {
    const value = Math.max(Math.min(arg[0], arg[2]), Math.min(arg2[0], arg2[2])),
      value2 = Math.min(Math.max(arg[0], arg[2]), Math.max(arg2[0], arg2[2]));
    if (value > value2) return null;
    const value3 = Math.max(Math.min(arg[1], arg[3]), Math.min(arg2[1], arg2[3])),
      value4 = Math.min(Math.max(arg[1], arg[3]), Math.max(arg2[1], arg2[3]));
    return value3 > value4 ? null : [value, value3, value2, value4];
  }
  static pointBoundingBox(arg, arg2, arg3) {
    arg3[0] = Math.min(arg3[0], arg), arg3[1] = Math.min(arg3[1], arg2), arg3[2] = Math.max(arg3[2], arg), arg3[3] = Math.max(arg3[3], arg2);
  }
  static rectBoundingBox(arg, arg2, arg3, arg4, arg5) {
    arg5[0] = Math.min(arg5[0], arg, arg3), arg5[1] = Math.min(arg5[1], arg2, arg4), arg5[2] = Math.max(arg5[2], arg, arg3), arg5[3] = Math.max(arg5[3], arg2, arg4);
  }
  static #t(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10) {
    if (arg9 <= 0 || arg9 >= 1) return;
    const value = 1 - arg9,
      value2 = arg9 * arg9,
      value3 = value2 * arg9,
      value4 = value * (value * (value * arg + 3 * arg9 * arg2) + 3 * value2 * arg3) + value3 * arg4,
      value5 = value * (value * (value * arg5 + 3 * arg9 * arg6) + 3 * value2 * arg7) + value3 * arg8;
    arg10[0] = Math.min(arg10[0], value4), arg10[1] = Math.min(arg10[1], value5), arg10[2] = Math.max(arg10[2], value4), arg10[3] = Math.max(arg10[3], value5);
  }
  static #e(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10, arg11, arg12) {
    if (Math.abs(arg9) < 1e-12) {
      Math.abs(arg10) >= 1e-12 && this.#t(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, -arg11 / arg10, arg12);
      return;
    }
    const value = arg10 ** 2 - 4 * arg11 * arg9;
    if (value < 0) return;
    const value2 = Math.sqrt(value),
      value3 = 2 * arg9;
    this.#t(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, (-arg10 + value2) / value3, arg12), this.#t(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, (-arg10 - value2) / value3, arg12);
  }
  static bezierBoundingBox(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
    arg9[0] = Math.min(arg9[0], arg, arg7), arg9[1] = Math.min(arg9[1], arg2, arg8), arg9[2] = Math.max(arg9[2], arg, arg7), arg9[3] = Math.max(arg9[3], arg2, arg8), this.#e(arg, arg3, arg5, arg7, arg2, arg4, arg6, arg8, 3 * (-arg + 3 * (arg3 - arg5) + arg7), 6 * (arg - 2 * arg3 + arg5), 3 * (arg3 - arg), arg9), this.#e(arg, arg3, arg5, arg7, arg2, arg4, arg6, arg8, 3 * (-arg2 + 3 * (arg4 - arg6) + arg8), 6 * (arg2 - 2 * arg4 + arg6), 3 * (arg4 - arg2), arg9);
  }
}

function fn_Xl(arg) {
  return decodeURIComponent(escape(arg));
}

let const_Ui2 = null;

let const_sn2 = null;

export function normalizeUnicode(arg) {
  return const_Ui2 || (const_Ui2 = /([\u00a0\u00b5\u037e\u0eb3\u2000-\u200a\u202f\u2126\ufb00-\ufb04\ufb06\ufb20-\ufb36\ufb38-\ufb3c\ufb3e\ufb40\ufb41\ufb43\ufb44\ufb46-\ufba1\ufba4-\ufba9\ufbae-\ufbb1\ufbd3-\ufbdc\ufbde-\ufbe7\ufbea-\ufbf8\ufbfc\ufbfd\ufc00-\ufc5d\ufc64-\ufcf1\ufcf5-\ufd3d\ufd88\ufdf4\ufdfa\ufdfb\ufe71\ufe77\ufe79\ufe7b\ufe7d]+)|(\ufb05+)/gu, const_sn2 = new Map([["\uFB05", "\u017Ft"]])), arg.replaceAll(const_Ui2, (arg2, arg3, arg4) => arg3 ? arg3.normalize("NFKC") : const_sn2.get(arg4));
}

export function getUuid() {
  if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
  const uint8Array = new Uint8Array(32);
  return crypto.getRandomValues(uint8Array), fn_Vl(uint8Array);
}

function fn_Kl(arg, arg2, arg3) {
  if (!Array.isArray(arg3) || arg3.length < 2) return !1;
  const [value, value2, ...value3] = arg3;
  if (!arg(value) && !Number.isInteger(value) || !arg2(value2)) return !1;
  const length = value3.length;
  let value4 = !0;
  switch (value2.name) {
    case "XYZ":
      if (length < 2 || length > 3) return !1;
      break;
    case "Fit":
    case "FitB":
      return length === 0;
    case "FitH":
    case "FitBH":
    case "FitV":
    case "FitBV":
      if (length > 1) return !1;
      break;
    case "FitR":
      if (length !== 4) return !1;
      value4 = !1;
      break;
    default:
      return !1;
  }
  for (const item of value3) if (!(typeof item == "number" || value4 && item === null)) return !1;
  return !0;
}

export const makeArr = () => [];

export const makeMap = () => new Map();

export const makeObj = () => Object.create(null);

export const makeSet = () => new Set();

typeof Blob.prototype.bytes != "function" && (Blob.prototype.bytes = async function () {
  return new Uint8Array(await this.arrayBuffer());
}), typeof Response.prototype.bytes != "function" && (Response.prototype.bytes = async function () {
  return new Uint8Array(await this.arrayBuffer());
}), typeof Iterator.prototype.join != "function" && (Iterator.prototype.join = function (arg) {
  return [...this].join(arg);
}), const_pl();

export function MathClamp(arg, arg2, arg3) {
  return Math.min(Math.max(arg, arg2), arg3);
}

export class PixelsPerInch {
  static CSS = 96;
  static PDF = 72;
  static PDF_TO_CSS_UNITS = this.CSS / this.PDF;
}

export class RenderingCancelledException extends const_qe {
  constructor(arg, extraDelay = 0) {
    super(arg, "RenderingCancelledException"), this.extraDelay = extraDelay;
  }
}

export function getRGBA(arg) {
  if (arg.startsWith("#")) {
    const value2 = arg.slice(1);
    return [parseInt(value2.slice(0, 2), 16), parseInt(value2.slice(2, 4), 16), parseInt(value2.slice(4, 6), 16), value2.length >= 8 ? parseInt(value2.slice(6, 8), 16) / 255 : 1];
  }
  if (arg.startsWith("rgb(")) {
    const [value2, value3, value4] = arg.slice(4, -1).split(",").map(item => parseInt(item, 10));
    return [value2, value3, value4, 1];
  }
  if (arg.startsWith("rgba(")) {
    const value2 = arg.slice(5, -1).split(",");
    return [parseInt(value2[0], 10), parseInt(value2[1], 10), parseInt(value2[2], 10), parseFloat(value2[3])];
  }
  const value = arg.match(/^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+|none))?\)$/);
  return value ? [Math.round(parseFloat(value[1]) * 255), Math.round(parseFloat(value[2]) * 255), Math.round(parseFloat(value[3]) * 255), value[4] !== void 0 && value[4] !== "none" ? parseFloat(value[4]) : 1] : null;
}

export function getRGB(arg) {
  const rGBA = getRGBA(arg);
  return rGBA ? rGBA.slice(0, 3) : (fn_z(`Not a valid color format: "${arg}"`), [0, 0, 0]);
}

function fn_ut(arg) {
  const {
    a: value,
    b: value2,
    c: value3,
    d: value4,
    e: value5,
    f: value6
  } = arg.getTransform();
  return [value, value2, value3, value4, value5, value6];
}

function fn_me(arg) {
  const {
    a: value,
    b: value2,
    c: value3,
    d: value4,
    e: value5,
    f: value6
  } = arg.getTransform().invertSelf();
  return [value, value2, value3, value4, value5, value6];
}

export class OutputScale {
  constructor() {
    const {
      pixelRatio
    } = OutputScale;
    this.sx = pixelRatio, this.sy = pixelRatio;
  }
  get scaled() {
    return this.sx !== 1 || this.sy !== 1;
  }
  get symmetric() {
    return this.sx === this.sy;
  }
  limitCanvas(arg, arg2, arg3, arg4, arg5 = -1) {
    let value = 1 / 0,
      value2 = 1 / 0,
      value3 = 1 / 0;
    arg3 = OutputScale.capPixels(arg3, arg5), arg3 > 0 && (value = Math.sqrt(arg3 / (arg * arg2))), arg4 !== -1 && (value2 = arg4 / arg, value3 = arg4 / arg2);
    const sx = Math.min(value, value2, value3);
    return this.sx > sx || this.sy > sx ? (this.sx = sx, this.sy = sx, !0) : !1;
  }
  static get pixelRatio() {
    return globalThis.devicePixelRatio || 1;
  }
  static capPixels(arg, arg2) {
    if (arg2 >= 0) {
      const value = Math.ceil(window.screen.availWidth * window.screen.availHeight * this.pixelRatio ** 2 * (1 + arg2 / 100));
      return arg > 0 ? Math.min(arg, value) : value;
    }
    return arg;
  }
}

export function applyOpacity(arg, arg2) {
  arg2 = MathClamp(arg2 ?? 1, 0, 1);
  const value = 255 * (1 - arg2);
  return arg.map(item => Math.round(item * arg2 + value));
}

function fn_rn(arg, arg2) {
  const value = arg[0] / 255,
    value2 = arg[1] / 255,
    value3 = arg[2] / 255,
    value4 = Math.max(value, value2, value3),
    value5 = Math.min(value, value2, value3),
    value6 = (value4 + value5) / 2;
  if (value4 === value5) arg2[0] = arg2[1] = 0;else {
    const value7 = value4 - value5;
    switch (arg2[1] = value6 < .5 ? value7 / (value4 + value5) : value7 / (2 - value4 - value5), value4) {
      case value:
        arg2[0] = ((value2 - value3) / value7 + (value2 < value3 ? 6 : 0)) * 60;
        break;
      case value2:
        arg2[0] = ((value3 - value) / value7 + 2) * 60;
        break;
      case value3:
        arg2[0] = ((value - value2) / value7 + 4) * 60;
        break;
    }
  }
  arg2[2] = value6;
}

function fn_Qi(arg, arg2) {
  const value = arg[0],
    value2 = arg[1],
    value3 = arg[2],
    value4 = (1 - Math.abs(2 * value3 - 1)) * value2,
    value5 = value4 * (1 - Math.abs(value / 60 % 2 - 1)),
    value6 = value3 - value4 / 2;
  switch (Math.floor(value / 60)) {
    case 0:
      arg2[0] = value4 + value6, arg2[1] = value5 + value6, arg2[2] = value6;
      break;
    case 1:
      arg2[0] = value5 + value6, arg2[1] = value4 + value6, arg2[2] = value6;
      break;
    case 2:
      arg2[0] = value6, arg2[1] = value4 + value6, arg2[2] = value5 + value6;
      break;
    case 3:
      arg2[0] = value6, arg2[1] = value5 + value6, arg2[2] = value4 + value6;
      break;
    case 4:
      arg2[0] = value5 + value6, arg2[1] = value6, arg2[2] = value4 + value6;
      break;
    case 5:
    case 6:
      arg2[0] = value4 + value6, arg2[1] = value6, arg2[2] = value5 + value6;
      break;
  }
}

function fn_Zi(arg) {
  return arg <= .03928 ? arg / 12.92 : ((arg + .055) / 1.055) ** 2.4;
}

function fn_nn2(arg, arg2, arg3) {
  fn_Qi(arg, arg3), arg3.map(fn_Zi);
  const value = .2126 * arg3[0] + .7152 * arg3[1] + .0722 * arg3[2];
  fn_Qi(arg2, arg3), arg3.map(fn_Zi);
  const value2 = .2126 * arg3[0] + .7152 * arg3[1] + .0722 * arg3[2];
  return value > value2 ? (value + .05) / (value2 + .05) : (value2 + .05) / (value + .05);
}

const map = new Map();

export function findContrastColor(arg, arg2) {
  const value = arg[0] + arg[1] * 256 + arg[2] * 65536 + arg2[0] * 16777216 + arg2[1] * 4294967296 + arg2[2] * 1099511627776;
  let hexColor = map.get(value);
  if (hexColor) return hexColor;
  const float32Array3 = new Float32Array(9),
    value2 = float32Array3.subarray(0, 3),
    value3 = float32Array3.subarray(3, 6);
  fn_rn(arg, value3);
  const value4 = float32Array3.subarray(6, 9);
  fn_rn(arg2, value4);
  const value5 = value4[2] < .5,
    value6 = value5 ? 12 : 4.5;
  if (value3[2] = value5 ? Math.sqrt(value3[2]) : 1 - Math.sqrt(1 - value3[2]), fn_nn2(value3, value4, value2) < value6) {
    let value7, value8;
    value5 ? (value7 = value3[2], value8 = 1) : (value7 = 0, value8 = value3[2]);
    const count = .005;
    for (; value8 - value7 > count;) {
      const value9 = value3[2] = (value7 + value8) / 2;
      value5 === fn_nn2(value3, value4, value2) < value6 ? value7 = value9 : value8 = value9;
    }
    value3[2] = value5 ? value8 : value7;
  }
  return fn_Qi(value3, value2), hexColor = Util.makeHexColor(Math.round(value2[0] * 255), Math.round(value2[1] * 255), Math.round(value2[2] * 255)), map.set(value, hexColor), hexColor;
}

function fn_da(arg) {
  const path2D = new Path2D();
  if (!arg) return path2D;
  for (let count = 0, length = arg.length; count < length;) switch (arg[count++]) {
    case const_ms.moveTo:
      path2D.moveTo(arg[count++], arg[count++]);
      break;
    case const_ms.lineTo:
      path2D.lineTo(arg[count++], arg[count++]);
      break;
    case const_ms.curveTo:
      path2D.bezierCurveTo(arg[count++], arg[count++], arg[count++], arg[count++], arg[count++], arg[count++]);
      break;
    case const_ms.quadraticCurveTo:
      path2D.quadraticCurveTo(arg[count++], arg[count++], arg[count++], arg[count++]);
      break;
    case const_ms.closePath:
      path2D.closePath();
      break;
    default:
      fn_z(`Unrecognized drawing path operator: ${arg[count - 1]}`);
      break;
  }
  return path2D;
}

const_ml(), const_Bl2(), const_Ll2(), const_gl(), const_bl(), const_Ul2(), const_ll(), const_cl(), const_dl(), const_yl();

class Class_Fs {
  constructor({
    viewBox,
    userUnit,
    scale,
    rotation,
    offsetX = 0,
    offsetY = 0,
    dontFlip = !1
  }) {
    this.viewBox = viewBox, this.userUnit = userUnit, this.scale = scale, this.rotation = rotation, this.offsetX = offsetX, this.offsetY = offsetY, scale *= userUnit;
    const value = (viewBox[2] + viewBox[0]) / 2,
      value2 = (viewBox[3] + viewBox[1]) / 2;
    let value3, value4, value5, value6;
    switch (rotation %= 360, rotation < 0 && (rotation += 360), rotation) {
      case 180:
        value3 = -1, value4 = 0, value5 = 0, value6 = 1;
        break;
      case 90:
        value3 = 0, value4 = 1, value5 = 1, value6 = 0;
        break;
      case 270:
        value3 = 0, value4 = -1, value5 = -1, value6 = 0;
        break;
      case 0:
        value3 = 1, value4 = 0, value5 = 0, value6 = -1;
        break;
      default:
        throw new Error("PageViewport: Invalid rotation, must be a multiple of 90 degrees.");
    }
    dontFlip && (value5 = -value5, value6 = -value6);
    let value7, value8, width, height;
    value3 === 0 ? (value7 = Math.abs(value2 - viewBox[1]) * scale + offsetX, value8 = Math.abs(value - viewBox[0]) * scale + offsetY, width = (viewBox[3] - viewBox[1]) * scale, height = (viewBox[2] - viewBox[0]) * scale) : (value7 = Math.abs(value - viewBox[0]) * scale + offsetX, value8 = Math.abs(value2 - viewBox[1]) * scale + offsetY, width = (viewBox[2] - viewBox[0]) * scale, height = (viewBox[3] - viewBox[1]) * scale), this.transform = [value3 * scale, value4 * scale, value5 * scale, value6 * scale, value7 - value3 * scale * value - value5 * scale * value2, value8 - value4 * scale * value - value6 * scale * value2], this.width = width, this.height = height;
  }
  get rawDims() {
    const viewBox = this.viewBox;
    return shadow(this, "rawDims", {
      pageWidth: viewBox[2] - viewBox[0],
      pageHeight: viewBox[3] - viewBox[1],
      pageX: viewBox[0],
      pageY: viewBox[1]
    });
  }
  clone({
    scale = this.scale,
    rotation = this.rotation,
    offsetX = this.offsetX,
    offsetY = this.offsetY,
    dontFlip = !1
  } = {}) {
    return new Class_Fs({
      viewBox: this.viewBox.slice(),
      userUnit: this.userUnit,
      scale,
      rotation,
      offsetX,
      offsetY,
      dontFlip
    });
  }
  convertToViewportPoint(arg, arg2) {
    const list = [arg, arg2];
    return Util.applyTransform(list, this.transform), list;
  }
  convertToPdfPoint(arg, arg2) {
    const list = [arg, arg2];
    return Util.applyInverseTransform(list, this.transform), list;
  }
}

class Class_Ss {
  static textContent(arg) {
    const items = [],
      value = {
        items,
        styles: Object.create(null)
      };
    function fn(arg2) {
      if (!arg2) return;
      let str = null;
      const name = arg2.name;
      if (name === "#text") str = arg2.value;else if (Class_Ss.shouldBuildText(name)) arg2?.attributes?.textContent ? str = arg2.attributes.textContent : arg2.value && (str = arg2.value);else return;
      if (str !== null && items.push({
        str
      }), !!arg2.children) for (const item of arg2.children) fn(item);
    }
    return fn(arg), value;
  }
  static shouldBuildText(arg) {
    return !(arg === "textarea" || arg === "input" || arg === "option" || arg === "select");
  }
}

const const_Zl = /url\(|image-set\(/i;

const const_tc = /^on/i;

export class XfaLayer {
  static get _allowedHtmlElements() {
    return shadow(this, "_allowedHtmlElements", new Set(["a", "b", "br", "button", "div", "i", "img", "input", "label", "li", "ol", "option", "p", "select", "span", "sub", "sup", "textarea", "ul"]));
  }
  static get _allowedSvgElements() {
    return shadow(this, "_allowedSvgElements", new Set(["ellipse", "line", "path", "rect", "svg"]));
  }
  static get _allowedRichTextElements() {
    return shadow(this, "_allowedRichTextElements", new Set(["a", "b", "br", "div", "i", "li", "ol", "p", "span", "sub", "sup", "ul"]));
  }
  static get _allowedRichTextAttributes() {
    return shadow(this, "_allowedRichTextAttributes", new Set(["class", "dir", "style"]));
  }
  static get _allowedRichTextStyles() {
    return shadow(this, "_allowedRichTextStyles", new Set(["color", "font", "fontFamily", "fontSize", "fontStretch", "fontStyle", "fontWeight", "kerningMode", "letterSpacing", "lineHeight", "margin", "marginBottom", "marginLeft", "marginRight", "marginTop", "orphans", "paddingLeft", "paddingRight", "breakAfter", "breakBefore", "breakInside", "tabInterval", "tabStop", "textAlign", "textDecoration", "textIndent", "transform", "verticalAlign", "widows"]));
  }
  static setupStorage(arg, arg2, arg3, arg4, arg5) {
    const textContent = arg4.getValue(arg2, {
      value: null
    });
    switch (arg3.name) {
      case "textarea":
        if (textContent.value !== null && (arg.textContent = textContent.value), arg5 === "print") break;
        arg.addEventListener("input", event => {
          arg4.setValue(arg2, {
            value: event.target.value
          });
        });
        break;
      case "input":
        if (arg3.attributes.type === "radio" || arg3.attributes.type === "checkbox") {
          if (textContent.value === arg3.attributes.xfaOn ? arg.setAttribute("checked", !0) : textContent.value === arg3.attributes.xfaOff && arg.removeAttribute("checked"), arg5 === "print") break;
          arg.addEventListener("change", event => {
            arg4.setValue(arg2, {
              value: event.target.checked ? event.target.getAttribute("xfaOn") : event.target.getAttribute("xfaOff")
            });
          });
        } else {
          if (textContent.value !== null && arg.setAttribute("value", textContent.value), arg5 === "print") break;
          arg.addEventListener("input", event => {
            arg4.setValue(arg2, {
              value: event.target.value
            });
          });
        }
        break;
      case "select":
        if (textContent.value !== null) {
          arg.setAttribute("value", textContent.value);
          for (const item of arg3.children) item.attributes.value === textContent.value ? item.attributes.selected = !0 : Object.hasOwn(item.attributes, "selected") && delete item.attributes.selected;
        }
        arg.addEventListener("input", event => {
          const options = event.target.options,
            value = options.selectedIndex === -1 ? "" : options[options.selectedIndex].value;
          arg4.setValue(arg2, {
            value
          });
        });
        break;
    }
  }
  static setAttributes({
    html,
    element,
    storage = null,
    intent,
    linkService
  }) {
    const {
        attributes
      } = element,
      value = html instanceof HTMLAnchorElement;
    attributes.type === "radio" && (attributes.name = `${attributes.name}-${intent}`);
    for (const [item, textContent] of Object.entries(attributes)) if (!(textContent == null || const_tc.test(item)) && !(intent === "richText" && !this._allowedRichTextAttributes.has(item))) switch (item) {
      case "class":
        textContent.length && html.setAttribute(item, textContent.join(" "));
        break;
      case "dataId":
        break;
      case "id":
        html.setAttribute("data-element-id", textContent);
        break;
      case "style":
        if (intent === "richText") {
          const _allowedRichTextStyles = this._allowedRichTextStyles;
          for (const [item2, item3] of Object.entries(textContent)) _allowedRichTextStyles.has(item2) && !const_Zl.test(item3) && (html.style[item2] = item3);
        } else Object.assign(html.style, textContent);
        break;
      case "textContent":
        html.textContent = textContent;
        break;
      default:
        (!value || item !== "href" && item !== "newWindow") && html.setAttribute(item, textContent);
    }
    value && linkService?.addLinkAttributes(html, attributes.href, attributes.newWindow), storage && attributes.dataId && this.setupStorage(html, attributes.dataId, element, storage);
  }
  static #t(arg, arg2, arg3) {
    return arg3 === "richText" ? !arg2 && this._allowedRichTextElements.has(arg) ? document.createElement(arg) : null : arg2 ? arg2 === httpWwwW3Org2000SvgKey && this._allowedSvgElements.has(arg) ? document.createElementNS(httpWwwW3Org2000SvgKey, arg) : null : this._allowedHtmlElements.has(arg) ? document.createElement(arg) : null;
  }
  static render(arg) {
    const annotationStorage = arg.annotationStorage,
      linkService = arg.linkService,
      xfaHtml = arg.xfaHtml,
      intent = arg.intent || "display",
      html = this.#t(xfaHtml.name, xfaHtml.attributes?.xmlns, intent) ?? document.createElement("div");
    xfaHtml.attributes && this.setAttributes({
      html,
      element: xfaHtml,
      intent,
      linkService
    });
    const value = intent !== "richText",
      div = arg.div;
    if (div.append(html), arg.viewport) {
      const transform = `matrix(${arg.viewport.transform.join(",")})`;
      div.style.transform = transform;
    }
    value && div.setAttribute("class", "xfaLayer xfaFont");
    const textDivs = [];
    if (xfaHtml.children.length === 0) {
      if (xfaHtml.value) {
        const textNode = document.createTextNode(xfaHtml.value);
        html.append(textNode), value && Class_Ss.shouldBuildText(xfaHtml.name) && textDivs.push(textNode);
      }
      return {
        textDivs
      };
    }
    const list = [[xfaHtml, -1, html]];
    for (; list.length > 0;) {
      const [value2, value3, value4] = list.at(-1);
      if (value3 + 1 === value2.children.length) {
        list.pop();
        continue;
      }
      const element = value2.children[++list.at(-1)[1]];
      if (element === null) continue;
      const {
        name
      } = element;
      if (name === "#text") {
        const textNode = document.createTextNode(element.value);
        textDivs.push(textNode), value4.append(textNode);
        continue;
      }
      const html2 = this.#t(name, element.attributes?.xmlns, intent);
      if (html2) {
        if (value4.append(html2), element.attributes && this.setAttributes({
          html: html2,
          element,
          storage: annotationStorage,
          intent,
          linkService
        }), element.children?.length > 0) list.push([element, -1, html2]);else if (element.value) {
          const textNode = document.createTextNode(element.value);
          value && Class_Ss.shouldBuildText(name) && textDivs.push(textNode), html2.append(textNode);
        }
      }
    }
    for (const item of div.querySelectorAll(".xfaNonInteractive input, .xfaNonInteractive textarea")) item.setAttribute("readOnly", !0);
    return {
      textDivs
    };
  }
  static update(arg) {
    const transform = `matrix(${arg.viewport.transform.join(",")})`;
    arg.div.style.transform = transform, arg.div.hidden = !1;
  }
  static getPageViewport(arg, {
    scale = 1,
    rotation = 0
  }) {
    const {
      width,
      height
    } = arg.attributes.style;
    return new Class_Fs({
      viewBox: [0, 0, parseInt(width, 10), parseInt(height, 10)],
      userUnit: 1,
      scale,
      rotation
    });
  }
}

export async function fetchData(arg, arg2 = "text") {
  if (fn_bs(arg, document.baseURI)) {
    const value = await fetch(arg);
    if (!value.ok) throw new Error(value.statusText);
    switch (arg2) {
      case "blob":
        return value.blob();
      case "bytes":
        return value.bytes();
      case "json":
        return value.json();
    }
    return value.text();
  }
  return new Promise((resolve, reject) => {
    const xMLHttpRequest = new XMLHttpRequest();
    xMLHttpRequest.open("GET", arg, !0), xMLHttpRequest.responseType = arg2 === "bytes" ? "arraybuffer" : arg2, xMLHttpRequest.onreadystatechange = () => {
      if (xMLHttpRequest.readyState === XMLHttpRequest.DONE) {
        if (xMLHttpRequest.status === 200 || xMLHttpRequest.status === 0) {
          switch (arg2) {
            case "bytes":
              resolve(new Uint8Array(xMLHttpRequest.response));
              return;
            case "blob":
            case "json":
              resolve(xMLHttpRequest.response);
              return;
          }
          resolve(xMLHttpRequest.responseText);
          return;
        }
        reject(new Error(xMLHttpRequest.statusText));
      }
    }, xMLHttpRequest.send(null);
  });
}

export function isDataScheme(arg) {
  const length = arg.length;
  let count = 0;
  for (; count < length && arg[count].trim() === "";) count++;
  return arg.substring(count, count + 5).toLowerCase() === "data:";
}

export function isPdfFile(arg) {
  return typeof arg == "string" && /\.pdf$/i.test(arg);
}

export function getFilenameFromUrl(arg) {
  return [arg] = arg.split(/[#?]/, 1), fn_Yi(arg);
}

export function getPdfFilenameFromUrl(arg, arg2 = "document.pdf") {
  if (typeof arg != "string") return arg2;
  if (isDataScheme(arg)) return fn_z('getPdfFilenameFromUrl: ignore "data:"-URL for performance reasons.'), arg2;
  const value = (arg3 => {
    try {
      return new URL(arg3);
    } catch {}
    try {
      return new URL(decodeURIComponent(arg3));
    } catch {}
    try {
      return new URL(arg3, "https://foo.bar");
    } catch {}
    try {
      return new URL(decodeURIComponent(arg3), "https://foo.bar");
    } catch {}
    return null;
  })(arg);
  if (!value) return arg2;
  const fn = arg3 => {
      try {
        let value4 = decodeURIComponent(arg3);
        return value4.includes("/") && (value4 = fn_Yi(value4), value4.length === 4 && value2.test(value4)) ? arg3 : value4;
      } catch {
        return arg3;
      }
    },
    value2 = /\.pdf$/i,
    value3 = fn_Yi(value.pathname);
  if (value2.test(value3)) return fn(value3);
  if (value.searchParams.size > 0) {
    const fn2 = arg3 => [...arg3].findLast(item => value2.test(item)),
      value4 = fn2(value.searchParams.values()) ?? fn2(value.searchParams.keys());
    if (value4) return fn(value4);
  }
  if (value.hash) {
    const {
      hash
    } = value;
    let value4 = -1;
    for (const {
      index
    } of hash.matchAll(/\.pdf\b/gi)) value4 = index;
    if (value4 > 0) {
      let value5 = value4;
      for (; value5 > 0 && !"/?#=".includes(hash[value5 - 1]);) value5--;
      if (value5 < value4) return fn(hash.slice(value5, value4 + 4));
    }
  }
  return arg2;
}

function fn_bs(arg, arg2) {
  const value = arg2 ? URL.parse(arg, arg2) : URL.parse(arg);
  return /https?:/.test(value?.protocol ?? "");
}

export function noContextMenu(arg) {
  arg.preventDefault();
}

export function stopEvent(arg) {
  arg.preventDefault(), arg.stopPropagation();
}

export class PDFDateString {
  static #t;
  static toDateObject(arg) {
    if (arg instanceof Date) return arg;
    if (!arg || typeof arg != "string") return null;
    this.#t ||= new RegExp("^D:(\\d{4})(\\d{2})?(\\d{2})?(\\d{2})?(\\d{2})?(\\d{2})?([Z|+\\-])?(\\d{2})?'?(\\d{2})?'?");
    const value = this.#t.exec(arg);
    if (!value) return null;
    const value2 = parseInt(value[1], 10);
    let value3 = parseInt(value[2], 10);
    value3 = value3 >= 1 && value3 <= 12 ? value3 - 1 : 0;
    let value4 = parseInt(value[3], 10);
    value4 = value4 >= 1 && value4 <= 31 ? value4 : 1;
    let value5 = parseInt(value[4], 10);
    value5 = value5 >= 0 && value5 <= 23 ? value5 : 0;
    let value6 = parseInt(value[5], 10);
    value6 = value6 >= 0 && value6 <= 59 ? value6 : 0;
    let value7 = parseInt(value[6], 10);
    value7 = value7 >= 0 && value7 <= 59 ? value7 : 0;
    const value8 = value[7] || "Z";
    let value9 = parseInt(value[8], 10);
    value9 = value9 >= 0 && value9 <= 23 ? value9 : 0;
    let value10 = parseInt(value[9], 10) || 0;
    return value10 = value10 >= 0 && value10 <= 59 ? value10 : 0, value8 === "-" ? (value5 += value9, value6 += value10) : value8 === "+" && (value5 -= value9, value6 -= value10), new Date(Date.UTC(value2, value3, value4, value5, value6, value7));
  }
}

function fn_ic(arg) {
  const element = document.createElement("span");
  element.style.visibility = "hidden", element.style.colorScheme = "only light", document.body.append(element);
  for (const color of arg.keys()) {
    element.style.color = color;
    const color2 = window.getComputedStyle(element).color;
    arg.set(color, getRGB(color2));
  }
  element.remove();
}

export function setLayerDimensions(arg, arg2, arg3 = !1, arg4 = !0) {
  if (arg2 instanceof Class_Fs) {
    const {
        pageWidth,
        pageHeight
      } = arg2.rawDims,
      {
        style
      } = arg,
      height = `round(down, var(--total-scale-factor) * ${pageWidth}px, var(--scale-round-x))`,
      height2 = `round(down, var(--total-scale-factor) * ${pageHeight}px, var(--scale-round-y))`;
    !arg3 || arg2.rotation % 180 === 0 ? (style.width = height, style.height = height2) : (style.width = height2, style.height = height);
  }
  arg4 && arg.setAttribute("data-main-rotation", arg2.rotation);
}

export const set = new Set(["image/apng", "image/avif", "image/bmp", "image/gif", "image/jpeg", "image/png", "image/svg+xml", "image/webp", "image/x-icon"]);

class Class_rc {
  static get isDarkMode() {
    return shadow(this, "isDarkMode", !!window?.matchMedia?.("(prefers-color-scheme: dark)").matches);
  }
}

export class CSSConstants {
  static get commentForegroundColor() {
    const element = document.createElement("span");
    element.classList.add("comment", "sidebar");
    const {
      style
    } = element;
    style.width = style.height = "0", style.display = "none", style.color = "var(--comment-fg-color)", document.body.append(element);
    const {
      color
    } = window.getComputedStyle(element);
    return element.remove(), shadow(this, "commentForegroundColor", getRGB(color));
  }
}

export function renderRichText({
  html,
  dir,
  className
}, arg) {
  const documentFragment = document.createDocumentFragment();
  if (typeof html == "string") {
    const element = document.createElement("p");
    element.dir = dir || "auto";
    const value = html.split(/\r\n?|\n/);
    for (let count = 0, length = value.length; count < length; ++count) {
      const value2 = value[count];
      element.append(document.createTextNode(value2)), count < length - 1 && element.append(document.createElement("br"));
    }
    documentFragment.append(element);
  } else XfaLayer.render({
    xfaHtml: html,
    div: documentFragment,
    intent: "richText"
  });
  documentFragment.firstElementChild.classList.add("richText", className), arg.append(documentFragment);
}

class Class_ws {
  #t = null;
  #e = null;
  #s;
  #i = null;
  #r = null;
  #n = null;
  #a = null;
  #o = null;
  static #l = null;
  constructor(arg) {
    this.#s = arg, Class_ws.#l ||= Object.freeze({
      freetext: "pdfjs-editor-remove-freetext-button",
      highlight: "pdfjs-editor-remove-highlight-button",
      ink: "pdfjs-editor-remove-ink-button",
      stamp: "pdfjs-editor-remove-stamp-button",
      signature: "pdfjs-editor-remove-signature-button"
    });
  }
  render() {
    const value = this.#t = document.createElement("div");
    value.classList.add("editToolbar", "hidden"), value.setAttribute("role", "toolbar");
    const signal = this.#s._uiManager._signal;
    signal instanceof AbortSignal && !signal.aborted && (value.addEventListener("contextmenu", noContextMenu, {
      signal
    }), value.addEventListener("pointerdown", Class_ws.#c, {
      signal
    }));
    const value2 = this.#i = document.createElement("div");
    value2.className = "buttons", value.append(value2);
    const toolbarPosition = this.#s.toolbarPosition;
    if (toolbarPosition) {
      const {
          style
        } = value,
        value3 = this.#s._uiManager.direction === "ltr" ? 1 - toolbarPosition[0] : toolbarPosition[0];
      style.insetInlineEnd = `${100 * value3}%`, style.top = `calc(${100 * toolbarPosition[1]}% + var(--editor-toolbar-vert-offset))`;
    }
    return value;
  }
  get div() {
    return this.#t;
  }
  static #c(arg) {
    arg.stopPropagation();
  }
  #u(arg) {
    this.#s._focusEventsAllowed = !1, stopEvent(arg);
  }
  #h(arg) {
    this.#s._focusEventsAllowed = !0, stopEvent(arg);
  }
  #f(arg) {
    const signal = this.#s._uiManager._signal;
    return !(signal instanceof AbortSignal) || signal.aborted ? !1 : (arg.addEventListener("focusin", this.#u.bind(this), {
      capture: !0,
      signal
    }), arg.addEventListener("focusout", this.#h.bind(this), {
      capture: !0,
      signal
    }), arg.addEventListener("contextmenu", noContextMenu, {
      signal
    }), !0);
  }
  hide() {
    this.#t.classList.add("hidden"), this.#e?.hideDropdown();
  }
  show() {
    this.#t.classList.remove("hidden"), this.#r?.shown(), this.#n?.shown();
  }
  addDeleteButton() {
    const {
        editorType,
        _uiManager
      } = this.#s,
      element = document.createElement("button");
    element.classList.add("basic", "deleteButton"), element.tabIndex = 0, element.setAttribute("data-l10n-id", Class_ws.#l[editorType]), this.#f(element) && element.addEventListener("click", event => {
      _uiManager.delete();
    }, {
      signal: _uiManager._signal
    }), this.#i.append(element);
  }
  get #p() {
    const element = document.createElement("div");
    return element.className = "divider", element;
  }
  async addAltText(arg) {
    const value = await arg.render();
    this.#f(value), this.#i.append(value, this.#p), this.#r = arg;
  }
  addComment(arg, arg2 = null) {
    if (this.#n) return;
    const value = arg.renderForToolbar();
    if (!value) return;
    this.#f(value);
    const value2 = this.#a = this.#p;
    arg2 ? (this.#i.insertBefore(value, arg2), this.#i.insertBefore(value2, arg2)) : this.#i.append(value, value2), this.#n = arg, arg.toolbar = this;
  }
  addColorPicker(arg) {
    if (this.#e) return;
    this.#e = arg;
    const value = arg.renderButton();
    this.#f(value), this.#i.append(value, this.#p);
  }
  async addEditSignatureButton(arg) {
    const value = this.#o = await arg.renderEditButton(this.#s);
    value && (this.#f(value), this.#i.append(value, this.#p));
  }
  removeButton(arg) {
    arg === "comment" && (this.#n?.removeToolbarCommentButton(), this.#n = null, this.#a?.remove(), this.#a = null);
  }
  async addButton(arg, arg2) {
    switch (arg) {
      case "colorPicker":
        arg2 && this.addColorPicker(arg2);
        break;
      case "altText":
        arg2 && (await this.addAltText(arg2));
        break;
      case "editSignature":
        arg2 && (await this.addEditSignatureButton(arg2));
        break;
      case "delete":
        this.addDeleteButton();
        break;
      case "comment":
        arg2 && this.addComment(arg2);
        break;
    }
  }
  async addButtonBefore(arg, arg2, arg3) {
    if (!arg2 && arg === "comment") return;
    const element = this.#i.querySelector(arg3);
    element && arg === "comment" && this.addComment(arg2, element);
  }
  updateEditSignatureButton(title) {
    this.#o && (this.#o.title = title);
  }
  remove() {
    this.#t.remove(), this.#e?.destroy(), this.#e = null;
  }
}

class Class_ac {
  #t = null;
  #e = null;
  #s;
  constructor(arg) {
    this.#s = arg;
  }
  #i() {
    const value = this.#e = document.createElement("div");
    value.className = "editToolbar", value.setAttribute("role", "toolbar"), value.dir = this.#s.direction;
    const _signal = this.#s._signal;
    _signal instanceof AbortSignal && !_signal.aborted && value.addEventListener("contextmenu", noContextMenu, {
      signal: _signal
    });
    const value2 = this.#t = document.createElement("div");
    return value2.className = "buttons", value.append(value2), this.#s.hasCommentManager() && this.#n("commentButton", "pdfjs-comment-floating-button", "pdfjs-comment-floating-button-label", () => {
      this.#s.commentSelection("floating_button");
    }), this.#n("highlightButton", "pdfjs-highlight-floating-button1", "pdfjs-highlight-floating-button-label", () => {
      this.#s.highlightSelection("floating_button");
    }), value;
  }
  #r(arg, arg2) {
    let count = 0,
      count2 = 0;
    for (const item of arg) {
      const value = item.y + item.height;
      if (value < count) continue;
      const value2 = item.x + (arg2 ? item.width : 0);
      if (value > count) {
        count2 = value2, count = value;
        continue;
      }
      arg2 ? value2 > count2 && (count2 = value2) : value2 < count2 && (count2 = value2);
    }
    return [arg2 ? 1 - count2 : count2, count];
  }
  show(arg, arg2, arg3) {
    const [value, value2] = this.#r(arg2, arg3),
      {
        style
      } = this.#e ||= this.#i();
    arg.append(this.#e), style.insetInlineEnd = `${100 * value}%`, style.top = `calc(${100 * value2}% + var(--editor-toolbar-vert-offset))`;
  }
  hide() {
    this.#e.remove();
  }
  #n(arg, arg2, arg3, arg4) {
    const element = document.createElement("button");
    element.classList.add("basic", arg), element.tabIndex = 0, element.setAttribute("data-l10n-id", arg2);
    const element2 = document.createElement("span");
    element.append(element2), element2.className = "visuallyHidden", element2.setAttribute("data-l10n-id", arg3);
    const signal = this.#s._signal;
    signal instanceof AbortSignal && !signal.aborted && (element.addEventListener("contextmenu", noContextMenu, {
      signal
    }), element.addEventListener("click", arg4, {
      signal
    })), this.#t.append(element);
  }
}

const internal = "0a475cb6-573c-46ed-869d-fa7c5839d995";

const const_ji = Object.freeze({
  internal
});

function fn_pa(arg, arg2, arg3) {
  for (const item of arg3) arg2.addEventListener(item, arg[item].bind(arg));
}

class Class_at {
  static #t = NaN;
  static #e = null;
  static #s = NaN;
  static #i = null;
  static initializeAndAddPointerId(arg) {
    (Class_at.#e ||= new Set()).add(arg);
  }
  static setPointer(arg, arg2) {
    Class_at.#t ||= arg2, Class_at.#i ??= arg;
  }
  static setTimeStamp(arg) {
    Class_at.#s = arg;
  }
  static isSamePointerId(arg) {
    return Class_at.#t === arg;
  }
  static isSamePointerIdOrRemove(arg) {
    return Class_at.#t === arg ? !0 : (Class_at.#e?.delete(arg), !1);
  }
  static isSamePointerType(arg) {
    return Class_at.#i === arg;
  }
  static isInitializedAndDifferentPointerType(arg) {
    return Class_at.#i !== null && !Class_at.isSamePointerType(arg);
  }
  static isSameTimeStamp(arg) {
    return Class_at.#s === arg;
  }
  static isUsingMultiplePointers() {
    return Class_at.#e?.size >= 1;
  }
  static clearPointerType() {
    Class_at.#i = null;
  }
  static clearPointerIds() {
    Class_at.#t = NaN, Class_at.#e = null;
  }
  static clearTimeStamp() {
    Class_at.#s = NaN;
  }
}

class Class_lc {
  #t = 0;
  get id() {
    return `${pdfjsInternalEditorText}${this.#t++}`;
  }
}

class Class_Ir {
  #t = getUuid();
  #e = 0;
  #s = null;
  static get _isSVGFittingCanvas() {
    const src = `data:image/svg+xml;charset=UTF-8,<svg viewBox="0 0 1 1" width="1" height="1" xmlns="${httpWwwW3Org2000SvgKey}"><rect width="1" height="1" style="fill:red;"/></svg>`,
      context = new OffscreenCanvas(1, 3).getContext("2d", {
        willReadFrequently: !0
      }),
      image = new Image();
    image.src = src;
    const value = image.decode().then(() => (context.drawImage(image, 0, 0, 1, 1, 0, 0, 1, 3), new Uint32Array(context.getImageData(0, 0, 1, 1).data.buffer)[0] === 0));
    return shadow(this, "_isSVGFittingCanvas", value);
  }
  async #i(arg, file) {
    this.#s ||= new Map();
    let value = this.#s.get(arg);
    if (value === null) return null;
    if (value?.bitmap) return value.refCounter += 1, value;
    try {
      value ||= {
        bitmap: null,
        id: `image_${this.#t}_${this.#e++}`,
        refCounter: 0,
        isSvg: !1
      };
      let data;
      if (typeof file == "string" ? (value.url = file, data = await fetchData(file, "blob")) : file instanceof File ? data = value.file = file : file instanceof Blob && (data = file), data.type === "image/svg+xml") {
        const _isSVGFittingCanvas = Class_Ir._isSVGFittingCanvas,
          fileReader = new FileReader(),
          image = new Image(),
          promise = new Promise((resolve, onerror) => {
            image.onload = () => {
              value.bitmap = image, value.isSvg = !0, resolve();
            }, fileReader.onload = async () => {
              const value2 = value.svgUrl = fileReader.result;
              image.src = (await _isSVGFittingCanvas) ? `${value2}#svgView(preserveAspectRatio(none))` : value2;
            }, image.onerror = fileReader.onerror = onerror;
          });
        fileReader.readAsDataURL(data), await promise;
      } else value.bitmap = await createImageBitmap(data);
      value.refCounter = 1;
    } catch (error) {
      fn_z(error), value = null;
    }
    return this.#s.set(arg, value), value && this.#s.set(value.id, value), value;
  }
  async getFromFile(arg) {
    const {
      lastModified,
      name,
      size,
      type
    } = arg;
    return this.#i(`${lastModified}_${name}_${size}_${type}`, arg);
  }
  async getFromUrl(arg) {
    return this.#i(arg, arg);
  }
  async getFromBlob(arg, arg2) {
    const value = await arg2;
    return this.#i(arg, value);
  }
  async getFromId(arg) {
    this.#s ||= new Map();
    const value = this.#s.get(arg);
    if (!value) return null;
    if (value.bitmap) return value.refCounter += 1, value;
    if (value.file) return this.getFromFile(value.file);
    if (value.blobPromise) {
      const {
        blobPromise
      } = value;
      return delete value.blobPromise, this.getFromBlob(value.id, blobPromise);
    }
    return this.getFromUrl(value.url);
  }
  getFromCanvas(arg, arg2) {
    this.#s ||= new Map();
    let value = this.#s.get(arg);
    if (value?.bitmap) return value.refCounter += 1, value;
    const offscreenCanvas = new OffscreenCanvas(arg2.width, arg2.height);
    return offscreenCanvas.getContext("2d").drawImage(arg2, 0, 0), value = {
      bitmap: offscreenCanvas.transferToImageBitmap(),
      id: `image_${this.#t}_${this.#e++}`,
      refCounter: 1,
      isSvg: !1
    }, this.#s.set(arg, value), this.#s.set(value.id, value), value;
  }
  getSvgUrl(arg) {
    const value = this.#s.get(arg);
    return value?.isSvg ? value.svgUrl : null;
  }
  deleteId(arg) {
    this.#s ||= new Map();
    const value = this.#s.get(arg);
    if (!value || (value.refCounter -= 1, value.refCounter !== 0)) return;
    const {
      bitmap
    } = value;
    if (!value.url && !value.file) {
      const offscreenCanvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      offscreenCanvas.getContext("bitmaprenderer").transferFromImageBitmap(bitmap), value.blobPromise = offscreenCanvas.convertToBlob();
    }
    bitmap.close?.(), value.bitmap = null;
  }
  isValidId(arg) {
    return arg.startsWith(`image_${this.#t}_`);
  }
}

class Class_cc {
  #t = [];
  #e = !1;
  #s;
  #i = -1;
  constructor(arg = 128) {
    this.#s = arg;
  }
  add({
    cmd,
    undo,
    post,
    mustExec,
    type = NaN,
    overwriteIfSameType = !1,
    keepUndo = !1
  }) {
    if (mustExec && cmd(), this.#e) return;
    const value = {
      cmd,
      undo,
      post,
      type
    };
    if (this.#i === -1) {
      this.#t.length > 0 && (this.#t.length = 0), this.#i = 0, this.#t.push(value);
      return;
    }
    if (overwriteIfSameType && this.#t[this.#i].type === type) {
      keepUndo && (value.undo = this.#t[this.#i].undo), this.#t[this.#i] = value;
      return;
    }
    const value2 = this.#i + 1;
    value2 === this.#s ? this.#t.splice(0, 1) : (this.#i = value2, value2 < this.#t.length && this.#t.splice(value2)), this.#t.push(value);
  }
  undo() {
    if (this.#i === -1) return;
    this.#e = !0;
    const {
      undo,
      post
    } = this.#t[this.#i];
    undo(), post?.(), this.#e = !1, this.#i -= 1;
  }
  redo() {
    if (this.#i < this.#t.length - 1) {
      this.#i += 1, this.#e = !0;
      const {
        cmd,
        post
      } = this.#t[this.#i];
      cmd(), post?.(), this.#e = !1;
    }
  }
  hasSomethingToUndo() {
    return this.#i !== -1;
  }
  hasSomethingToRedo() {
    return this.#i < this.#t.length - 1;
  }
  cleanType(arg) {
    if (this.#i !== -1) {
      for (let value = this.#i; value >= 0; value--) if (this.#t[value].type !== arg) {
        this.#t.splice(value + 1, this.#i - value), this.#i = value;
        return;
      }
      this.#t.length = 0, this.#i = -1;
    }
  }
  destroy() {
    this.#t = null;
  }
}

class Class_Kt {
  static ALT = 1;
  static CTRL = 2;
  static META = 4;
  static SHIFT = 8;
  constructor(arg) {
    this.callbacks = new Map();
    const {
      isMac
    } = FeatureTest.platform;
    for (const [item, callback, options = {}] of arg) {
      const value = item.some(item2 => item2.startsWith("mac+"));
      for (const item2 of item) {
        let value2 = item2;
        if (value) {
          const value4 = item2.startsWith("mac+");
          if (isMac !== value4) continue;
          value4 && (value2 = item2.slice(4));
        }
        const [value3, modifiers] = Class_Kt.#t(value2);
        value3 !== null && this.callbacks.getOrInsertComputed(value3, makeArr).push({
          callback,
          options,
          modifiers
        });
      }
    }
  }
  static #t(arg) {
    let value = null,
      count = 0;
    for (let item of arg.split("+")) {
      if (item = item.trim(), !item) continue;
      const upperCase = item.toUpperCase(),
        value2 = Class_Kt[upperCase];
      if (value2) {
        count |= value2;
        continue;
      }
      if (value !== null) {
        fn_z(`KeyboardManager: multiple keys in shortcut "${arg}"`);
        break;
      }
      value = upperCase === "SPACE" ? " " : item;
    }
    return value === null && fn_z(`KeyboardManager: no key found in shortcut "${arg}"`), [value, count];
  }
  static #e(arg) {
    const value = /^(?:Key([A-Z])|(?:Digit|Numpad)(\d))$/.exec(arg);
    return value ? value[1]?.toLowerCase() ?? value[2] : null;
  }
  exec(arg, arg2) {
    let value = this.callbacks.get(arg2.key);
    if (!value) {
      if (/^[a-z]$/i.test(arg2.key)) return;
      const value4 = Class_Kt.#e(arg2.code);
      if (value4 === null || value4 === arg2.key || (value = this.callbacks.get(value4), !value)) return;
    }
    const value2 = (arg2.altKey ? Class_Kt.ALT : 0) | (arg2.ctrlKey ? Class_Kt.CTRL : 0) | (arg2.metaKey ? Class_Kt.META : 0) | (arg2.shiftKey ? Class_Kt.SHIFT : 0),
      value3 = value.find(item => item.modifiers === value2);
    if (!value3) return;
    const {
      callback,
      options: {
        bubbles = !1,
        args = [],
        checker = null
      }
    } = value3;
    checker && !checker(arg, arg2) || (callback.bind(arg, ...args, arg2)(), bubbles || stopEvent(arg2));
  }
}

class Class_kr {
  static _colorsMapping = new Map([["CanvasText", [0, 0, 0]], ["Canvas", [255, 255, 255]]]);
  get _colors() {
    const map2 = new Map([["CanvasText", null], ["Canvas", null]]);
    return fn_ic(map2), shadow(this, "_colors", map2);
  }
  convert(arg) {
    const rGB = getRGB(arg);
    if (!window.matchMedia("(forced-colors: active)").matches) return rGB;
    for (const [_color, _color2] of this._colors) if (_color2.every((item, index) => item === rGB[index])) return Class_kr._colorsMapping.get(_color);
    return rGB;
  }
  getHexCode(arg) {
    const value = this._colors.get(arg);
    return value ? Util.makeHexColor(...value) : arg;
  }
}

export class AnnotationEditorUIManager {
  #t = new AbortController();
  #e = null;
  #s = null;
  #i = new Map();
  #r = new Map();
  #n = null;
  #a = null;
  #o = null;
  #l = null;
  #c = null;
  #u = new Class_cc();
  #h = null;
  #f = null;
  #p = null;
  #m = 0;
  #d = new Set();
  #g = null;
  #v = null;
  #y = new Set();
  _editorUndoBar = null;
  #b = !1;
  #w = !1;
  #A = !1;
  #S = null;
  #_ = null;
  #E = null;
  #O = null;
  #P = !1;
  #C = null;
  #R = new Class_lc();
  #I = !1;
  #M = !1;
  #D = !1;
  #F = null;
  #B = null;
  #z = null;
  #U = null;
  #$ = null;
  #x = AnnotationEditorType.NONE;
  #T = new Set();
  #j = null;
  #G = null;
  #V = null;
  #q = null;
  #Y = null;
  #K = {
    isEditing: !1,
    isEmpty: !0,
    hasSomethingToUndo: !1,
    hasSomethingToRedo: !1,
    hasSelectedEditor: !1,
    hasSelectedText: !1
  };
  #N = [0, 0];
  #L = null;
  #X = null;
  #tt = null;
  #et = null;
  #H = null;
  static TRANSLATE_SMALL = 1;
  static TRANSLATE_BIG = 10;
  static get _keyboardManager() {
    const prototype = AnnotationEditorUIManager.prototype,
      checker = arg => arg.#X.contains(document.activeElement) && document.activeElement.tagName !== "BUTTON" && arg.hasSomethingToControl(),
      checker2 = (arg, {
        target
      }) => {
        if (target instanceof HTMLInputElement) {
          const {
            type
          } = target;
          return type !== "text" && type !== "number";
        }
        return !0;
      },
      TRANSLATE_SMALL = this.TRANSLATE_SMALL,
      TRANSLATE_BIG = this.TRANSLATE_BIG;
    return shadow(this, "_keyboardManager", new Class_Kt([[["ctrl+a", "mac+meta+a"], prototype.selectAll, {
      checker: checker2
    }], [["ctrl+z", "mac+meta+z"], prototype.undo, {
      checker: checker2
    }], [["ctrl+y", "ctrl+shift+z", "mac+meta+shift+z", "ctrl+shift+Z", "mac+meta+shift+Z"], prototype.redo, {
      checker: checker2
    }], [["Backspace", "alt+Backspace", "ctrl+Backspace", "shift+Backspace", "mac+Backspace", "mac+alt+Backspace", "mac+ctrl+Backspace", "Delete", "ctrl+Delete", "shift+Delete", "mac+Delete"], prototype.delete, {
      checker: checker2
    }], [["Enter"], prototype.addNewEditorFromKeyboard, {
      checker: (arg, {
        target
      }) => !(target instanceof HTMLButtonElement) && arg.#X.contains(target) && !arg.isEnterHandled
    }], [["Space"], prototype.addNewEditorFromKeyboard, {
      checker: (arg, {
        target
      }) => !(target instanceof HTMLButtonElement) && arg.#X.contains(document.activeElement)
    }], [["Escape"], prototype.unselectAll], [["ArrowLeft"], prototype.translateSelectedEditors, {
      args: [-TRANSLATE_SMALL, 0],
      checker
    }], [["ctrl+ArrowLeft", "mac+shift+ArrowLeft"], prototype.translateSelectedEditors, {
      args: [-TRANSLATE_BIG, 0],
      checker
    }], [["ArrowRight"], prototype.translateSelectedEditors, {
      args: [TRANSLATE_SMALL, 0],
      checker
    }], [["ctrl+ArrowRight", "mac+shift+ArrowRight"], prototype.translateSelectedEditors, {
      args: [TRANSLATE_BIG, 0],
      checker
    }], [["ArrowUp"], prototype.translateSelectedEditors, {
      args: [0, -TRANSLATE_SMALL],
      checker
    }], [["ctrl+ArrowUp", "mac+shift+ArrowUp"], prototype.translateSelectedEditors, {
      args: [0, -TRANSLATE_BIG],
      checker
    }], [["ArrowDown"], prototype.translateSelectedEditors, {
      args: [0, TRANSLATE_SMALL],
      checker
    }], [["ctrl+ArrowDown", "mac+shift+ArrowDown"], prototype.translateSelectedEditors, {
      args: [0, TRANSLATE_BIG],
      checker
    }]]));
  }
  constructor(arg, arg2, arg3, arg4, arg5, arg6, _eventBus, arg7, arg8, arg9, arg10, arg11, arg12, arg13, arg14, arg15, arg16) {
    const signal = this._signal = this.#t.signal;
    this.#X = arg, this.#tt = arg2, this.#et = arg3, this.#o = arg4, this.#h = arg5, this.#G = arg6, this.#Y = arg7, this._eventBus = _eventBus;
    const value = {
      signal,
      ...const_ji
    };
    _eventBus.on("editingaction", this.onEditingAction.bind(this), value), _eventBus.on("pagechanging", this.onPageChanging.bind(this), value), _eventBus.on("scalechanging", this.onScaleChanging.bind(this), value), _eventBus.on("rotationchanging", this.onRotationChanging.bind(this), value), _eventBus.on("setpreference", this.onSetPreference.bind(this), value), _eventBus.on("switchannotationeditorparams", arg17 => this.updateParams(arg17.type, arg17.value), value), window.addEventListener("pointerdown", () => {
      this.#M = !0;
    }, {
      capture: !0,
      signal
    }), window.addEventListener("pointerup", () => {
      this.#M = !1;
    }, {
      capture: !0,
      signal
    }), window.addEventListener("beforeunload", this.endCurrentEditing.bind(this), {
      capture: !0,
      signal
    }), this.#lt(), this.#pt(), this.#it(), this.#l = arg7.annotationStorage, this.#S = arg7.filterFactory, this.#V = arg8, this.#O = arg9 || null, this.#b = arg10, this.#w = arg11, this.#A = arg12, this.#$ = arg13 || null, this.viewParameters = {
      realScale: PixelsPerInch.PDF_TO_CSS_UNITS,
      rotation: 0
    }, this.isShiftKeyDown = !1, this._editorUndoBar = arg14 || null, this._supportsPinchToZoom = arg15 !== !1, this._keepToolbarInPage = arg16 === !0, arg5?.setSidebarUiManager(this);
  }
  destroy() {
    this.#H?.resolve(), this.#H = null, this.#t?.abort(), this.#t = null, this._signal = null;
    for (const item of this.#r.values()) item.destroy();
    this.#r.clear(), this.#i.clear(), this.#y.clear(), this.#U?.clear(), this.#e = null, this.#T.clear(), this.#u.destroy(), this.#o?.destroy(), this.#h?.destroy(), this.#G?.destroy(), this.#C?.hide(), this.#C = null, this.#z?.destroy(), this.#z = null, this.#s = null, this.#_ && (clearTimeout(this.#_), this.#_ = null), this.#L && (clearTimeout(this.#L), this.#L = null), this._editorUndoBar?.destroy(), this.#Y = null;
  }
  combinedSignal(arg) {
    return AbortSignal.any([this._signal, arg.signal]);
  }
  get mlManager() {
    return this.#$;
  }
  get useNewAltTextFlow() {
    return this.#w;
  }
  get useNewAltTextWhenAddingImage() {
    return this.#A;
  }
  get hcmFilter() {
    return shadow(this, "hcmFilter", this.#V ? this.#S.addHCMFilter(this.#V.foreground, this.#V.background) : "none");
  }
  get direction() {
    return shadow(this, "direction", getComputedStyle(this.#X).direction);
  }
  get _highlightColors() {
    return shadow(this, "_highlightColors", this.#O ? new Map(this.#O.split(",").map(item => (item = item.split("=").map(item2 => item2.trim()), item[1] = item[1].toUpperCase(), item))) : null);
  }
  get highlightColors() {
    const {
      _highlightColors
    } = this;
    if (!_highlightColors) return shadow(this, "highlightColors", null);
    const map2 = new Map(),
      value = !!this.#V;
    for (const [_highlightColor, _highlightColor2] of _highlightColors) {
      const value2 = _highlightColor.endsWith("_HCM");
      if (value && value2) {
        map2.set(_highlightColor.replace("_HCM", ""), _highlightColor2);
        continue;
      }
      !value && !value2 && map2.set(_highlightColor, _highlightColor2);
    }
    return shadow(this, "highlightColors", map2);
  }
  get highlightColorNames() {
    return shadow(this, "highlightColorNames", this.highlightColors ? new Map(Array.from(this.highlightColors, arg => arg.reverse())) : null);
  }
  getNonHCMColor(arg) {
    if (!this._highlightColors) return arg;
    const value = this.highlightColorNames.get(arg);
    return this._highlightColors.get(value) || arg;
  }
  getNonHCMColorName(arg) {
    return this.highlightColorNames.get(arg) || arg;
  }
  setCurrentDrawingSession(arg) {
    arg ? (this.unselectAll(), this.disableUserSelect(!0)) : this.disableUserSelect(!1), this.#p = arg;
  }
  setMainHighlightColorPicker(arg) {
    this.#z = arg;
  }
  editAltText(arg, arg2 = !1) {
    this.#o?.editAltText(this, arg, arg2);
  }
  hasCommentManager() {
    return !!this.#h;
  }
  editComment(arg, arg2, arg3, arg4) {
    this.#h?.showDialog(this, arg, arg2, arg3, arg4);
  }
  selectComment(arg, arg2) {
    this.#r.get(arg)?.getEditorByUID(arg2)?.toggleComment(!0, !0);
  }
  updateComment(arg) {
    this.#h?.updateComment(arg.getData());
  }
  updatePopupColor(arg) {
    this.#h?.updatePopupColor(arg);
  }
  removeComment(arg) {
    this.#h?.removeComments([arg.uid]);
  }
  deleteComment(arg, comment) {
    const undo = () => {
        arg.comment = comment;
      },
      cmd = () => {
        this._editorUndoBar?.show(undo, "comment"), this.toggleComment(null), arg.comment = null;
      };
    this.addCommands({
      cmd,
      undo,
      mustExec: !0
    });
  }
  toggleComment(arg, arg2, arg3 = void 0) {
    this.#h?.toggleCommentPopup(arg, arg2, arg3);
  }
  makeCommentColor(arg, arg2) {
    return arg && this.#h?.makeCommentColor(arg, arg2) || null;
  }
  getCommentDialogElement() {
    return this.#h?.dialogElement || null;
  }
  async waitForEditorsRendered(arg) {
    if (this.#r.has(arg - 1)) return;
    const {
        resolve,
        promise
      } = Promise.withResolvers(),
      fn = arg2 => {
        arg2.pageNumber === arg && (this._eventBus.off("editorsrendered", fn), resolve());
      };
    this._eventBus.on("editorsrendered", fn, const_ji), await promise;
  }
  getSignature(editor) {
    this.#G?.getSignature({
      uiManager: this,
      editor
    });
  }
  get signatureManager() {
    return this.#G;
  }
  switchToMode(mode, arg) {
    this._eventBus.on("annotationeditormodechanged", arg, {
      once: !0,
      signal: this._signal,
      ...const_ji
    }), this._eventBus.dispatch("showannotationeditorui", {
      source: this,
      mode
    });
  }
  setPreference(name, value) {
    this._eventBus.dispatch("setpreference", {
      source: this,
      name,
      value
    });
  }
  onSetPreference({
    name,
    value
  }) {
    name === "enableNewAltTextWhenAddingImage" && (this.#A = value);
  }
  onPageChanging({
    pageNumber
  }) {
    this.#m = pageNumber - 1;
  }
  deletePage(arg) {
    for (const editor of this.getEditors(arg)) editor.remove();
    this.#r.delete(arg), this.#m === arg && (this.#m = 0);
  }
  focusMainContainer() {
    this.#X.focus();
  }
  findParent(arg, arg2) {
    for (const item of this.#r.values()) {
      const {
        x: value,
        y: value2,
        width,
        height
      } = item.div.getBoundingClientRect();
      if (arg >= value && arg <= value + width && arg2 >= value2 && arg2 <= value2 + height) return item;
    }
    return null;
  }
  disableUserSelect(arg = !1) {
    this.#tt.classList.toggle("noUserSelect", arg);
  }
  addShouldRescale(arg) {
    this.#y.add(arg);
  }
  removeShouldRescale(arg) {
    this.#y.delete(arg);
  }
  onScaleChanging({
    scale
  }) {
    this.commitOrRemove(), this.viewParameters.realScale = scale * PixelsPerInch.PDF_TO_CSS_UNITS;
    for (const item of this.#y) item.onScaleChanging();
    this.#p?.onScaleChanging();
  }
  onRotationChanging({
    pagesRotation
  }) {
    this.commitOrRemove(), this.viewParameters.rotation = pagesRotation;
  }
  #Z({
    anchorNode
  }) {
    return anchorNode.nodeType === Node.TEXT_NODE ? anchorNode.parentElement : anchorNode;
  }
  #st(arg) {
    const {
      currentLayer
    } = this;
    if (currentLayer.hasTextLayer(arg)) return currentLayer;
    for (const item of this.#r.values()) if (item.hasTextLayer(arg)) return item;
    return null;
  }
  highlightSelection(methodOfCreation = "", arg = !1) {
    const selection = document.getSelection();
    if (!selection || selection.isCollapsed) return;
    const {
        anchorNode,
        anchorOffset,
        focusNode,
        focusOffset
      } = selection,
      string = selection.toString(),
      element = this.#Z(selection).closest(".textLayer"),
      selectionBoxes = this.getSelectionBoxes(element);
    if (!selectionBoxes) return;
    selection.empty();
    const value = this.#st(element),
      value2 = this.#x === AnnotationEditorType.NONE,
      fn = () => {
        const value3 = value?.createAndAddNewEditor({
          x: 0,
          y: 0
        }, !1, {
          methodOfCreation,
          boxes: selectionBoxes,
          anchorNode,
          anchorOffset,
          focusNode,
          focusOffset,
          text: string
        });
        value2 && this.showAllEditors("highlight", !0, !0), arg && value3?.editComment();
      };
    if (value2) {
      this.switchToMode(AnnotationEditorType.HIGHLIGHT, fn);
      return;
    }
    fn();
  }
  commentSelection(arg = "") {
    this.highlightSelection(arg, !0);
  }
  endCurrentEditing() {
    this.commitOrRemove(), this.currentLayer?.endDrawingSession(!1);
  }
  #at() {
    const selection = document.getSelection();
    if (!selection || selection.isCollapsed) return;
    const element = this.#Z(selection).closest(".textLayer"),
      selectionBoxes = this.getSelectionBoxes(element);
    selectionBoxes && (this.#C ||= new Class_ac(this), this.#C.show(element, selectionBoxes, this.direction === "ltr"));
  }
  getAndRemoveDataFromAnnotationStorage(arg) {
    if (!this.#l) return null;
    const value = `${pdfjsInternalEditorText}${arg}`,
      rawValue = this.#l.getRawValue(value);
    return rawValue && this.#l.remove(value), rawValue;
  }
  addToAnnotationStorage(arg) {
    !arg.isEmpty() && this.#l && !this.#l.has(arg.id) && this.#l.setValue(arg.id, arg);
  }
  a11yAlert(arg, arg2 = null) {
    const value = this.#et;
    value && (value.setAttribute("data-l10n-id", arg), arg2 ? value.setAttribute("data-l10n-args", JSON.stringify(arg2)) : value.removeAttribute("data-l10n-args"));
  }
  #ot() {
    const selection = document.getSelection();
    if (!selection || selection.isCollapsed) {
      this.#j && (this.#C?.hide(), this.#j = null, this.#k({
        hasSelectedText: !1
      }));
      return;
    }
    const {
      anchorNode
    } = selection;
    if (anchorNode === this.#j) return;
    const element = this.#Z(selection).closest(".textLayer");
    if (!element) {
      this.#j && (this.#C?.hide(), this.#j = null, this.#k({
        hasSelectedText: !1
      }));
      return;
    }
    if (this.#C?.hide(), this.#j = anchorNode, this.#k({
      hasSelectedText: !0
    }), !(this.#x !== AnnotationEditorType.HIGHLIGHT && this.#x !== AnnotationEditorType.NONE) && (this.#x === AnnotationEditorType.HIGHLIGHT && this.showAllEditors("highlight", !0, !0), this.#P = this.isShiftKeyDown, !this.isShiftKeyDown)) {
      const value = this.#x === AnnotationEditorType.HIGHLIGHT ? this.#st(element) : null;
      if (value?.toggleDrawing(), this.#M) {
        const abortController = new AbortController(),
          signal = this.combinedSignal(abortController),
          fn = arg => {
            arg.type === "pointerup" && arg.button !== 0 || (abortController.abort(), value?.toggleDrawing(!0), arg.type === "pointerup" && this.#J("main_toolbar"));
          };
        window.addEventListener("pointerup", fn, {
          signal
        }), window.addEventListener("blur", fn, {
          signal
        });
      } else value?.toggleDrawing(!0), this.#J("main_toolbar");
    }
  }
  #J(arg = "") {
    this.#x === AnnotationEditorType.HIGHLIGHT ? this.highlightSelection(arg) : this.#b && this.#at();
  }
  #lt() {
    document.addEventListener("selectionchange", this.#ot.bind(this), {
      signal: this._signal
    });
  }
  #ct() {
    if (this.#E) return;
    this.#E = new AbortController();
    const signal = this.combinedSignal(this.#E);
    window.addEventListener("focus", this.focus.bind(this), {
      signal
    }), window.addEventListener("blur", this.blur.bind(this), {
      signal
    });
  }
  #ht() {
    this.#E?.abort(), this.#E = null;
  }
  blur() {
    if (this.isShiftKeyDown = !1, this.#P && (this.#P = !1, this.#J("main_toolbar")), !this.hasSelection) return;
    const {
      activeElement
    } = document;
    for (const item of this.#T) if (item.div.contains(activeElement)) {
      this.#B = [item, activeElement], item._focusEventsAllowed = !1;
      break;
    }
  }
  focus() {
    if (!this.#B) return;
    const [value, value2] = this.#B;
    this.#B = null, value2.addEventListener("focusin", () => {
      value._focusEventsAllowed = !0;
    }, {
      once: !0,
      signal: this._signal
    }), value2.focus();
  }
  #it() {
    if (this.#F) return;
    this.#F = new AbortController();
    const signal = this.combinedSignal(this.#F);
    window.addEventListener("keydown", this.keydown.bind(this), {
      signal
    }), window.addEventListener("keyup", this.keyup.bind(this), {
      signal
    });
  }
  #dt() {
    this.#F?.abort(), this.#F = null;
  }
  #ut() {
    if (this.#f) return;
    this.#f = new AbortController();
    const signal = this.combinedSignal(this.#f);
    document.addEventListener("copy", this.copy.bind(this), {
      signal
    }), document.addEventListener("cut", this.cut.bind(this), {
      signal
    }), document.addEventListener("paste", this.paste.bind(this), {
      signal
    });
  }
  #ft() {
    this.#f?.abort(), this.#f = null;
  }
  #pt() {
    const signal = this._signal;
    document.addEventListener("dragover", this.dragOver.bind(this), {
      signal
    }), document.addEventListener("drop", this.drop.bind(this), {
      signal
    });
  }
  addEditListeners() {
    this.#it(), this.setEditingState(!0);
  }
  removeEditListeners() {
    this.#dt(), this.setEditingState(!1);
  }
  dragOver(arg) {
    for (const {
      type
    } of arg.dataTransfer.items) for (const item of this.#v) if (item.isHandlingMimeForPasting(type)) {
      arg.dataTransfer.dropEffect = "copy", arg.preventDefault();
      return;
    }
  }
  drop(arg) {
    for (const item of arg.dataTransfer.items) for (const item2 of this.#v) if (item2.isHandlingMimeForPasting(item.type)) {
      item2.paste(item, this.currentLayer), arg.preventDefault();
      return;
    }
  }
  copy(arg) {
    if (arg.preventDefault(), this.#e?.commitOrRemove(), !this.hasSelection) return;
    const list = [];
    for (const item of this.#T) {
      const value = item.serialize(!0);
      value && list.push(value);
    }
    list.length !== 0 && arg.clipboardData.setData("application/pdfjs", JSON.stringify(list));
  }
  cut(arg) {
    this.copy(arg), this.delete();
  }
  async paste(arg) {
    arg.preventDefault();
    const {
      clipboardData
    } = arg;
    for (const item of clipboardData.items) for (const item2 of this.#v) if (item2.isHandlingMimeForPasting(item.type)) {
      item2.paste(item, this.currentLayer);
      return;
    }
    let data = clipboardData.getData("application/pdfjs");
    if (!data) return;
    try {
      data = JSON.parse(data);
    } catch (error) {
      fn_z(`paste: "${error.message}".`);
      return;
    }
    if (!Array.isArray(data)) return;
    this.unselectAll();
    const currentLayer = this.currentLayer;
    try {
      const list = [];
      for (const item of data) {
        const value = await currentLayer.deserialize(item);
        if (!value) return;
        list.push(value);
      }
      const cmd = () => {
          for (const item of list) this.#rt(item);
          this.#nt(list);
        },
        undo = () => {
          for (const item of list) item.remove();
        };
      this.addCommands({
        cmd,
        undo,
        mustExec: !0
      });
    } catch (error) {
      fn_z(`paste: "${error.message}".`);
    }
  }
  keydown(arg) {
    !this.isShiftKeyDown && arg.key === "Shift" && (this.isShiftKeyDown = !0), this.#x !== AnnotationEditorType.NONE && !this.isEditorHandlingKeyboard && AnnotationEditorUIManager._keyboardManager.exec(this, arg);
  }
  keyup(arg) {
    this.isShiftKeyDown && arg.key === "Shift" && (this.isShiftKeyDown = !1, this.#P && (this.#P = !1, this.#J("main_toolbar")));
  }
  onEditingAction({
    name
  }) {
    switch (name) {
      case "undo":
      case "redo":
      case "delete":
      case "selectAll":
        this[name]();
        break;
      case "highlightSelection":
        this.highlightSelection("context_menu");
        break;
      case "commentSelection":
        this.commentSelection("context_menu");
        break;
    }
  }
  updatePageIndex(arg, pageIndex) {
    for (const item of this.#a.get(arg) || []) item.pageIndex = pageIndex;
    const value = this.#n.get(arg);
    value && (value.pageIndex = pageIndex, this.#r.set(pageIndex, value), this.#I ? value.enable() : value.disable());
  }
  startUpdatePages() {
    this.#n = new Map(this.#r), this.#r.clear();
    const value = this.#a = new Map(),
      fn = arg => {
        value.getOrInsertComputed(arg.pageIndex, makeArr).push(arg);
      };
    for (const item of this.#i.values()) fn(item);
    for (const [item, item2] of this.#l) item.startsWith(pdfjsInternalEditorText) && !this.#i.has(item) && Number.isInteger(item2?.pageIndex) && fn(item2);
  }
  endUpdatePages() {
    this.#n = null, this.#a = null;
  }
  clonePage(arg, pageIndex) {
    for (const editor of this.getEditors(arg)) {
      const value = editor.serialize(editor.mode !== AnnotationEditorType.HIGHLIGHT);
      value && (value.pageIndex = pageIndex, value.id = this.getId(), value.isClone = !0, delete value.popupRef, this.#l.setValue(value.id, value));
    }
  }
  findClonesForPage(arg) {
    const list = [],
      {
        pageIndex
      } = arg;
    for (const [item, item2] of this.#l) item2.pageIndex === pageIndex && item2.isClone && (this.#l.remove(item), list.push(arg.deserialize(item2).then(result => {
      result && (result.isClone = !0, arg.addOrRebuild(result));
    })));
    return Promise.all(list);
  }
  #k(arg) {
    Object.entries(arg).some(([arg2, arg3]) => this.#K[arg2] !== arg3) && (this._eventBus.dispatch("editingstateschanged", {
      source: this,
      details: Object.assign(this.#K, arg)
    }), this.#x === AnnotationEditorType.HIGHLIGHT && arg.hasSelectedEditor === !1 && this.#W([[AnnotationEditorParamsType.HIGHLIGHT_FREE, !0]]));
  }
  #W(details) {
    this._eventBus.dispatch("annotationeditorparamschanged", {
      source: this,
      details
    });
  }
  setEditingState(arg) {
    arg ? (this.#ct(), this.#ut(), this.#k({
      isEditing: this.#x !== AnnotationEditorType.NONE,
      isEmpty: this.#Q(),
      hasSomethingToUndo: this.#u.hasSomethingToUndo(),
      hasSomethingToRedo: this.#u.hasSomethingToRedo(),
      hasSelectedEditor: !1
    })) : (this.#ht(), this.#ft(), this.#k({
      isEditing: !1
    }), this.disableUserSelect(!1));
  }
  registerEditorTypes(arg) {
    if (!this.#v) {
      this.#v = arg;
      for (const item of this.#v) this.#W(item.defaultPropertiesToUpdate);
    }
  }
  getId() {
    return this.#R.id;
  }
  get currentLayer() {
    return this.#r.get(this.#m);
  }
  getLayer(arg) {
    return this.#r.get(arg);
  }
  get currentPageIndex() {
    return this.#m;
  }
  addLayer(arg) {
    this.#r.set(arg.pageIndex, arg), this.#I ? arg.enable() : arg.disable();
  }
  removeLayer(arg) {
    this.#r.delete(arg.pageIndex);
  }
  async updateMode(arg, arg2 = null, arg3 = !1, arg4 = !1, arg5 = !1, arg6 = !1) {
    if (this.#x !== arg && !(this.#H && (await this.#H.promise, !this.#H))) {
      if (this.#H = Promise.withResolvers(), this.#p?.commitOrRemove(), this.#x === AnnotationEditorType.POPUP && this.#h?.hideSidebar(), this.#h?.destroyPopup(), this.#x = arg, arg === AnnotationEditorType.NONE) {
        this.setEditingState(!1), this.#mt();
        for (const item of this.#i.values()) item.hideStandaloneCommentButton();
        this._editorUndoBar?.hide(), this.toggleComment(null), this.#H.resolve();
        return;
      }
      for (const item of this.#i.values()) item.addStandaloneCommentButton();
      arg === AnnotationEditorType.SIGNATURE && (await this.#G?.loadSignatures()), arg3 && Class_at.clearPointerType(), this.setEditingState(!0), await this.#gt(), this.unselectAll();
      for (const item of this.#r.values()) item.updateMode(arg);
      if (arg === AnnotationEditorType.POPUP) {
        this.#s ||= await this.#Y.getAnnotationsByType(new Set(this.#v.map(item => item._editorType)));
        const set2 = new Set(),
          list = [];
        for (const item of this.#i.values()) {
          const {
            annotationElementId,
            hasComment,
            deleted
          } = item;
          annotationElementId && set2.add(annotationElementId), hasComment && !deleted && list.push(item.getData());
        }
        for (const item of this.#s) {
          const {
            id,
            popupRef,
            contentsObj
          } = item;
          popupRef && contentsObj?.str && !set2.has(id) && !this.#d.has(id) && list.push(item);
        }
        this.#h?.showSidebar(list);
      }
      if (!arg2) {
        arg4 && this.addNewEditorFromKeyboard(), this.#H.resolve();
        return;
      }
      for (const item of this.#i.values()) item.uid === arg2 ? (this.setSelected(item), arg6 ? item.editComment() : arg5 ? item.enterInEditMode() : item.focus()) : item.unselect();
      this.#H.resolve();
    }
  }
  addNewEditorFromKeyboard() {
    this.currentLayer.canCreateNewEmptyEditor() && this.currentLayer.addNewEditor();
  }
  updateToolbar(arg) {
    arg.mode !== this.#x && this._eventBus.dispatch("switchannotationeditormode", {
      source: this,
      ...arg
    });
  }
  updateParams(arg, arg2) {
    if (this.#v) {
      switch (arg) {
        case AnnotationEditorParamsType.CREATE:
          this.currentLayer.addNewEditor(arg2);
          return;
        case AnnotationEditorParamsType.HIGHLIGHT_SHOW_ALL:
          this._eventBus.dispatch("reporttelemetry", {
            source: this,
            details: {
              type: "editing",
              data: {
                type: "highlight",
                action: "toggle_visibility"
              }
            }
          }), (this.#q ||= new Map()).set(arg, arg2), this.showAllEditors("highlight", arg2);
          break;
      }
      if (this.hasSelection) for (const item of this.#T) item.updateParams(arg, arg2);else for (const item of this.#v) item.updateDefaultParams(arg, arg2);
    }
  }
  showAllEditors(arg, arg2, arg3 = !1) {
    for (const item of this.#i.values()) item.editorType === arg && item.show(arg2);
    (this.#q?.get(AnnotationEditorParamsType.HIGHLIGHT_SHOW_ALL) ?? !0) !== arg2 && this.#W([[AnnotationEditorParamsType.HIGHLIGHT_SHOW_ALL, arg2]]);
  }
  enableWaiting(arg = !1) {
    if (this.#D !== arg) {
      this.#D = arg;
      for (const item of this.#r.values()) arg ? item.disableClick() : item.enableClick(), item.div.classList.toggle("waiting", arg);
    }
  }
  async #gt() {
    if (!this.#I) {
      this.#I = !0;
      const list = [];
      for (const item of this.#r.values()) list.push(item.enable());
      await Promise.all(list);
      for (const item of this.#i.values()) item.enable();
    }
  }
  #mt() {
    if (this.unselectAll(), this.#I) {
      this.#I = !1;
      for (const item of this.#r.values()) item.disable();
      for (const item of this.#i.values()) item.disable();
    }
  }
  *getEditors(arg) {
    for (const item of this.#i.values()) item.pageIndex === arg && (yield item);
  }
  getEditor(arg) {
    return this.#i.get(arg);
  }
  addEditor(arg) {
    this.#i.set(arg.id, arg);
  }
  removeEditor(arg) {
    arg.div.contains(document.activeElement) && (this.#_ && clearTimeout(this.#_), this.#_ = setTimeout(() => {
      this.focusMainContainer(), this.#_ = null;
    }, 0)), this.#i.delete(arg.id), arg.annotationElementId && this.#U?.delete(arg.annotationElementId), this.unselect(arg), (!arg.annotationElementId || !this.#d.has(arg.annotationElementId)) && this.#l?.remove(arg.id);
  }
  addDeletedAnnotationElement(arg) {
    this.#d.add(arg.annotationElementId), this.addChangedExistingAnnotation(arg), arg.deleted = !0;
  }
  isDeletedAnnotationElement(arg) {
    return this.#d.has(arg);
  }
  removeDeletedAnnotationElement(arg) {
    this.#d.delete(arg.annotationElementId), this.removeChangedExistingAnnotation(arg), arg.deleted = !1;
  }
  #rt(arg) {
    const value = this.#r.get(arg.pageIndex);
    value ? value.addOrRebuild(arg) : (this.addEditor(arg), this.addToAnnotationStorage(arg));
  }
  setActiveEditor(arg) {
    this.#e !== arg && (this.#e = arg, arg && this.#W(arg.propertiesToUpdate));
  }
  get #vt() {
    let value = null;
    for (value of this.#T);
    return value;
  }
  updateUI(arg) {
    this.#vt === arg && this.#W(arg.propertiesToUpdate);
  }
  updateUIForDefaultProperties(arg) {
    this.#W(arg.defaultPropertiesToUpdate);
  }
  toggleSelected(arg) {
    if (this.#T.has(arg)) {
      this.#T.delete(arg), arg.unselect(), this.#k({
        hasSelectedEditor: this.hasSelection
      });
      return;
    }
    this.#T.add(arg), arg.select(), this.#W(arg.propertiesToUpdate), this.#k({
      hasSelectedEditor: !0
    });
  }
  setSelected(arg) {
    this.updateToolbar({
      mode: arg.mode,
      editId: arg.uid
    }), this.#p?.commitOrRemove();
    for (const item of this.#T) item !== arg && item.unselect();
    this.#h?.destroyPopup(), this.#T.clear(), this.#T.add(arg), arg.select(), this.#W(arg.propertiesToUpdate), this.#k({
      hasSelectedEditor: !0
    });
  }
  get firstSelectedEditor() {
    return this.#T.values().next().value;
  }
  unselect(arg) {
    arg.unselect(), this.#T.delete(arg), this.#k({
      hasSelectedEditor: this.hasSelection
    });
  }
  get hasSelection() {
    return this.#T.size !== 0;
  }
  get isEnterHandled() {
    return this.#T.size === 1 && this.firstSelectedEditor.isEnterHandled;
  }
  undo() {
    this.#u.undo(), this.#k({
      hasSomethingToUndo: this.#u.hasSomethingToUndo(),
      hasSomethingToRedo: this.#u.hasSomethingToRedo(),
      isEmpty: this.#Q()
    }), this._editorUndoBar?.hide();
  }
  redo() {
    this.#u.redo(), this.#k({
      hasSomethingToUndo: this.#u.hasSomethingToUndo(),
      hasSomethingToRedo: this.#u.hasSomethingToRedo(),
      isEmpty: this.#Q()
    });
  }
  addCommands(arg) {
    this.#u.add(arg), this.#k({
      hasSomethingToUndo: !0,
      hasSomethingToRedo: !1,
      isEmpty: this.#Q()
    });
  }
  cleanUndoStack(arg) {
    this.#u.cleanType(arg);
  }
  #Q() {
    if (this.#i.size === 0) return !0;
    if (this.#i.size === 1) for (const item of this.#i.values()) return item.isEmpty();
    return !1;
  }
  delete() {
    this.commitOrRemove();
    const value = this.currentLayer?.endDrawingSession(!0);
    if (!this.hasSelection && !value) return;
    const value2 = value ? [value] : [...this.#T],
      cmd = () => {
        this._editorUndoBar?.show(undo, value2.length === 1 ? value2[0].editorType : value2.length);
        for (const item of value2) item.remove();
      },
      undo = () => {
        for (const item of value2) this.#rt(item);
      };
    this.addCommands({
      cmd,
      undo,
      mustExec: !0
    });
  }
  commitOrRemove() {
    this.#e?.commitOrRemove();
  }
  hasSomethingToControl() {
    return this.#e || this.hasSelection;
  }
  #nt(arg) {
    for (const item of this.#T) item.unselect();
    this.#T.clear();
    for (const item of arg) item.isEmpty() || (this.#T.add(item), item.select());
    this.#k({
      hasSelectedEditor: this.hasSelection
    });
  }
  selectAll() {
    for (const item of this.#T) item.commit();
    this.#nt(this.#i.values());
  }
  unselectAll() {
    if (!(this.#e && (this.#e.commitOrRemove(), this.#x !== AnnotationEditorType.NONE)) && !this.#p?.commitOrRemove() && (this.#h?.destroyPopup(), !!this.hasSelection)) {
      for (const item of this.#T) item.unselect();
      this.#T.clear(), this.#k({
        hasSelectedEditor: !1
      });
    }
  }
  translateSelectedEditors(arg, arg2, arg3 = !1) {
    if (arg3 || this.commitOrRemove(), !this.hasSelection) return;
    this.#N[0] += arg, this.#N[1] += arg2;
    const [value, value2] = this.#N,
      list = [...this.#T],
      count = 1e3;
    this.#L && clearTimeout(this.#L), this.#L = setTimeout(() => {
      this.#L = null, this.#N[0] = this.#N[1] = 0, this.addCommands({
        cmd: () => {
          for (const item of list) this.#i.has(item.id) && (item.translateInPage(value, value2), item.translationDone());
        },
        undo: () => {
          for (const item of list) this.#i.has(item.id) && (item.translateInPage(-value, -value2), item.translationDone());
        },
        mustExec: !1
      });
    }, count);
    for (const item of list) item.translateInPage(arg, arg2), item.translationDone();
  }
  setUpDragSession() {
    if (this.hasSelection) {
      this.disableUserSelect(!0), this.#g = new Map();
      for (const item of this.#T) this.#g.set(item, {
        savedX: item.x,
        savedY: item.y,
        savedPageIndex: item.pageIndex,
        newX: 0,
        newY: 0,
        newPageIndex: -1
      });
    }
  }
  endDragSession() {
    if (!this.#g) return !1;
    this.disableUserSelect(!1);
    const value = this.#g;
    this.#g = null;
    let value2 = !1;
    for (const [{
      x: newX,
      y: newY,
      pageIndex
    }, item] of value) item.newX = newX, item.newY = newY, item.newPageIndex = pageIndex, value2 ||= newX !== item.savedX || newY !== item.savedY || pageIndex !== item.savedPageIndex;
    if (!value2) return !1;
    const fn = (arg, arg2, arg3, pageIndex) => {
      if (this.#i.has(arg.id)) {
        const value3 = this.#r.get(pageIndex);
        value3 ? arg._setParentAndPosition(value3, arg2, arg3) : (arg.pageIndex = pageIndex, arg.x = arg2, arg.y = arg3);
      }
    };
    return this.addCommands({
      cmd: () => {
        for (const [item, {
          newX,
          newY,
          newPageIndex
        }] of value) fn(item, newX, newY, newPageIndex);
      },
      undo: () => {
        for (const [item, {
          savedX,
          savedY,
          savedPageIndex
        }] of value) fn(item, savedX, savedY, savedPageIndex);
      },
      mustExec: !0
    }), !0;
  }
  dragSelectedEditors(arg, arg2) {
    if (this.#g) for (const item of this.#g.keys()) item.drag(arg, arg2);
  }
  rebuild(arg) {
    if (arg.parent === null) {
      const layer = this.getLayer(arg.pageIndex);
      layer ? (layer.changeParent(arg), layer.addOrRebuild(arg)) : (this.addEditor(arg), this.addToAnnotationStorage(arg), arg.rebuild());
    } else arg.parent.addOrRebuild(arg);
  }
  get isEditorHandlingKeyboard() {
    return this.getActive()?.shouldGetKeyboardEvents() || this.#T.size === 1 && this.firstSelectedEditor.shouldGetKeyboardEvents();
  }
  isActive(arg) {
    return this.#e === arg;
  }
  getActive() {
    return this.#e;
  }
  getMode() {
    return this.#x;
  }
  isEditingMode() {
    return this.#x !== AnnotationEditorType.NONE;
  }
  get imageManager() {
    return shadow(this, "imageManager", new Class_Ir());
  }
  getSelectionBoxes(arg) {
    if (!arg) return null;
    const selection = document.getSelection();
    for (let count = 0, rangeCount = selection.rangeCount; count < rangeCount; count++) if (!arg.contains(selection.getRangeAt(count).commonAncestorContainer)) return null;
    const {
      x: value,
      y: value2,
      width,
      height
    } = arg.getBoundingClientRect();
    let value3;
    switch (arg.getAttribute("data-main-rotation")) {
      case "90":
        value3 = (arg2, arg3, arg4, arg5) => ({
          x: (arg3 - value2) / height,
          y: 1 - (arg2 + arg4 - value) / width,
          width: arg5 / height,
          height: arg4 / width
        });
        break;
      case "180":
        value3 = (arg2, arg3, arg4, arg5) => ({
          x: 1 - (arg2 + arg4 - value) / width,
          y: 1 - (arg3 + arg5 - value2) / height,
          width: arg4 / width,
          height: arg5 / height
        });
        break;
      case "270":
        value3 = (arg2, arg3, arg4, arg5) => ({
          x: 1 - (arg3 + arg5 - value2) / height,
          y: (arg2 - value) / width,
          width: arg5 / height,
          height: arg4 / width
        });
        break;
      default:
        value3 = (arg2, arg3, arg4, arg5) => ({
          x: (arg2 - value) / width,
          y: (arg3 - value2) / height,
          width: arg4 / width,
          height: arg5 / height
        });
        break;
    }
    const list = [];
    for (let count = 0, rangeCount = selection.rangeCount; count < rangeCount; count++) {
      const rangeAt = selection.getRangeAt(count);
      if (!rangeAt.collapsed) for (const {
        x: clientRect,
        y: clientRect2,
        width: width2,
        height: height2
      } of rangeAt.getClientRects()) width2 === 0 || height2 === 0 || list.push(value3(clientRect, clientRect2, width2, height2));
    }
    return list.length === 0 ? null : list;
  }
  addChangedExistingAnnotation({
    annotationElementId,
    id
  }) {
    (this.#c ||= new Map()).set(annotationElementId, id);
  }
  removeChangedExistingAnnotation({
    annotationElementId
  }) {
    this.#c?.delete(annotationElementId);
  }
  renderAnnotationElement(arg) {
    const value = this.#c?.get(arg.data.id);
    if (!value) return;
    const rawValue = this.#l.getRawValue(value);
    rawValue && (this.#x === AnnotationEditorType.NONE && !rawValue.hasBeenModified || rawValue.renderAnnotationElement(arg));
  }
  setMissingCanvas(arg, arg2, arg3) {
    const value = this.#U?.get(arg);
    value && (value.setCanvas(arg2, arg3), this.#U.delete(arg));
  }
  addMissingCanvas(arg, arg2) {
    (this.#U ||= new Map()).set(arg, arg2);
  }
}

class const_statusLabelClicked {
  #t = null;
  #e = !1;
  #s = null;
  #i = null;
  #r = null;
  #n = null;
  #a = !1;
  #o = null;
  #l = null;
  #c = null;
  #u = null;
  #h = !1;
  static #f = null;
  static _l10n = null;
  constructor(arg) {
    this.#l = arg, this.#h = arg._uiManager.useNewAltTextFlow, const_statusLabelClicked.#f ||= Object.freeze({
      added: "pdfjs-editor-new-alt-text-added-button",
      "added-label": "pdfjs-editor-new-alt-text-added-button-label",
      missing: "pdfjs-editor-new-alt-text-missing-button",
      "missing-label": "pdfjs-editor-new-alt-text-missing-button-label",
      review: "pdfjs-editor-new-alt-text-to-review-button",
      "review-label": "pdfjs-editor-new-alt-text-to-review-button-label"
    });
  }
  static initialize(_l10n) {
    const_statusLabelClicked._l10n ??= _l10n;
  }
  async render() {
    const value = this.#s = document.createElement("button");
    value.className = "altText", value.tabIndex = "0";
    const value2 = this.#i = document.createElement("span");
    value.append(value2), this.#h ? (value.classList.add("new"), value.setAttribute("data-l10n-id", const_statusLabelClicked.#f.missing), value2.setAttribute("data-l10n-id", const_statusLabelClicked.#f["missing-label"])) : (value.setAttribute("data-l10n-id", "pdfjs-editor-alt-text-button"), value2.setAttribute("data-l10n-id", "pdfjs-editor-alt-text-button-label"));
    const signal = this.#l._uiManager._signal;
    value.addEventListener("contextmenu", noContextMenu, {
      signal
    }), value.addEventListener("pointerdown", event => event.stopPropagation(), {
      signal
    });
    const fn = arg => {
      arg.preventDefault(), this.#l._uiManager.editAltText(this.#l), this.#h && this.#l._reportTelemetry({
        action: "pdfjs.image.alt_text.image_status_label_clicked",
        data: {
          label: this.#p
        }
      });
    };
    return value.addEventListener("click", fn, {
      capture: !0,
      signal
    }), value.addEventListener("keydown", event => {
      event.target === value && event.key === "Enter" && (this.#a = !0, fn(event));
    }, {
      signal
    }), await this.#m(), value;
  }
  get #p() {
    return this.#t && "added" || this.#t === null && this.guessedText && "review" || "missing";
  }
  finish() {
    this.#s && (this.#s.focus({
      focusVisible: this.#a
    }), this.#a = !1);
  }
  isEmpty() {
    return this.#h ? this.#t === null : !this.#t && !this.#e;
  }
  hasData() {
    return this.#h ? this.#t !== null || !!this.#c : this.isEmpty();
  }
  get guessedText() {
    return this.#c;
  }
  async setGuessedText(generatedAltText) {
    this.#t === null && (this.#c = generatedAltText, this.#u = await const_statusLabelClicked._l10n.get("pdfjs-editor-new-alt-text-generated-alt-text-with-disclaimer", {
      generatedAltText
    }), this.#m());
  }
  toggleAltTextBadge(arg = !1) {
    if (!this.#h || this.#t) {
      this.#o?.remove(), this.#o = null;
      return;
    }
    if (!this.#o) {
      const value = this.#o = document.createElement("div");
      value.className = "noAltTextBadge", this.#l.div.append(value);
    }
    this.#o.classList.toggle("hidden", !arg);
  }
  serialize(arg) {
    let altText = this.#t;
    return !arg && this.#c === altText && (altText = this.#u), {
      altText,
      decorative: this.#e,
      guessedText: this.#c,
      textWithDisclaimer: this.#u
    };
  }
  get data() {
    return {
      altText: this.#t,
      decorative: this.#e
    };
  }
  set data({
    altText,
    decorative,
    guessedText,
    textWithDisclaimer,
    cancel = !1
  }) {
    guessedText && (this.#c = guessedText, this.#u = textWithDisclaimer), !(this.#t === altText && this.#e === decorative) && (cancel || (this.#t = altText, this.#e = decorative), this.#m());
  }
  toggle(arg = !1) {
    this.#s && (!arg && this.#n && (clearTimeout(this.#n), this.#n = null), this.#s.disabled = !arg);
  }
  shown() {
    this.#l._reportTelemetry({
      action: "pdfjs.image.alt_text.image_status_label_displayed",
      data: {
        label: this.#p
      }
    });
  }
  destroy() {
    this.#s?.remove(), this.#s = null, this.#i = null, this.#r = null, this.#o?.remove(), this.#o = null;
  }
  async #m() {
    const value = this.#s;
    if (!value) return;
    if (this.#h) {
      if (value.classList.toggle("done", !!this.#t), value.setAttribute("data-l10n-id", const_statusLabelClicked.#f[this.#p]), this.#i?.setAttribute("data-l10n-id", const_statusLabelClicked.#f[`${this.#p}-label`]), !this.#t) {
        this.#r?.remove();
        return;
      }
    } else {
      if (!this.#t && !this.#e) {
        value.classList.remove("done"), this.#r?.remove();
        return;
      }
      value.classList.add("done"), value.setAttribute("data-l10n-id", "pdfjs-editor-alt-text-edit-button");
    }
    let element = this.#r;
    if (!element) {
      this.#r = element = document.createElement("span"), element.className = "tooltip", element.setAttribute("role", "tooltip"), element.id = `alt-text-tooltip-${this.#l.id}`;
      const count = 100,
        signal = this.#l._uiManager._signal;
      signal.addEventListener("abort", () => {
        clearTimeout(this.#n), this.#n = null;
      }, {
        once: !0
      }), value.addEventListener("mouseenter", () => {
        this.#n = setTimeout(() => {
          this.#n = null, this.#r.classList.add("show"), this.#l._reportTelemetry({
            action: "alt_text_tooltip"
          });
        }, count);
      }, {
        signal
      }), value.addEventListener("mouseleave", () => {
        this.#n && (clearTimeout(this.#n), this.#n = null), this.#r?.classList.remove("show");
      }, {
        signal
      });
    }
    this.#e ? element.setAttribute("data-l10n-id", "pdfjs-editor-alt-text-decorative-tooltip") : (element.removeAttribute("data-l10n-id"), element.textContent = this.#t), element.parentNode || value.append(element), this.#l.getElementForAltText()?.setAttribute("aria-describedby", element.id);
  }
}

class Class_Ls {
  #t = null;
  #e = null;
  #s = !1;
  #i = null;
  #r = null;
  #n = null;
  #a = null;
  #o = null;
  #l = !1;
  #c = null;
  constructor(arg) {
    this.#i = arg;
  }
  renderForToolbar() {
    const value = this.#e = document.createElement("button");
    return value.className = "comment", this.#u(value, !1);
  }
  renderForStandalone() {
    const value = this.#t = document.createElement("button");
    value.className = "annotationCommentButton";
    const commentButtonPosition = this.#i.commentButtonPosition;
    if (commentButtonPosition) {
      const {
        style
      } = value;
      style.insetInlineEnd = `calc(${100 * (this.#i._uiManager.direction === "ltr" ? 1 - commentButtonPosition[0] : commentButtonPosition[0])}% - var(--comment-button-dim))`, style.top = `calc(${100 * commentButtonPosition[1]}% - var(--comment-button-dim))`;
      const commentButtonColor = this.#i.commentButtonColor;
      commentButtonColor && (style.backgroundColor = commentButtonColor);
    }
    return this.#u(value, !0);
  }
  focusButton() {
    setTimeout(() => {
      (this.#t ?? this.#e)?.focus();
    }, 0);
  }
  onUpdatedColor() {
    if (!this.#t) return;
    const commentButtonColor = this.#i.commentButtonColor;
    commentButtonColor && (this.#t.style.backgroundColor = commentButtonColor), this.#i._uiManager.updatePopupColor(this.#i);
  }
  get commentButtonWidth() {
    return (this.#t?.getBoundingClientRect().width ?? 0) / this.#i.parent.boundingClientRect.width;
  }
  get commentPopupPositionInLayer() {
    if (this.#c) return this.#c;
    if (!this.#t) return null;
    const {
        x: value,
        y: value2,
        height
      } = this.#t.getBoundingClientRect(),
      {
        x: value3,
        y: value4,
        width,
        height: height2
      } = this.#i.parent.boundingClientRect;
    return [(value - value3) / width, (value2 + height - value4) / height2];
  }
  set commentPopupPositionInLayer(arg) {
    this.#c = arg;
  }
  hasDefaultPopupPosition() {
    return this.#c === null;
  }
  removeStandaloneCommentButton() {
    this.#t?.remove(), this.#t = null;
  }
  removeToolbarCommentButton() {
    this.#e?.remove(), this.#e = null;
  }
  setCommentButtonStates({
    selected,
    hasPopup
  }) {
    this.#t && (this.#t.classList.toggle("selected", selected), this.#t.ariaExpanded = hasPopup);
  }
  #u(arg, arg2) {
    if (!this.#i._uiManager.hasCommentManager()) return null;
    arg.tabIndex = "0", arg.ariaHasPopup = "dialog", arg2 ? (arg.ariaControls = "commentPopup", arg.setAttribute("data-l10n-id", "pdfjs-show-comment-button")) : (arg.ariaControlsElements = [this.#i._uiManager.getCommentDialogElement()], arg.setAttribute("data-l10n-id", "pdfjs-editor-add-comment-button"));
    const signal = this.#i._uiManager._signal;
    if (!(signal instanceof AbortSignal) || signal.aborted) return arg;
    arg.addEventListener("contextmenu", noContextMenu, {
      signal
    }), arg2 && (arg.addEventListener("focusin", event => {
      this.#i._focusEventsAllowed = !1, stopEvent(event);
    }, {
      capture: !0,
      signal
    }), arg.addEventListener("focusout", event => {
      this.#i._focusEventsAllowed = !0, stopEvent(event);
    }, {
      capture: !0,
      signal
    })), arg.addEventListener("pointerdown", event => event.stopPropagation(), {
      signal
    });
    const fn = arg3 => {
      arg3.preventDefault(), arg === this.#e ? this.edit() : this.#i.toggleComment(!0);
    };
    return arg.addEventListener("click", fn, {
      capture: !0,
      signal
    }), arg.addEventListener("keydown", event => {
      event.target === arg && event.key === "Enter" && (this.#s = !0, fn(event));
    }, {
      signal
    }), arg.addEventListener("pointerenter", () => {
      this.#i.toggleComment(!1, !0);
    }, {
      signal
    }), arg.addEventListener("pointerleave", () => {
      this.#i.toggleComment(!1, !1);
    }, {
      signal
    }), arg;
  }
  edit(arg) {
    const commentPopupPositionInLayer = this.commentPopupPositionInLayer;
    let value, value2;
    if (commentPopupPositionInLayer) [value, value2] = commentPopupPositionInLayer;else {
      [value, value2] = this.#i.commentButtonPosition;
      const {
        width: width2,
        height: height2,
        x: value5,
        y: value6
      } = this.#i;
      value = value5 + value * width2, value2 = value6 + value2 * height2;
    }
    const boundingClientRect = this.#i.parent.boundingClientRect,
      {
        x: value3,
        y: value4,
        width,
        height
      } = boundingClientRect;
    this.#i._uiManager.editComment(this.#i, value3 + value * width, value4 + value2 * height, {
      ...arg,
      parentDimensions: boundingClientRect
    });
  }
  finish() {
    this.#e && (this.#e.focus({
      focusVisible: this.#s
    }), this.#s = !1);
  }
  isDeleted() {
    return this.#l || this.#a === "";
  }
  isEmpty() {
    return this.#a === null;
  }
  hasBeenEdited() {
    return this.isDeleted() || this.#a !== this.#r;
  }
  serialize() {
    return this.data;
  }
  get data() {
    return {
      text: this.#a,
      richText: this.#n,
      date: this.#o,
      deleted: this.isDeleted()
    };
  }
  set data(arg) {
    if (arg !== this.#a && (this.#n = null), arg === null) {
      this.#a = "", this.#l = !0;
      return;
    }
    this.#a = arg, this.#o = new Date(), this.#l = !1;
  }
  restoreData({
    text,
    richText,
    date
  }) {
    this.#a = text, this.#n = richText, this.#o = date, this.#l = !1;
  }
  setInitialText(data, arg = null) {
    this.#r = data, this.data = data, this.#o = null, this.#n = arg;
  }
  shown() {}
  destroy() {
    this.#e?.remove(), this.#e = null, this.#t?.remove(), this.#t = null, this.#a = "", this.#n = null, this.#o = null, this.#i = null, this.#s = !1, this.#l = !1;
  }
}

function fn_on(arg) {
  arg.preventDefault();
}

const const_ln2 = 1e-4;

function fn_Hi(arg) {
  return arg.cancelable ? (stopEvent(arg), !0) : (arg.stopPropagation(), !1);
}

export class TouchManager {
  #t;
  #e = !1;
  #s = null;
  #i;
  #r;
  #n;
  #a;
  #o;
  #l = !1;
  #c = null;
  #u;
  #h = new Set();
  #f = null;
  #p;
  #m = null;
  #d = 0;
  constructor({
    container,
    isPinchingDisabled = null,
    isPinchingStopped = null,
    onPinchStart = null,
    onPinching = null,
    onPinchEnd = null,
    onPanning = null,
    signal
  }) {
    this.#t = container, this.#s = isPinchingStopped, this.#i = isPinchingDisabled, this.#r = onPinchStart, this.#n = onPinching, this.#a = onPinchEnd, this.#o = onPanning, this.#p = new AbortController(), this.#u = AbortSignal.any([signal, this.#p.signal]), container.addEventListener("touchstart", this.#g.bind(this), {
      passive: !1,
      signal: this.#u
    });
  }
  get MIN_TOUCH_DISTANCE_TO_PINCH() {
    return 35 / OutputScale.pixelRatio;
  }
  get MIN_TOUCH_DISTANCE_TO_SCALE() {
    return 4 / OutputScale.pixelRatio;
  }
  #g(arg) {
    if (this.#i?.()) return;
    this.#y(arg);
    const value = this.#h;
    for (const {
      identifier
    } of arg.changedTouches) value.add(identifier);
    if (value.size === 1) {
      this.#v();
      return;
    }
    if (!this.#m) {
      this.#m = new AbortController();
      const signal = AbortSignal.any([this.#u, this.#m.signal]),
        value2 = this.#t,
        value3 = {
          signal,
          capture: !1,
          passive: !1
        };
      value2.addEventListener("touchmove", this.#A.bind(this), value3);
      const value4 = this.#S.bind(this);
      value2.addEventListener("touchend", value4, value3), value2.addEventListener("touchcancel", value4, value3), value3.capture = !0, value2.addEventListener("pointerdown", stopEvent, value3), value2.addEventListener("pointermove", stopEvent, value3), value2.addEventListener("pointercancel", fn_on, value3), value2.addEventListener("pointerup", fn_on, value3), this.#r?.();
    }
    this.#l = fn_Hi(arg), this.#w(arg);
  }
  #v() {
    if (this.#c) return;
    const value = this.#c = new AbortController(),
      signal = AbortSignal.any([this.#u, value.signal]),
      value2 = this.#t,
      value3 = {
        capture: !0,
        signal,
        passive: !1
      },
      fn = arg => {
        arg.pointerType === "touch" && (this.#c?.abort(), this.#c = null);
      };
    value2.addEventListener("pointerdown", event => {
      event.pointerType === "touch" && (stopEvent(event), fn(event));
    }, value3), value2.addEventListener("pointerup", fn, value3), value2.addEventListener("pointercancel", fn, value3);
  }
  #y(arg) {
    const value = this.#h;
    if (value.size === 0) return;
    const value2 = this.#h = new Set();
    for (const {
      identifier
    } of arg.touches) value.has(identifier) && value2.add(identifier);
  }
  #b(arg) {
    const value = this.#h,
      list = [];
    for (const touch of arg.touches) value.has(touch.identifier) && list.push(touch);
    return list;
  }
  #w(arg) {
    const value = this.#b(arg);
    if (value.length !== 2 || this.#s?.()) {
      this.#f = null;
      return;
    }
    const [value2, value3] = value;
    this.#f = {
      touch0X: value2.screenX,
      touch0Y: value2.screenY,
      touch1X: value3.screenX,
      touch1Y: value3.screenY,
      panX: (value2.clientX + value3.clientX) / 2,
      panY: (value2.clientY + value3.clientY) / 2,
      screenPanX: (value2.screenX + value3.screenX) / 2,
      screenPanY: (value2.screenY + value3.screenY) / 2
    };
  }
  #A(arg) {
    if (!this.#f) return;
    const value = this.#b(arg);
    if (value.length !== 2) return;
    const value2 = this.#l;
    if (this.#l = fn_Hi(arg), !this.#l) return;
    if (!value2) {
      this.#w(arg);
      return;
    }
    const [value3, value4] = value,
      {
        screenX,
        screenY
      } = value3,
      {
        screenX: screenX2,
        screenY: screenY2
      } = value4,
      value5 = this.#f,
      {
        touch0X,
        touch0Y,
        touch1X,
        touch1Y,
        panX,
        panY
      } = value5,
      value6 = touch1X - touch0X,
      value7 = touch1Y - touch0Y,
      value8 = screenX2 - screenX,
      value9 = screenY2 - screenY,
      panX2 = (value3.clientX + value4.clientX) / 2,
      panY2 = (value3.clientY + value4.clientY) / 2;
    value5.panX = panX2, value5.panY = panY2;
    const value10 = panX2 - panX,
      value11 = panY2 - panY,
      screenPanX = (screenX + screenX2) / 2,
      screenPanY = (screenY + screenY2) / 2,
      value12 = Math.hypot(screenPanX - value5.screenPanX, screenPanY - value5.screenPanY);
    value5.screenPanX = screenPanX, value5.screenPanY = screenPanY;
    const value13 = Math.hypot(value8, value9),
      value14 = Math.hypot(value6, value7),
      value15 = this.#e ? this.MIN_TOUCH_DISTANCE_TO_SCALE : this.MIN_TOUCH_DISTANCE_TO_PINCH + 2 * value12;
    if (value13 < const_ln2 || value14 < const_ln2 || Math.abs(value14 - value13) <= value15) {
      (value10 || value11) && this.#o?.(value10, value11);
      return;
    }
    value5.touch0X = screenX, value5.touch0Y = screenY, value5.touch1X = screenX2, value5.touch1Y = screenY2;
    const value16 = Math.sign(value13 - value14);
    if (!this.#e) {
      this.#e = !0, this.#d = value16, (value10 || value11) && this.#o?.(value10, value11);
      return;
    }
    if (this.#d) {
      const value17 = this.#d;
      if (this.#d = 0, value16 !== value17 && Math.abs(value13 - value14) <= 2 * value12) {
        this.#e = !1, (value10 || value11) && this.#o?.(value10, value11);
        return;
      }
    }
    this.#n?.([panX, panY], value14, value13, value10, value11);
  }
  #S(arg) {
    if (this.#y(arg), this.#h.size >= 2) {
      this.#w(arg);
      return;
    }
    const value = !!this.#f;
    this.#_(), this.#h.size === 1 && this.#v(), value && fn_Hi(arg);
  }
  #_() {
    this.#f = null, this.#e = !1, this.#d = 0, this.#l = !1, this.#m && (this.#m.abort(), this.#m = null, this.#a?.());
  }
  destroy() {
    this.#_(), this.#h.clear(), this.#p?.abort(), this.#p = null, this.#c?.abort(), this.#c = null;
  }
}

class Class_H {
  #t = null;
  #e = null;
  #s = null;
  #i = null;
  #r = null;
  #n = !1;
  #a = null;
  #o = "";
  #l = null;
  #c = null;
  #u = null;
  #h = null;
  #f = null;
  #p = "";
  #m = !1;
  #d = null;
  #g = !1;
  #v = !1;
  #y = !1;
  #b = null;
  #w = 0;
  #A = 0;
  #S = null;
  #_ = null;
  isSelected = !1;
  _isCopy = !1;
  _editToolbar = null;
  _initialOptions = Object.create(null);
  _initialData = null;
  _isVisible = !0;
  _uiManager = null;
  _focusEventsAllowed = !0;
  static _l10n = null;
  static _l10nAlert = null;
  static _l10nResizer = null;
  #E = !1;
  #O = Class_H._zIndex++;
  static _borderLineWidth = -1;
  static _colorManager = new Class_kr();
  static _zIndex = 1;
  static _telemetryTimeout = 1e3;
  static get _resizerKeyboardManager() {
    const _resizeWithKeyboard = Class_H.prototype._resizeWithKeyboard,
      TRANSLATE_SMALL = AnnotationEditorUIManager.TRANSLATE_SMALL,
      TRANSLATE_BIG = AnnotationEditorUIManager.TRANSLATE_BIG;
    return shadow(this, "_resizerKeyboardManager", new Class_Kt([[["ArrowLeft"], _resizeWithKeyboard, {
      args: [-TRANSLATE_SMALL, 0]
    }], [["ctrl+ArrowLeft", "mac+shift+ArrowLeft"], _resizeWithKeyboard, {
      args: [-TRANSLATE_BIG, 0]
    }], [["ArrowRight"], _resizeWithKeyboard, {
      args: [TRANSLATE_SMALL, 0]
    }], [["ctrl+ArrowRight", "mac+shift+ArrowRight"], _resizeWithKeyboard, {
      args: [TRANSLATE_BIG, 0]
    }], [["ArrowUp"], _resizeWithKeyboard, {
      args: [0, -TRANSLATE_SMALL]
    }], [["ctrl+ArrowUp", "mac+shift+ArrowUp"], _resizeWithKeyboard, {
      args: [0, -TRANSLATE_BIG]
    }], [["ArrowDown"], _resizeWithKeyboard, {
      args: [0, TRANSLATE_SMALL]
    }], [["ctrl+ArrowDown", "mac+shift+ArrowDown"], _resizeWithKeyboard, {
      args: [0, TRANSLATE_BIG]
    }], [["Escape"], Class_H.prototype._stopResizingWithKeyboard]]));
  }
  constructor(arg) {
    this.parent = arg.parent, this.id = arg.id, this.width = this.height = null, this.pageIndex = arg.parent.pageIndex, this.name = arg.name, this.div = null, this._uiManager = arg.uiManager, this.annotationElementId = null, this._willKeepAspectRatio = !1, this._initialOptions.isCentered = arg.isCentered, this._structTreeParentId = null, this.annotationElementId = arg.annotationElementId || null, this.creationDate = arg.creationDate || new Date(), this.modificationDate = arg.modificationDate || null, this.canAddComment = !0;
    const {
      rotation,
      rawDims: {
        pageWidth,
        pageHeight,
        pageX,
        pageY
      }
    } = this.parent.viewport;
    this.rotation = rotation, this.pageRotation = (360 + rotation - this._uiManager.viewParameters.rotation) % 360, this.pageDimensions = [pageWidth, pageHeight], this.pageTranslation = [pageX, pageY];
    const [value, value2] = this.parentDimensions;
    this.x = arg.x / value, this.y = arg.y / value2, this.isAttachedToDOM = !1, this.deleted = !1;
  }
  updatePageIndex(pageIndex) {
    this.pageIndex = pageIndex;
  }
  get editorType() {
    return Object.getPrototypeOf(this).constructor._type;
  }
  get mode() {
    return Object.getPrototypeOf(this).constructor._editorType;
  }
  static get isDrawer() {
    return !1;
  }
  static get _defaultLineColor() {
    return shadow(this, "_defaultLineColor", this._colorManager.getHexCode("CanvasText"));
  }
  static deleteAnnotationElement(arg) {
    const value = new Class_hc({
      id: arg._uiManager.getId(),
      parent: arg.parent,
      uiManager: arg._uiManager
    });
    value.annotationElementId = arg.annotationElementId, value.deleted = !0, value._uiManager.addToAnnotationStorage(value);
  }
  static initialize(_l10n, arg) {
    if (Class_H._l10n ??= _l10n, Class_H._l10nAlert ??= Object.freeze({
      highlight: "pdfjs-editor-highlight-added-alert",
      freetext: "pdfjs-editor-freetext-added-alert",
      ink: "pdfjs-editor-ink-added-alert",
      stamp: "pdfjs-editor-stamp-added-alert",
      signature: "pdfjs-editor-signature-added-alert"
    }), Class_H._l10nResizer ??= Object.freeze({
      topLeft: "pdfjs-editor-resizer-top-left",
      topMiddle: "pdfjs-editor-resizer-top-middle",
      topRight: "pdfjs-editor-resizer-top-right",
      middleRight: "pdfjs-editor-resizer-middle-right",
      bottomRight: "pdfjs-editor-resizer-bottom-right",
      bottomMiddle: "pdfjs-editor-resizer-bottom-middle",
      bottomLeft: "pdfjs-editor-resizer-bottom-left",
      middleLeft: "pdfjs-editor-resizer-middle-left"
    }), Class_H._borderLineWidth !== -1) return;
    const value = getComputedStyle(document.documentElement);
    Class_H._borderLineWidth = parseFloat(value.getPropertyValue("--outline-width")) || 0;
  }
  static updateDefaultParams(arg, arg2) {}
  static get defaultPropertiesToUpdate() {
    return [];
  }
  static isHandlingMimeForPasting(arg) {
    return !1;
  }
  static paste(arg, arg2) {
    fn_nt("Not implemented");
  }
  get propertiesToUpdate() {
    return [];
  }
  get _isDraggable() {
    return this.#E;
  }
  set _isDraggable(arg) {
    this.#E = arg, this.div?.classList.toggle("draggable", arg);
  }
  get uid() {
    return this.annotationElementId || this.id;
  }
  get isEnterHandled() {
    return !0;
  }
  center() {
    const [value, value2] = this.pageDimensions;
    switch (this.parentRotation) {
      case 90:
        this.x -= this.height * value2 / (value * 2), this.y += this.width * value / (value2 * 2);
        break;
      case 180:
        this.x += this.width / 2, this.y += this.height / 2;
        break;
      case 270:
        this.x += this.height * value2 / (value * 2), this.y -= this.width * value / (value2 * 2);
        break;
      default:
        this.x -= this.width / 2, this.y -= this.height / 2;
        break;
    }
    this.fixAndSetPosition();
  }
  addCommands(arg) {
    this._uiManager.addCommands(arg);
  }
  get currentLayer() {
    return this._uiManager.currentLayer;
  }
  setInBackground() {
    this.div.style.zIndex = 0;
  }
  setInForeground() {
    this.div.style.zIndex = this.#O;
  }
  setParent(parent) {
    parent !== null ? (this.pageIndex = parent.pageIndex, this.pageDimensions = parent.pageDimensions) : (this.#N(), this.#h?.remove(), this.#h = null), this.parent = parent;
  }
  focusin(arg) {
    this._focusEventsAllowed && (this.#m ? this.#m = !1 : this.parent.setSelected(this));
  }
  focusout(arg) {
    !this._focusEventsAllowed || !this.isAttachedToDOM || arg.relatedTarget?.closest(`#${this.id}`) || (arg.preventDefault(), this.parent?.isMultipleSelection || this.commitOrRemove());
  }
  commitOrRemove() {
    this.isEmpty() ? this.remove() : this.commit();
  }
  commit() {
    this.isInEditMode() && this.addToAnnotationStorage();
  }
  addToAnnotationStorage() {
    this._uiManager.addToAnnotationStorage(this);
  }
  setAt(arg, arg2, arg3, arg4) {
    const [value, value2] = this.parentDimensions;
    [arg3, arg4] = this.screenToPageTranslation(arg3, arg4), this.x = (arg + arg3) / value, this.y = (arg2 + arg4) / value2, this.fixAndSetPosition();
  }
  _moveAfterPaste(arg, arg2) {
    if (this.isClone) {
      delete this.isClone;
      return;
    }
    const [value, value2] = this.parentDimensions;
    this.setAt(arg * value, arg2 * value2, this.width * value, this.height * value2), this._onTranslated();
  }
  #P([arg, arg2], arg3, arg4) {
    [arg3, arg4] = this.screenToPageTranslation(arg3, arg4), this.x += arg3 / arg, this.y += arg4 / arg2, this._onTranslating(this.x, this.y), this.fixAndSetPosition();
  }
  translate(arg, arg2) {
    this.#P(this.parentDimensions, arg, arg2);
  }
  translateInPage(arg, arg2) {
    this.#d ||= [this.x, this.y, this.width, this.height], this.#P(this.pageDimensions, arg, arg2), this.div.scrollIntoView({
      block: "nearest"
    });
  }
  translationDone() {
    this._onTranslated(this.x, this.y);
  }
  drag(arg, arg2) {
    this.#d ||= [this.x, this.y, this.width, this.height];
    const {
      div,
      parentDimensions: [value, value2]
    } = this;
    if (this.x += arg / value, this.y += arg2 / value2, this.parent && (this.x < 0 || this.x > 1 || this.y < 0 || this.y > 1)) {
      const {
        x: value7,
        y: value8
      } = this.div.getBoundingClientRect();
      this.parent.findNewParent(this, value7, value8) && (this.x -= Math.floor(this.x), this.y -= Math.floor(this.y));
    }
    let {
      x: value3,
      y: value4
    } = this;
    const [value5, value6] = this.getBaseTranslation();
    value3 += value5, value4 += value6;
    const {
      style
    } = div;
    style.left = `${(100 * value3).toFixed(2)}%`, style.top = `${(100 * value4).toFixed(2)}%`, this._onTranslating(value3, value4);
  }
  _onTranslating(arg, arg2) {}
  _onTranslated(arg, arg2) {}
  get _hasBeenMoved() {
    return !!this.#d && (this.#d[0] !== this.x || this.#d[1] !== this.y);
  }
  get _hasBeenResized() {
    return !!this.#d && (this.#d[2] !== this.width || this.#d[3] !== this.height);
  }
  getBaseTranslation() {
    const [value, value2] = this.parentDimensions,
      {
        _borderLineWidth
      } = Class_H,
      value3 = _borderLineWidth / value,
      value4 = _borderLineWidth / value2;
    switch (this.rotation) {
      case 90:
        return [-value3, value4];
      case 180:
        return [value3, value4];
      case 270:
        return [value3, -value4];
      default:
        return [-value3, -value4];
    }
  }
  get _mustFixPosition() {
    return !0;
  }
  fixAndSetPosition(arg = this.rotation) {
    const {
      div: {
        style
      },
      pageDimensions: [value, value2]
    } = this;
    let {
      x: value3,
      y: value4,
      width,
      height
    } = this;
    width *= value, height *= value2, value3 *= value, value4 *= value2;
    let count = 0,
      count2 = 0;
    const _keepToolbarInPage = this._uiManager._keepToolbarInPage && this._editToolbar?.div;
    if (_keepToolbarInPage?.offsetParent) {
      const parentScale = this.parentScale,
        value7 = _keepToolbarInPage.offsetLeft + this.div.clientLeft,
        value8 = _keepToolbarInPage.offsetTop + this.div.clientTop,
        value9 = Math.min(0, value7) / parentScale,
        value10 = Math.min(0, value8) / parentScale,
        value11 = width - value9 + Math.max(0, value7 + _keepToolbarInPage.offsetWidth - this.div.offsetWidth) / parentScale,
        value12 = height - value10 + Math.max(0, value8 + _keepToolbarInPage.offsetHeight - this.div.offsetHeight) / parentScale;
      value11 <= (arg % 180 ? value2 : value) && (width = value11, count = value9), value12 <= (arg % 180 ? value : value2) && (height = value12, count2 = value10), [count, count2] = Class_H.#C(count, count2, arg), value3 += count, value4 += count2;
    }
    if (this._mustFixPosition) switch (arg) {
      case 0:
        value3 = MathClamp(value3, 0, value - width), value4 = MathClamp(value4, 0, value2 - height);
        break;
      case 90:
        value3 = MathClamp(value3, 0, value - height), value4 = MathClamp(value4, width, value2);
        break;
      case 180:
        value3 = MathClamp(value3, width, value), value4 = MathClamp(value4, height, value2);
        break;
      case 270:
        value3 = MathClamp(value3, height, value), value4 = MathClamp(value4, 0, value2 - width);
        break;
    }
    this.x = value3 = (value3 - count) / value, this.y = value4 = (value4 - count2) / value2;
    const [value5, value6] = this.getBaseTranslation();
    value3 += value5, value4 += value6, style.left = `${(100 * value3).toFixed(2)}%`, style.top = `${(100 * value4).toFixed(2)}%`, this.moveInDOM();
  }
  static #C(arg, arg2, arg3) {
    switch (arg3) {
      case 90:
        return [arg2, -arg];
      case 180:
        return [-arg, -arg2];
      case 270:
        return [-arg2, arg];
      default:
        return [arg, arg2];
    }
  }
  screenToPageTranslation(arg, arg2) {
    return Class_H.#C(arg, arg2, this.parentRotation);
  }
  pageTranslationToScreen(arg, arg2) {
    return Class_H.#C(arg, arg2, 360 - this.parentRotation);
  }
  #R(arg) {
    switch (arg) {
      case 90:
        {
          const [value, value2] = this.pageDimensions;
          return [0, -value / value2, value2 / value, 0];
        }
      case 180:
        return [-1, 0, 0, -1];
      case 270:
        {
          const [value, value2] = this.pageDimensions;
          return [0, value / value2, -value2 / value, 0];
        }
      default:
        return [1, 0, 0, 1];
    }
  }
  get parentScale() {
    return this._uiManager.viewParameters.realScale;
  }
  get parentRotation() {
    return (this._uiManager.viewParameters.rotation + this.pageRotation) % 360;
  }
  get parentDimensions() {
    const {
      parentScale,
      pageDimensions: [value, value2]
    } = this;
    return [value * parentScale, value2 * parentScale];
  }
  setDims() {
    const {
      div: {
        style
      },
      width,
      height
    } = this;
    style.width = `${(100 * width).toFixed(2)}%`, style.height = `${(100 * height).toFixed(2)}%`;
  }
  getInitialTranslation() {
    return [0, 0];
  }
  #I() {
    if (this.#l) return;
    this.#l = document.createElement("div"), this.#l.classList.add("resizers");
    const value = this._willKeepAspectRatio ? ["topLeft", "topRight", "bottomRight", "bottomLeft"] : ["topLeft", "topMiddle", "topRight", "middleRight", "bottomRight", "bottomMiddle", "bottomLeft", "middleLeft"],
      signal = this._uiManager._signal;
    for (const item of value) {
      const element = document.createElement("div");
      this.#l.append(element), element.classList.add("resizer", item), element.setAttribute("data-resizer-name", item), element.addEventListener("pointerdown", this.#M.bind(this, item), {
        signal
      }), element.addEventListener("contextmenu", noContextMenu, {
        signal
      }), element.tabIndex = -1;
    }
    this.div.prepend(this.#l);
  }
  #M(arg, arg2) {
    arg2.preventDefault();
    const {
      isMac
    } = FeatureTest.platform;
    if (arg2.button !== 0 || arg2.ctrlKey && isMac) return;
    this.#s?.toggle(!1);
    const _isDraggable = this._isDraggable;
    this._isDraggable = !1, this.#c = [arg2.screenX, arg2.screenY];
    const abortController = new AbortController(),
      signal = this._uiManager.combinedSignal(abortController);
    this.parent.togglePointerEvents(!1), window.addEventListener("pointermove", this.#B.bind(this, arg), {
      passive: !0,
      capture: !0,
      signal
    }), window.addEventListener("touchmove", stopEvent, {
      passive: !1,
      signal
    }), window.addEventListener("contextmenu", noContextMenu, {
      signal
    }), this.#u = {
      savedX: this.x,
      savedY: this.y,
      savedWidth: this.width,
      savedHeight: this.height
    };
    const cursor = this.parent.div.style.cursor,
      cursor2 = this.div.style.cursor;
    this.div.style.cursor = this.parent.div.style.cursor = window.getComputedStyle(arg2.target).cursor;
    const fn = () => {
      abortController.abort(), this.parent.togglePointerEvents(!0), this.#s?.toggle(!0), this._isDraggable = _isDraggable, this.parent.div.style.cursor = cursor, this.div.style.cursor = cursor2, this.#F();
    };
    window.addEventListener("pointerup", fn, {
      signal
    }), window.addEventListener("blur", fn, {
      signal
    });
  }
  #D(arg, arg2, width, height) {
    this.width = width, this.height = height, this.x = arg, this.y = arg2, this.setDims(), this.fixAndSetPosition(), this._onResized();
  }
  _onResized() {}
  #F() {
    if (!this.#u) return;
    const {
      savedX,
      savedY,
      savedWidth,
      savedHeight
    } = this.#u;
    this.#u = null;
    const value = this.x,
      value2 = this.y,
      width = this.width,
      height = this.height;
    value === savedX && value2 === savedY && width === savedWidth && height === savedHeight || this.addCommands({
      cmd: this.#D.bind(this, value, value2, width, height),
      undo: this.#D.bind(this, savedX, savedY, savedWidth, savedHeight),
      mustExec: !0
    });
  }
  static _round(arg) {
    return Math.round(arg * 1e4) / 1e4;
  }
  #B(arg, arg2) {
    const [value, value2] = this.parentDimensions,
      value3 = this.x,
      value4 = this.y,
      width = this.width,
      height = this.height,
      value5 = Class_H.MIN_SIZE / value,
      value6 = Class_H.MIN_SIZE / value2,
      value7 = this.#R(this.rotation),
      fn = (arg3, arg4) => [value7[0] * arg3 + value7[2] * arg4, value7[1] * arg3 + value7[3] * arg4],
      value8 = this.#R(360 - this.rotation),
      fn2 = (arg3, arg4) => [value8[0] * arg3 + value8[2] * arg4, value8[1] * arg3 + value8[3] * arg4];
    let value9,
      value10,
      value11 = !1,
      value12 = !1;
    switch (arg) {
      case "topLeft":
        value11 = !0, value9 = (arg3, arg4) => [0, 0], value10 = (arg3, arg4) => [arg3, arg4];
        break;
      case "topMiddle":
        value9 = (arg3, arg4) => [arg3 / 2, 0], value10 = (arg3, arg4) => [arg3 / 2, arg4];
        break;
      case "topRight":
        value11 = !0, value9 = (arg3, arg4) => [arg3, 0], value10 = (arg3, arg4) => [0, arg4];
        break;
      case "middleRight":
        value12 = !0, value9 = (arg3, arg4) => [arg3, arg4 / 2], value10 = (arg3, arg4) => [0, arg4 / 2];
        break;
      case "bottomRight":
        value11 = !0, value9 = (arg3, arg4) => [arg3, arg4], value10 = (arg3, arg4) => [0, 0];
        break;
      case "bottomMiddle":
        value9 = (arg3, arg4) => [arg3 / 2, arg4], value10 = (arg3, arg4) => [arg3 / 2, 0];
        break;
      case "bottomLeft":
        value11 = !0, value9 = (arg3, arg4) => [0, arg4], value10 = (arg3, arg4) => [arg3, 0];
        break;
      case "middleLeft":
        value12 = !0, value9 = (arg3, arg4) => [0, arg4 / 2], value10 = (arg3, arg4) => [arg3, arg4 / 2];
        break;
    }
    const value13 = value9(width, height),
      value14 = value10(width, height);
    let value15 = fn(...value14);
    const value16 = Class_H._round(value3 + value15[0]),
      value17 = Class_H._round(value4 + value15[1]);
    let count = 1,
      count2 = 1,
      deltaX,
      deltaY;
    if (arg2.fromKeyboard) ({
      deltaX,
      deltaY
    } = arg2);else {
      const {
          screenX,
          screenY
        } = arg2,
        [value20, value21] = this.#c;
      [deltaX, deltaY] = this.screenToPageTranslation(screenX - value20, screenY - value21), this.#c[0] = screenX, this.#c[1] = screenY;
    }
    if ([deltaX, deltaY] = fn2(deltaX / value, deltaY / value2), value11) {
      const value20 = Math.hypot(width, height);
      count = count2 = Math.max(Math.min(Math.hypot(value14[0] - value13[0] - deltaX, value14[1] - value13[1] - deltaY) / value20, 1 / width, 1 / height), value5 / width, value6 / height);
    } else value12 ? count = MathClamp(Math.abs(value14[0] - value13[0] - deltaX), value5, 1) / width : count2 = MathClamp(Math.abs(value14[1] - value13[1] - deltaY), value6, 1) / height;
    const width2 = Class_H._round(width * count),
      height2 = Class_H._round(height * count2);
    value15 = fn(...value10(width2, height2));
    const value18 = value16 - value15[0],
      value19 = value17 - value15[1];
    this.#d ||= [this.x, this.y, this.width, this.height], this.width = width2, this.height = height2, this.x = value18, this.y = value19, this.setDims(), this.fixAndSetPosition(), this._onResizing();
  }
  _onResizing() {}
  altTextFinish() {
    this.#s?.finish();
  }
  get toolbarButtons() {
    return null;
  }
  async addEditToolbar() {
    if (this._editToolbar || this.#v) return this._editToolbar;
    this._editToolbar = new Class_ws(this), this.div.append(this._editToolbar.render());
    const {
      toolbarButtons
    } = this;
    if (toolbarButtons) for (const [toolbarButton, toolbarButton2] of toolbarButtons) await this._editToolbar.addButton(toolbarButton, toolbarButton2);
    return this.hasComment || this._editToolbar.addButton("comment", this.addCommentButton()), this._editToolbar.addButton("delete"), this._editToolbar;
  }
  addCommentButtonInToolbar() {
    this._editToolbar?.addButtonBefore("comment", this.addCommentButton(), ".deleteButton");
  }
  removeCommentButtonFromToolbar() {
    this._editToolbar?.removeButton("comment");
  }
  removeEditToolbar() {
    this._editToolbar?.remove(), this._editToolbar = null, this.#s?.destroy();
  }
  addContainer(arg) {
    const div = this._editToolbar?.div;
    div ? div.before(arg) : this.div.append(arg);
  }
  getClientDimensions() {
    return this.div.getBoundingClientRect();
  }
  createAltText() {
    return this.#s || (const_statusLabelClicked.initialize(Class_H._l10n), this.#s = new const_statusLabelClicked(this), this.#t && (this.#s.data = this.#t, this.#t = null)), this.#s;
  }
  get altTextData() {
    return this.#s?.data;
  }
  set altTextData(data) {
    this.#s && (this.#s.data = data);
  }
  get guessedAltText() {
    return this.#s?.guessedText;
  }
  async setGuessedAltText(arg) {
    await this.#s?.setGuessedText(arg);
  }
  serializeAltText(arg) {
    return this.#s?.serialize(arg);
  }
  hasAltText() {
    return !!this.#s && !this.#s.isEmpty();
  }
  hasAltTextData() {
    return this.#s?.hasData() ?? !1;
  }
  focusCommentButton() {
    this.#i?.focusButton();
  }
  addCommentButton() {
    return this.canAddComment ? this.#i ||= new Class_Ls(this) : null;
  }
  addStandaloneCommentButton() {
    if (this._uiManager.hasCommentManager()) {
      if (this.#r) {
        this._uiManager.isEditingMode() && this.#r.classList.remove("hidden");
        return;
      }
      this.hasComment && (this.#r = this.#i.renderForStandalone(), this.div.append(this.#r));
    }
  }
  removeStandaloneCommentButton() {
    this.#i.removeStandaloneCommentButton(), this.#r = null;
  }
  hideStandaloneCommentButton() {
    this.#r?.classList.add("hidden");
  }
  get comment() {
    if (!this.#i) return null;
    const {
      data: {
        richText,
        text,
        date,
        deleted
      }
    } = this.#i;
    return {
      text,
      richText,
      date,
      deleted,
      color: this.getNonHCMColor(),
      opacity: this.opacity ?? 1
    };
  }
  set comment(data) {
    this.#i ||= new Class_Ls(this), typeof data == "object" && data !== null ? this.#i.restoreData(data) : this.#i.data = data, this.hasComment ? (this.removeCommentButtonFromToolbar(), this.addStandaloneCommentButton(), this._uiManager.updateComment(this)) : (this.addCommentButtonInToolbar(), this.removeStandaloneCommentButton(), this._uiManager.removeComment(this));
  }
  setCommentData({
    comment,
    popupRef,
    richText
  }) {
    if (!popupRef || (this.#i ||= new Class_Ls(this), this.#i.setInitialText(comment, richText), !this.annotationElementId)) return;
    const andRemoveDataFromAnnotationStorage = this._uiManager.getAndRemoveDataFromAnnotationStorage(this.annotationElementId);
    andRemoveDataFromAnnotationStorage && this.updateFromAnnotationLayer(andRemoveDataFromAnnotationStorage);
  }
  get hasEditedComment() {
    return this.#i?.hasBeenEdited();
  }
  get hasDeletedComment() {
    return this.#i?.isDeleted();
  }
  get hasComment() {
    return !!this.#i && !this.#i.isEmpty() && !this.#i.isDeleted();
  }
  async editComment(arg) {
    this.#i ||= new Class_Ls(this), this.#i.edit(arg);
  }
  toggleComment(arg, arg2 = void 0) {
    this.hasComment && this._uiManager.toggleComment(this, arg, arg2);
  }
  setSelectedCommentButton(arg) {
    this.#i.setSelectedButton(arg);
  }
  addComment(arg) {
    if (this.hasEditedComment) {
      const [,,, value] = arg.rect,
        [value2] = this.pageDimensions,
        [value3] = this.pageTranslation,
        value4 = value3 + value2 + 1,
        value5 = value - 100,
        value6 = value4 + 180;
      arg.popup = {
        contents: this.comment.text,
        deleted: this.comment.deleted,
        rect: [value4, value5, value6, value]
      };
    }
  }
  updateFromAnnotationLayer({
    popup: {
      contents,
      deleted
    }
  }) {
    this.#i.data = deleted ? null : contents;
  }
  get parentBoundingClientRect() {
    return this.parent.boundingClientRect;
  }
  render() {
    const value = this.div = document.createElement("div");
    value.setAttribute("data-editor-rotation", (360 - this.rotation) % 360), value.className = this.name, value.setAttribute("id", this.id), value.tabIndex = this.#n ? -1 : 0, value.setAttribute("role", "application"), this.defaultL10nId && value.setAttribute("data-l10n-id", this.defaultL10nId), this._isVisible || value.classList.add("hidden"), this.setInForeground(), this.#j();
    const [value2, value3] = this.parentDimensions;
    this.parentRotation % 180 !== 0 && (value.style.maxWidth = `${(100 * value3 / value2).toFixed(2)}%`, value.style.maxHeight = `${(100 * value2 / value3).toFixed(2)}%`);
    const [value4, value5] = this.getInitialTranslation();
    return this.translate(value4, value5), fn_pa(this, value, ["keydown", "pointerdown", "dblclick"]), this.#G(), this.addStandaloneCommentButton(), this._uiManager._editorUndoBar?.hide(), value;
  }
  #z() {
    this.#u = {
      savedX: this.x,
      savedY: this.y,
      savedWidth: this.width,
      savedHeight: this.height
    }, this.#s?.toggle(!1), this.parent.togglePointerEvents(!1);
  }
  #U(arg, arg2, arg3) {
    let value = .7 * (arg3 / arg2) + 1 - .7;
    if (value === 1) return;
    const value2 = this.#R(this.rotation),
      fn = (arg4, arg5) => [value2[0] * arg4 + value2[2] * arg5, value2[1] * arg4 + value2[3] * arg5],
      [value3, value4] = this.parentDimensions,
      value5 = this.x,
      value6 = this.y,
      width = this.width,
      height = this.height,
      value7 = Class_H.MIN_SIZE / value3,
      value8 = Class_H.MIN_SIZE / value4;
    value = Math.max(Math.min(value, 1 / width, 1 / height), value7 / width, value8 / height);
    const width2 = Class_H._round(width * value),
      height2 = Class_H._round(height * value);
    if (width2 === width && height2 === height) return;
    this.#d ||= [value5, value6, width, height];
    const value9 = fn(width / 2, height / 2),
      value10 = Class_H._round(value5 + value9[0]),
      value11 = Class_H._round(value6 + value9[1]),
      value12 = fn(width2 / 2, height2 / 2);
    this.x = value10 - value12[0], this.y = value11 - value12[1], this.width = width2, this.height = height2, this.setDims(), this.fixAndSetPosition(), this._onResizing();
  }
  #$() {
    this.#s?.toggle(!0), this.parent.togglePointerEvents(!0), this.#F();
  }
  pointerdown(arg) {
    const {
      isMac
    } = FeatureTest.platform;
    if (arg.button !== 0 || arg.ctrlKey && isMac) {
      arg.preventDefault();
      return;
    }
    if (this.#m = !0, this._isDraggable) {
      this.#T(arg);
      return;
    }
    this.#x(arg);
  }
  #x(arg) {
    const {
      isMac
    } = FeatureTest.platform;
    arg.ctrlKey && !isMac || arg.shiftKey || arg.metaKey && isMac ? this.parent.toggleSelected(this) : this.parent.setSelected(this);
  }
  #T(arg) {
    const {
      isSelected
    } = this;
    this._uiManager.setUpDragSession();
    let value = !1;
    const abortController = new AbortController(),
      signal = this._uiManager.combinedSignal(abortController),
      value2 = {
        capture: !0,
        passive: !1,
        signal
      },
      fn = arg2 => {
        abortController.abort(), this.#a = null, this.#m = !1, this._uiManager.endDragSession() || this.#x(arg2), value && this._onStopDragging();
      };
    isSelected && (this.#w = arg.clientX, this.#A = arg.clientY, this.#a = arg.pointerId, this.#o = arg.pointerType, window.addEventListener("pointermove", event => {
      value || (value = !0, this._uiManager.toggleComment(this, !0, !1), this._onStartDragging());
      const {
        clientX,
        clientY,
        pointerId
      } = event;
      if (pointerId !== this.#a) {
        stopEvent(event);
        return;
      }
      const [value3, value4] = this.screenToPageTranslation(clientX - this.#w, clientY - this.#A);
      this.#w = clientX, this.#A = clientY, this._uiManager.dragSelectedEditors(value3, value4), this.div.scrollIntoView({
        block: "nearest"
      });
    }, value2), window.addEventListener("touchmove", stopEvent, value2), window.addEventListener("pointerdown", event => {
      event.pointerType === this.#o && (this.#_ || event.isPrimary) && fn(event), stopEvent(event);
    }, value2));
    const fn2 = arg2 => {
      if (!this.#a || this.#a === arg2.pointerId) {
        fn(arg2);
        return;
      }
      stopEvent(arg2);
    };
    window.addEventListener("pointerup", fn2, {
      signal
    }), window.addEventListener("blur", fn2, {
      signal
    });
  }
  _onStartDragging() {}
  _onStopDragging() {}
  moveInDOM() {
    this.#b && clearTimeout(this.#b), this.#b = setTimeout(() => {
      this.#b = null, this.parent?.moveEditorInDOM(this);
    }, 0);
  }
  _setParentAndPosition(arg, arg2, arg3) {
    arg.changeParent(this), this.x = arg2, this.y = arg3, this.fixAndSetPosition(), this._onTranslated();
  }
  getRect(arg, arg2, arg3 = this.rotation) {
    const parentScale = this.parentScale,
      [value, value2] = this.pageDimensions,
      [value3, value4] = this.pageTranslation,
      value5 = arg / parentScale,
      value6 = arg2 / parentScale,
      value7 = this.x * value,
      value8 = this.y * value2,
      value9 = this.width * value,
      value10 = this.height * value2;
    switch (arg3) {
      case 0:
        return [value7 + value5 + value3, value2 - value8 - value6 - value10 + value4, value7 + value5 + value9 + value3, value2 - value8 - value6 + value4];
      case 90:
        return [value7 + value6 + value3, value2 - value8 + value5 + value4, value7 + value6 + value10 + value3, value2 - value8 + value5 + value9 + value4];
      case 180:
        return [value7 - value5 - value9 + value3, value2 - value8 + value6 + value4, value7 - value5 + value3, value2 - value8 + value6 + value10 + value4];
      case 270:
        return [value7 - value6 - value10 + value3, value2 - value8 - value5 - value9 + value4, value7 - value6 + value3, value2 - value8 - value5 + value4];
      default:
        throw new Error("Invalid rotation");
    }
  }
  getRectInCurrentCoords(arg, arg2) {
    const [value, value2, value3, value4] = arg,
      value5 = value3 - value,
      value6 = value4 - value2;
    switch (this.rotation) {
      case 0:
        return [value, arg2 - value4, value5, value6];
      case 90:
        return [value, arg2 - value2, value6, value5];
      case 180:
        return [value3, arg2 - value2, value5, value6];
      case 270:
        return [value3, arg2 - value4, value6, value5];
      default:
        throw new Error("Invalid rotation");
    }
  }
  getPDFRect() {
    return this.getRect(0, 0);
  }
  getNonHCMColor() {
    return this.color && Class_H._colorManager.convert(this._uiManager.getNonHCMColor(this.color));
  }
  onUpdatedColor() {
    this.#i?.onUpdatedColor();
  }
  getData() {
    const {
      comment: {
        text,
        color,
        date,
        opacity,
        deleted,
        richText
      },
      uid,
      pageIndex,
      creationDate,
      modificationDate
    } = this;
    return {
      id: uid,
      pageIndex,
      rect: this.getPDFRect(),
      richText,
      contentsObj: {
        str: text
      },
      creationDate,
      modificationDate: date || modificationDate,
      popupRef: !deleted,
      color,
      opacity
    };
  }
  onceAdded(arg) {}
  isEmpty() {
    return !1;
  }
  enableEditMode() {
    return this.isInEditMode() ? !1 : (this.parent.setEditingState(!1), this.#v = !0, !0);
  }
  disableEditMode() {
    return this.isInEditMode() ? (this.parent.setEditingState(!0), this.#v = !1, !0) : !1;
  }
  isInEditMode() {
    return this.#v;
  }
  shouldGetKeyboardEvents() {
    return this.#y;
  }
  needsToBeRebuilt() {
    return this.div && !this.isAttachedToDOM;
  }
  get isOnScreen() {
    const {
        top,
        left,
        bottom,
        right
      } = this.getClientDimensions(),
      {
        innerHeight,
        innerWidth
      } = window;
    return left < innerWidth && right > 0 && top < innerHeight && bottom > 0;
  }
  #j() {
    if (this.#f || !this.div) return;
    this.#f = new AbortController();
    const signal = this._uiManager.combinedSignal(this.#f);
    this.div.addEventListener("focusin", this.focusin.bind(this), {
      signal
    }), this.div.addEventListener("focusout", this.focusout.bind(this), {
      signal
    });
  }
  #G() {
    this.#_ || !this.div || !this.isResizable || !this._uiManager._supportsPinchToZoom || (this.#_ = new TouchManager({
      container: this.div,
      isPinchingDisabled: () => !this.isSelected,
      onPinchStart: this.#z.bind(this),
      onPinching: this.#U.bind(this),
      onPinchEnd: this.#$.bind(this),
      signal: this._uiManager._signal
    }));
  }
  rebuild() {
    this.#j(), this.#G();
  }
  rotate(arg) {}
  resize() {}
  serializeDeleted() {
    return {
      id: this.annotationElementId,
      deleted: !0,
      pageIndex: this.pageIndex,
      popupRef: this._initialData?.popupRef || ""
    };
  }
  serialize(arg = !1, arg2 = null) {
    return {
      annotationType: this.mode,
      pageIndex: this.pageIndex,
      rect: this.getPDFRect(),
      rotation: this.rotation,
      structTreeParentId: this._structTreeParentId,
      popupRef: this._initialData?.popupRef || ""
    };
  }
  static async deserialize(arg, parent, uiManager) {
    const value = new this.prototype.constructor({
      parent,
      id: uiManager.getId(),
      uiManager,
      annotationElementId: arg.annotationElementId,
      creationDate: arg.creationDate,
      modificationDate: arg.modificationDate
    });
    value.rotation = arg.rotation, value.#t = arg.accessibilityData, value._isCopy = arg.isCopy || !1;
    const [value2, value3] = value.pageDimensions,
      [value4, value5, value6, value7] = value.getRectInCurrentCoords(arg.rect, value3);
    return value.x = value4 / value2, value.y = value5 / value3, value.width = value6 / value2, value.height = value7 / value3, value;
  }
  get hasBeenModified() {
    return !!this.annotationElementId && (this.deleted || this.serialize() !== null);
  }
  remove() {
    if (this.#f?.abort(), this.#f = null, this.isEmpty() || this.commit(), this.#_?.destroy(), this.#_ = null, this.parent ? this.parent.remove(this) : this._uiManager.removeEditor(this), this.hideCommentPopup(), this.#b && (clearTimeout(this.#b), this.#b = null), this.#N(), this.removeEditToolbar(), this.#S) {
      for (const item of this.#S.values()) clearTimeout(item);
      this.#S = null;
    }
    this.parent = null, this.#h?.remove(), this.#h = null;
  }
  get isResizable() {
    return !1;
  }
  makeResizable() {
    this.isResizable && (this.#I(), this.#l.classList.remove("hidden"));
  }
  get toolbarPosition() {
    return null;
  }
  get commentButtonPosition() {
    return this._uiManager.direction === "ltr" ? [1, 0] : [0, 0];
  }
  get commentButtonPositionInPage() {
    const {
        commentButtonPosition: [value, value2]
      } = this,
      [value3, value4, value5, value6] = this.getPDFRect();
    return [Class_H._round(value3 + (value5 - value3) * value), Class_H._round(value4 + (value6 - value4) * (1 - value2))];
  }
  get commentButtonColor() {
    return this._uiManager.makeCommentColor(this.getNonHCMColor(), this.opacity);
  }
  get commentPopupPosition() {
    return this.#i.commentPopupPositionInLayer;
  }
  set commentPopupPosition(commentPopupPositionInLayer) {
    this.#i.commentPopupPositionInLayer = commentPopupPositionInLayer;
  }
  hasDefaultPopupPosition() {
    return this.#i.hasDefaultPopupPosition();
  }
  get commentButtonWidth() {
    return this.#i.commentButtonWidth;
  }
  get elementBeforePopup() {
    return this.div;
  }
  setCommentButtonStates(arg) {
    this.#i?.setCommentButtonStates(arg);
  }
  keydown(arg) {
    if (!this.isResizable || arg.target !== this.div || arg.key !== "Enter") return;
    this._uiManager.setSelected(this), this.#u = {
      savedX: this.x,
      savedY: this.y,
      savedWidth: this.width,
      savedHeight: this.height
    };
    const children = this.#l.children;
    if (!this.#e) {
      this.#e = Array.from(children);
      const value3 = this.#V.bind(this),
        value4 = this.#q.bind(this),
        signal = this._uiManager._signal;
      for (const item of this.#e) {
        const attribute = item.getAttribute("data-resizer-name");
        item.setAttribute("role", "spinbutton"), item.addEventListener("keydown", value3, {
          signal
        }), item.addEventListener("blur", value4, {
          signal
        }), item.addEventListener("focus", this.#Y.bind(this, attribute), {
          signal
        }), item.setAttribute("data-l10n-id", Class_H._l10nResizer[attribute]);
      }
    }
    const value = this.#e[0];
    let count = 0;
    for (const item of children) {
      if (item === value) break;
      count++;
    }
    const value2 = (360 - this.rotation + this.parentRotation) % 360 / 90 * (this.#e.length / 4);
    if (value2 !== count) {
      if (value2 < count) for (let count3 = 0; count3 < count - value2; count3++) this.#l.append(this.#l.firstElementChild);else if (value2 > count) for (let count3 = 0; count3 < value2 - count; count3++) this.#l.firstElementChild.before(this.#l.lastElementChild);
      let count2 = 0;
      for (const item of children) {
        const attribute = this.#e[count2++].getAttribute("data-resizer-name");
        item.setAttribute("data-l10n-id", Class_H._l10nResizer[attribute]);
      }
    }
    this.#K(0), this.#y = !0, this.#l.firstElementChild.focus({
      focusVisible: !0
    }), arg.preventDefault(), arg.stopImmediatePropagation();
  }
  #V(arg) {
    Class_H._resizerKeyboardManager.exec(this, arg);
  }
  #q(arg) {
    this.#y && arg.relatedTarget?.parentNode !== this.#l && this.#N();
  }
  #Y(arg) {
    this.#p = this.#y ? arg : "";
  }
  #K(tabIndex) {
    if (this.#e) for (const item of this.#e) item.tabIndex = tabIndex;
  }
  _resizeWithKeyboard(deltaX, deltaY) {
    this.#y && this.#B(this.#p, {
      deltaX,
      deltaY,
      fromKeyboard: !0
    });
  }
  #N() {
    this.#y = !1, this.#K(-1), this.#F();
  }
  _stopResizingWithKeyboard() {
    this.#N(), this.div.focus();
  }
  select() {
    if (this.isSelected && this._editToolbar) {
      this._editToolbar.show();
      return;
    }
    if (this.isSelected = !0, this.makeResizable(), this.div?.classList.add("selectedEditor"), !this._editToolbar) {
      this.addEditToolbar().then(() => {
        this.div?.classList.contains("selectedEditor") && this.#L();
      });
      return;
    }
    this.#L(), this.#s?.toggleAltTextBadge(!1);
  }
  #L() {
    this._editToolbar?.show(), this._uiManager._keepToolbarInPage && (this.fixAndSetPosition(), this._onTranslated());
  }
  focus() {
    this.div && !this.div.contains(document.activeElement) && setTimeout(() => this.div?.focus({
      preventScroll: !0
    }), 0);
  }
  unselect() {
    this.isSelected && (this.isSelected = !1, this.#l?.classList.add("hidden"), this.div?.classList.remove("selectedEditor"), this.div?.contains(document.activeElement) && this._uiManager.currentLayer.div.focus({
      preventScroll: !0
    }), this._editToolbar?.hide(), this.#s?.toggleAltTextBadge(!0), this.hideCommentPopup());
  }
  hideCommentPopup() {
    this.hasComment && this._uiManager.toggleComment(null);
  }
  updateParams(arg, arg2) {}
  disableEditing() {}
  enableEditing() {}
  get canChangeContent() {
    return !1;
  }
  enterInEditMode() {
    this.canChangeContent && (this.enableEditMode(), this.div.focus());
  }
  dblclick(arg) {
    arg.target.nodeName !== "BUTTON" && (this.enterInEditMode(), this.parent.updateToolbar({
      mode: this.constructor._editorType,
      editId: this.uid
    }));
  }
  getElementForAltText() {
    return this.div;
  }
  get contentDiv() {
    return this.div;
  }
  get isEditing() {
    return this.#g;
  }
  set isEditing(arg) {
    this.#g = arg, this.parent && (arg ? (this.parent.setSelected(this), this.parent.setActiveEditor(this)) : this.parent.setActiveEditor(null));
  }
  static get MIN_SIZE() {
    return 16;
  }
  static canCreateNewEmptyEditor() {
    return !0;
  }
  get telemetryInitialData() {
    return {
      action: "added"
    };
  }
  get telemetryFinalData() {
    return null;
  }
  _reportTelemetry(data, arg = !1) {
    if (arg) {
      this.#S ||= new Map();
      const {
        action
      } = data;
      let value = this.#S.get(action);
      value && clearTimeout(value), value = setTimeout(() => {
        this._reportTelemetry(data), this.#S.delete(action), this.#S.size === 0 && (this.#S = null);
      }, Class_H._telemetryTimeout), this.#S.set(action, value);
      return;
    }
    data.type ||= this.editorType, this._uiManager._eventBus.dispatch("reporttelemetry", {
      source: this,
      details: {
        type: "editing",
        data
      }
    });
  }
  show(_isVisible = this._isVisible) {
    this.div.classList.toggle("hidden", !_isVisible), this._isVisible = _isVisible;
  }
  enable() {
    this.div && (this.div.tabIndex = 0), this.#n = !1;
  }
  disable() {
    this.div && (this.div.tabIndex = -1), this.#n = !0;
  }
  updateFakeAnnotationElement(arg) {
    if (!this.#h && !this.deleted) {
      this.#h = arg.addFakeAnnotation(this);
      return;
    }
    if (this.deleted) {
      this.#h.remove(), this.#h = null;
      return;
    }
    (this.hasEditedComment || this._hasBeenMoved || this._hasBeenResized) && this.#h.updateEdited({
      rect: this.getPDFRect(),
      popup: this.comment
    });
  }
  renderAnnotationElement(arg) {
    if (this.deleted) return arg.hide(), null;
    let element = arg.container.querySelector(".annotationContent");
    if (!element) element = document.createElement("div"), element.classList.add("annotationContent", this.editorType), arg.container.prepend(element);else if (element.nodeName === "CANVAS") {
      const value = element;
      element = document.createElement("div"), element.classList.add("annotationContent", this.editorType), value.before(element);
    }
    return element;
  }
  resetAnnotationElement(arg) {
    const {
      firstElementChild
    } = arg.container;
    firstElementChild?.nodeName === "DIV" && firstElementChild.classList.contains("annotationContent") && firstElementChild.remove();
  }
}

class Class_hc extends Class_H {
  constructor(arg) {
    super(arg), this.annotationElementId = arg.annotationElementId, this.deleted = !0;
  }
  serialize() {
    return this.serializeDeleted();
  }
}

const const_cn = 3285377520;

const const_Qt = 4294901760;

const const_ce = 65535;

class Class_sr {
  constructor(arg) {
    this.h1 = arg ? arg & 4294967295 : const_cn, this.h2 = arg ? arg & 4294967295 : const_cn;
  }
  update(arg) {
    let uint8Array, byteLength;
    if (typeof arg == "string") {
      uint8Array = new Uint8Array(arg.length * 2), byteLength = 0;
      for (let count5 = 0, length = arg.length; count5 < length; count5++) {
        const value5 = arg.charCodeAt(count5);
        value5 <= 255 ? uint8Array[byteLength++] = value5 : (uint8Array[byteLength++] = value5 >>> 8, uint8Array[byteLength++] = value5 & 255);
      }
    } else if (ArrayBuffer.isView(arg)) uint8Array = arg.slice(), byteLength = uint8Array.byteLength;else throw new Error("Invalid data format, must be a string or TypedArray.");
    const value = byteLength >> 2,
      value2 = byteLength - value * 4,
      uint32Array = new Uint32Array(uint8Array.buffer, 0, value);
    let count = 0,
      count2 = 0,
      h1 = this.h1,
      h2 = this.h2;
    const count3 = 3432918353,
      count4 = 461845907,
      value3 = count3 & const_ce,
      value4 = count4 & const_ce;
    for (let count5 = 0; count5 < value; count5++) count5 & 1 ? (count = uint32Array[count5], count = count * count3 & const_Qt | count * value3 & const_ce, count = count << 15 | count >>> 17, count = count * count4 & const_Qt | count * value4 & const_ce, h1 ^= count, h1 = h1 << 13 | h1 >>> 19, h1 = h1 * 5 + 3864292196) : (count2 = uint32Array[count5], count2 = count2 * count3 & const_Qt | count2 * value3 & const_ce, count2 = count2 << 15 | count2 >>> 17, count2 = count2 * count4 & const_Qt | count2 * value4 & const_ce, h2 ^= count2, h2 = h2 << 13 | h2 >>> 19, h2 = h2 * 5 + 3864292196);
    switch (count = 0, value2) {
      case 3:
        count ^= uint8Array[value * 4 + 2] << 16;
      case 2:
        count ^= uint8Array[value * 4 + 1] << 8;
      case 1:
        count ^= uint8Array[value * 4], count = count * count3 & const_Qt | count * value3 & const_ce, count = count << 15 | count >>> 17, count = count * count4 & const_Qt | count * value4 & const_ce, value & 1 ? h1 ^= count : h2 ^= count;
    }
    this.h1 = h1, this.h2 = h2;
  }
  hexdigest() {
    let h1 = this.h1,
      h2 = this.h2;
    return h1 ^= h2 >>> 1, h1 = h1 * 3981806797 & const_Qt | h1 * 36045 & const_ce, h2 = h2 * 4283543511 & const_Qt | ((h2 << 16 | h1 >>> 16) * 2950163797 & const_Qt) >>> 16, h1 ^= h2 >>> 1, h1 = h1 * 444984403 & const_Qt | h1 * 60499 & const_ce, h2 = h2 * 3301882366 & const_Qt | ((h2 << 16 | h1 >>> 16) * 3120437893 & const_Qt) >>> 16, h1 ^= h2 >>> 1, (h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0");
  }
}

const const_Es2 = Object.freeze({
  map: null,
  hash: "",
  transfer: void 0
});

class Class_Or {
  #t = !1;
  #e = null;
  #s = null;
  #i = new Map();
  onSetModified = null;
  onResetModified = null;
  onAnnotationEditor = null;
  getValue(arg, arg2) {
    const value = this.#i.get(arg);
    return value === void 0 ? arg2 : Object.assign(arg2, value);
  }
  getRawValue(arg) {
    return this.#i.get(arg);
  }
  remove(arg) {
    const value = this.#i.get(arg);
    value !== void 0 && (value instanceof Class_H && this.#s.delete(value.annotationElementId), this.#i.delete(arg), this.#i.size === 0 && this.resetModified(), !this.#i.values().some(item => item instanceof Class_H) && this.onAnnotationEditor?.(null));
  }
  setValue(arg, arg2) {
    const value = this.#i.get(arg);
    let value2 = !1;
    if (value !== void 0) for (const [item, item2] of Object.entries(arg2)) value[item] !== item2 && (value2 = !0, value[item] = item2);else value2 = !0, this.#i.set(arg, arg2);
    value2 && this.#r(), arg2 instanceof Class_H && ((this.#s ||= new Map()).set(arg2.annotationElementId, arg2), this.onAnnotationEditor?.(arg2.constructor._type));
  }
  has(arg) {
    return this.#i.has(arg);
  }
  get size() {
    return this.#i.size;
  }
  #r() {
    this.#t || (this.#t = !0, this.onSetModified?.());
  }
  resetModified() {
    this.#t && (this.#t = !1, this.onResetModified?.());
  }
  get print() {
    return new Class_ma(this);
  }
  get serializable() {
    if (this.#i.size === 0) return const_Es2;
    const map2 = new Map(),
      value = new Class_sr(),
      transfer = [],
      value2 = Object.create(null);
    let value3 = !1;
    for (const [item, item2] of this.#i) {
      const value4 = item2 instanceof Class_H ? item2.serialize(!1, value2) : item2;
      item2.page && (item2.pageIndex = item2.page._pageIndex, delete item2.page), value4 && (map2.set(item, value4), value.update(`${item}:${JSON.stringify(value4)}`), value3 ||= !!value4.bitmap);
    }
    if (value3) for (const item of map2.values()) item.bitmap && transfer.push(item.bitmap);
    return map2.size > 0 ? {
      map: map2,
      hash: value.hexdigest(),
      transfer
    } : const_Es2;
  }
  get editorStats() {
    let value = null;
    const map2 = new Map();
    let edited = 0,
      deleted = 0;
    for (const item of this.#i.values()) {
      if (!(item instanceof Class_H)) {
        item.popup && (item.popup.deleted ? deleted += 1 : edited += 1);
        continue;
      }
      item.isCommentDeleted ? deleted += 1 : item.hasEditedComment && (edited += 1);
      const telemetryFinalData = item.telemetryFinalData;
      if (!telemetryFinalData) continue;
      const {
        type
      } = telemetryFinalData;
      map2.getOrInsertComputed(type, () => Object.getPrototypeOf(item).constructor), value ||= Object.create(null);
      const value2 = value[type] ||= new Map();
      for (const [item2, item3] of Object.entries(telemetryFinalData)) {
        if (item2 === "type") continue;
        const orInsertComputed = value2.getOrInsertComputed(item2, makeMap);
        orInsertComputed.set(item3, (orInsertComputed.get(item3) ?? 0) + 1);
      }
    }
    if ((deleted > 0 || edited > 0) && (value ||= Object.create(null), value.comments = {
      deleted,
      edited
    }), !value) return null;
    for (const [item, item2] of map2) value[item] = item2.computeTelemetryFinalData(value[item]);
    return value;
  }
  resetModifiedIds() {
    this.#e = null;
  }
  updateEditor(arg, arg2) {
    const value = this.#s?.get(arg);
    return value ? (value.updateFromAnnotationLayer(arg2), !0) : !1;
  }
  getEditor(arg) {
    return this.#s?.get(arg) || null;
  }
  get modifiedIds() {
    if (this.#e) return this.#e;
    const list = [];
    if (this.#s) for (const item of this.#s.values()) item.serialize() && list.push(item.annotationElementId);
    let hash = "";
    if (list.length) {
      const value = new Class_sr();
      value.update(list.join(",")), hash = value.hexdigest();
    }
    return this.#e = {
      ids: new Set(list),
      hash
    };
  }
  [Symbol.iterator]() {
    return this.#i.entries();
  }
}

class Class_ma extends Class_Or {
  #t = const_Es2;
  constructor(arg) {
    super();
    const {
      serializable
    } = arg;
    if (serializable === const_Es2) return;
    const {
        map: map2,
        hash,
        transfer
      } = serializable,
      map3 = structuredClone(map2, transfer ? {
        transfer
      } : null);
    this.#t = {
      map: map3,
      hash,
      transfer: []
    };
  }
  get print() {
    fn_nt("Should not call PrintAnnotationStorage.print");
  }
  get serializable() {
    return this.#t;
  }
  get modifiedIds() {
    return shadow(this, "modifiedIds", {
      ids: new Set(),
      hash: ""
    });
  }
}

function fn_dc(arg) {
  if (arg instanceof URL) return arg;
  if (typeof arg == "string") {
    if (const_Yt) {
      if (/^[a-z][a-z0-9\-+.]+:/i.test(arg)) return new URL(arg);
      const builtinModule = process.getBuiltinModule("url");
      return new URL(builtinModule.pathToFileURL(arg));
    }
    const value = URL.parse(arg, window.location);
    if (value) return value;
  }
  throw new Error("Invalid PDF url data: either string or URL-object is expected in the url property.");
}

function fn_uc(arg) {
  if (const_Yt && typeof Buffer < "u" && arg instanceof Buffer) throw new Error("Please provide binary data as `Uint8Array`, rather than `Buffer`.");
  if (arg instanceof Uint8Array && arg.byteLength === arg.buffer.byteLength) return arg;
  if (typeof arg == "string") return fn_Ei(arg);
  if (arg instanceof ArrayBuffer || ArrayBuffer.isView(arg) || typeof arg == "object" && !isNaN(arg?.length)) return new Uint8Array(arg);
  throw new Error("Invalid PDF binary data: either TypedArray, string, or array-like object is expected in the data property.");
}

function fn_Bs2(arg) {
  if (typeof arg != "string") return null;
  if (arg.endsWith("/")) return arg;
  throw new Error(`Invalid factory url: "${arg}" must include trailing slash.`);
}

const fn_ir = arg => typeof arg == "object" && Number.isInteger(arg?.num) && arg.num >= 0 && Number.isInteger(arg?.gen) && arg.gen >= 0;

const fn_fc = arg => typeof arg == "object" && typeof arg?.name == "string";

export const isValidExplicitDest = fn_Kl.bind(null, fn_ir, fn_fc);

function fn_gc(arg, arg2) {
  const value = URL.parse(arg);
  if (!value?.origin || value.origin === "null") return !1;
  const uRL = new URL(arg2, value);
  return value.origin === uRL.origin;
}

function fn_va(arg) {
  if (!fn_gc(window.location, arg)) {
    const value = `await import("${new URL(arg, window.location).href}");`;
    return URL.createObjectURL(new Blob([value], {
      type: "text/javascript"
    }));
  }
  return arg;
}

class Class_mc {
  #t = new Map();
  #e = Promise.resolve();
  postMessage(arg, transfer) {
    const value = {
      data: structuredClone(arg, transfer ? {
        transfer
      } : null)
    };
    this.#e.then(() => {
      for (const [item] of this.#t) item.call(this, value);
    });
  }
  addEventListener(arg, arg2, arg3 = null) {
    let value = null;
    if (arg3?.signal instanceof AbortSignal) {
      const {
        signal
      } = arg3;
      if (signal.aborted) {
        fn_z("LoopbackPort - cannot use an `aborted` signal.");
        return;
      }
      const fn = () => this.removeEventListener(arg, arg2);
      value = () => signal.removeEventListener("abort", fn), signal.addEventListener("abort", fn);
    }
    this.#t.set(arg2, value);
  }
  removeEventListener(arg, arg2) {
    this.#t.get(arg2)?.(), this.#t.delete(arg2);
  }
  terminate() {
    for (const [, item] of this.#t) item?.();
    this.#t.clear();
  }
}

class Class_hn {
  #t = new Map();
  times = [];
  time(arg) {
    this.#t.has(arg) && fn_z(`Timer is already running for ${arg}`), this.#t.set(arg, Date.now());
  }
  timeEnd(name) {
    this.#t.has(name) || fn_z(`Timer has not been started for ${name}`), this.times.push({
      name,
      start: this.#t.get(name),
      end: Date.now()
    }), this.#t.delete(name);
  }
  toString() {
    const value = Math.max(...this.times.map(time => time.name.length));
    return this.times.map(time => `${time.name.padEnd(value)} ${time.end - time.start}ms
`).join("");
  }
}

const code = `
struct Uniforms {
  offsetX      : f32,
  offsetY      : f32,
  scaleX       : f32,
  scaleY       : f32,
  paddedWidth  : f32,
  paddedHeight : f32,
  borderSize   : f32,
  _pad         : f32,
};

@group(0) @binding(0) var<uniform> u : Uniforms;

struct VertexInput {
  @location(0) position : vec2<f32>,
  @location(1) color    : vec4<f32>,
};

struct VertexOutput {
  @builtin(position) position : vec4<f32>,
  @location(0)       color    : vec3<f32>,
};

@vertex
fn vs_main(in : VertexInput) -> VertexOutput {
  var out : VertexOutput;
  let cx = (in.position.x + u.offsetX) * u.scaleX;
  let cy = (in.position.y + u.offsetY) * u.scaleY;
  out.position = vec4<f32>(
    ((cx + u.borderSize) / u.paddedWidth) * 2.0 - 1.0,
    1.0 - ((cy + u.borderSize) / u.paddedHeight) * 2.0,
    0.0,
    1.0
  );
  out.color = in.color.rgb;
  return out;
}

@fragment
fn fs_main(in : VertexOutput) -> @location(0) vec4<f32> {
  return vec4<f32>(in.color, 1.0);
}
`;

class Class_yc {
  #t = null;
  #e = null;
  #s = null;
  #i = null;
  async #r() {
    if (!globalThis.navigator?.gpu) return !1;
    try {
      const value = await navigator.gpu.requestAdapter();
      return value ? (this.#i = navigator.gpu.getPreferredCanvasFormat(), this.#e = await value.requestDevice(), !0) : !1;
    } catch {
      return !1;
    }
  }
  init() {
    return this.#t ||= this.#r();
  }
  get isReady() {
    return this.#e !== null;
  }
  loadMeshShader() {
    if (!this.#e || this.#s) return;
    const module = this.#e.createShaderModule({
      code
    });
    this.#s = this.#e.createRenderPipeline({
      layout: "auto",
      vertex: {
        module,
        entryPoint: "vs_main",
        buffers: [{
          arrayStride: 8,
          attributes: [{
            shaderLocation: 0,
            offset: 0,
            format: "float32x2"
          }]
        }, {
          arrayStride: 4,
          attributes: [{
            shaderLocation: 1,
            offset: 0,
            format: "unorm8x4"
          }]
        }]
      },
      fragment: {
        module,
        entryPoint: "fs_main",
        targets: [{
          format: this.#i
        }]
      },
      primitive: {
        topology: "triangle-list"
      }
    });
  }
  draw(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8) {
    this.loadMeshShader();
    const device = this.#e,
      {
        offsetX,
        offsetY,
        scaleX,
        scaleY
      } = arg4,
      buffer = device.createBuffer({
        size: Math.max(arg.byteLength, 4),
        usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
      });
    arg.byteLength > 0 && device.queue.writeBuffer(buffer, 0, arg);
    const buffer2 = device.createBuffer({
      size: Math.max(arg2.byteLength, 4),
      usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
    });
    arg2.byteLength > 0 && device.queue.writeBuffer(buffer2, 0, arg2);
    const buffer3 = device.createBuffer({
      size: 32,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
    });
    device.queue.writeBuffer(buffer3, 0, new Float32Array([offsetX, offsetY, scaleX, scaleY, arg6, arg7, arg8, 0]));
    const bindGroup = device.createBindGroup({
        layout: this.#s.getBindGroupLayout(0),
        entries: [{
          binding: 0,
          resource: {
            buffer: buffer3
          }
        }]
      }),
      offscreenCanvas = new OffscreenCanvas(arg6, arg7),
      context = offscreenCanvas.getContext("webgpu");
    context.configure({
      device,
      format: this.#i,
      alphaMode: arg5 ? "opaque" : "premultiplied"
    });
    const clearValue = arg5 ? {
        r: arg5[0] / 255,
        g: arg5[1] / 255,
        b: arg5[2] / 255,
        a: 1
      } : {
        r: 0,
        g: 0,
        b: 0,
        a: 0
      },
      commandEncoder = device.createCommandEncoder(),
      value = commandEncoder.beginRenderPass({
        colorAttachments: [{
          view: context.getCurrentTexture().createView(),
          clearValue,
          loadOp: "clear",
          storeOp: "store"
        }]
      });
    return arg3 > 0 && (value.setPipeline(this.#s), value.setBindGroup(0, bindGroup), value.setVertexBuffer(0, buffer), value.setVertexBuffer(1, buffer2), value.draw(arg3)), value.end(), device.queue.submit([commandEncoder.finish()]), buffer.destroy(), buffer2.destroy(), buffer3.destroy(), offscreenCanvas.transferToImageBitmap();
  }
}

const const_xi2 = new Class_yc();

function fn_ya() {
  return const_xi2.init();
}

function fn_ba() {
  return const_xi2.isReady;
}

function fn_bc() {
  const_xi2.loadMeshShader();
}

function fn_wc(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8) {
  return const_xi2.draw(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8);
}

const_Sl2();

const const_Us = {
  DATA: 1,
  ERROR: 2
};

const const_St = {
  CANCEL: 1,
  CANCEL_COMPLETE: 2,
  CLOSE: 3,
  ENQUEUE: 4,
  ERROR: 5,
  PULL: 6,
  PULL_COMPLETE: 7,
  START_COMPLETE: 8
};

function fn_dn() {}

function fn_St(arg) {
  if (arg instanceof AbortException || arg instanceof InvalidPDFException || arg instanceof PasswordException || arg instanceof ResponseException || arg instanceof Class_Ns) return arg;
  if (typeof arg != "object" || arg === null) return new Class_Ns(String(arg), String(arg));
  switch (arg.name) {
    case "AbortException":
      return new AbortException(arg.message);
    case "InvalidPDFException":
      return new InvalidPDFException(arg.message);
    case "PasswordException":
      return new PasswordException(arg.message, arg.code);
    case "ResponseException":
      return new ResponseException(arg.message, arg.status, arg.missing);
    case "UnknownErrorException":
      return new Class_Ns(arg.message, arg.details);
  }
  return new Class_Ns(arg.message, arg.toString());
}

class Class_xe {
  #t = new Map();
  #e = new Map();
  #s = 1;
  #i;
  #r = new AbortController();
  #n;
  #a = new Map();
  #o = 1;
  #l = new Map();
  #c;
  constructor(arg, arg2, arg3) {
    this.#n = arg, this.#c = arg2, this.#i = arg3, arg3.addEventListener("message", this.#u.bind(this), {
      signal: this.#r.signal
    });
  }
  #u({
    data
  }) {
    if (data.targetName !== this.#n) return;
    if (data.stream) {
      this.#f(data);
      return;
    }
    if (data.callback) {
      const {
          callbackId,
          callback
        } = data,
        value2 = this.#e.get(callbackId);
      if (!value2) throw new Error(`Cannot resolve callback ${callbackId}`);
      if (this.#e.delete(callbackId), callback === const_Us.DATA) value2.resolve(data.data);else if (callback === const_Us.ERROR) value2.reject(fn_St(data.reason));else throw new Error("Unexpected callback case");
      return;
    }
    const value = this.#t.get(data.action);
    if (!value) throw new Error(`Unknown action from worker: ${data.action}`);
    if (data.callbackId) {
      const sourceName = this.#n,
        targetName = data.sourceName,
        value2 = this.#i;
      Promise.try(value, data.data).then(data2 => {
        value2.postMessage({
          sourceName,
          targetName,
          callback: const_Us.DATA,
          callbackId: data.callbackId,
          data: data2
        });
      }).catch(error => {
        value2.postMessage({
          sourceName,
          targetName,
          callback: const_Us.ERROR,
          callbackId: data.callbackId,
          reason: fn_St(error)
        });
      });
      return;
    }
    if (data.streamId) {
      this.#h(data);
      return;
    }
    value(data.data);
  }
  on(arg, arg2) {
    const value = this.#t;
    if (value.has(arg)) throw new Error(`There is already a "${arg}" handler.`);
    value.set(arg, arg2);
  }
  send(action, data, arg) {
    this.#i.postMessage({
      sourceName: this.#n,
      targetName: this.#c,
      action,
      data
    }, arg);
  }
  sendWithPromise(action, data, arg) {
    const callbackId = this.#s++,
      value = Promise.withResolvers();
    this.#e.set(callbackId, value);
    try {
      this.#i.postMessage({
        sourceName: this.#n,
        targetName: this.#c,
        action,
        callbackId,
        data
      }, arg);
    } catch (error) {
      value.reject(error);
    }
    return value.promise;
  }
  sendWithStream(action, data, arg, arg2) {
    const streamId = this.#o++,
      sourceName = this.#n,
      targetName = this.#c,
      value = this.#i;
    return new ReadableStream({
      start: controller => {
        const startCall = Promise.withResolvers();
        return this.#a.set(streamId, {
          controller,
          startCall,
          pullCall: null,
          cancelCall: null,
          isClosed: !1
        }), value.postMessage({
          sourceName,
          targetName,
          action,
          streamId,
          data,
          desiredSize: controller.desiredSize
        }, arg2), startCall.promise;
      },
      pull: arg3 => {
        const pullCall = Promise.withResolvers();
        return this.#a.get(streamId).pullCall = pullCall, value.postMessage({
          sourceName,
          targetName,
          stream: const_St.PULL,
          streamId,
          desiredSize: arg3.desiredSize
        }), pullCall.promise;
      },
      cancel: arg3 => {
        fn__t(arg3 instanceof Error, "cancel must have a valid reason");
        const cancelCall = Promise.withResolvers();
        return this.#a.get(streamId).cancelCall = cancelCall, this.#a.get(streamId).isClosed = !0, value.postMessage({
          sourceName,
          targetName,
          stream: const_St.CANCEL,
          streamId,
          reason: fn_St(arg3)
        }), cancelCall.promise;
      }
    }, arg);
  }
  #h(arg) {
    const streamId = arg.streamId,
      sourceName = this.#n,
      targetName = arg.sourceName,
      value = this.#i,
      value2 = this.#l,
      value3 = this.#t.get(arg.action),
      value4 = {
        enqueue(chunk, desiredSize = 1, arg2) {
          if (this.isCancelled) return;
          const desiredSize2 = this.desiredSize;
          this.desiredSize -= desiredSize, desiredSize2 > 0 && this.desiredSize <= 0 && (this.sinkCapability = Promise.withResolvers(), this.ready = this.sinkCapability.promise), value.postMessage({
            sourceName,
            targetName,
            stream: const_St.ENQUEUE,
            streamId,
            chunk
          }, arg2);
        },
        close() {
          this.isCancelled || (this.isCancelled = !0, value.postMessage({
            sourceName,
            targetName,
            stream: const_St.CLOSE,
            streamId
          }), value2.delete(streamId));
        },
        error(arg2) {
          this.isCancelled || (this.isCancelled = !0, value.postMessage({
            sourceName,
            targetName,
            stream: const_St.ERROR,
            streamId,
            reason: fn_St(arg2)
          }));
        },
        sinkCapability: Promise.withResolvers(),
        onPull: null,
        onCancel: null,
        isCancelled: !1,
        desiredSize: arg.desiredSize,
        ready: null
      };
    value4.sinkCapability.resolve(), value4.ready = value4.sinkCapability.promise, value2.set(streamId, value4), Promise.try(value3, arg.data, value4).then(() => {
      value.postMessage({
        sourceName,
        targetName,
        stream: const_St.START_COMPLETE,
        streamId,
        success: !0
      });
    }, result => {
      value.postMessage({
        sourceName,
        targetName,
        stream: const_St.START_COMPLETE,
        streamId,
        reason: fn_St(result)
      });
    });
  }
  #f(arg) {
    const streamId = arg.streamId,
      sourceName = this.#n,
      targetName = arg.sourceName,
      value = this.#i,
      value2 = this.#a.get(streamId),
      value3 = this.#l.get(streamId);
    switch (arg.stream) {
      case const_St.START_COMPLETE:
        arg.success ? value2.startCall.resolve() : value2.startCall.reject(fn_St(arg.reason));
        break;
      case const_St.PULL_COMPLETE:
        arg.success ? value2.pullCall.resolve() : value2.pullCall.reject(fn_St(arg.reason));
        break;
      case const_St.PULL:
        if (!value3) {
          value.postMessage({
            sourceName,
            targetName,
            stream: const_St.PULL_COMPLETE,
            streamId,
            success: !0
          });
          break;
        }
        value3.desiredSize <= 0 && arg.desiredSize > 0 && value3.sinkCapability.resolve(), value3.desiredSize = arg.desiredSize, Promise.try(value3.onPull || fn_dn).then(() => {
          value.postMessage({
            sourceName,
            targetName,
            stream: const_St.PULL_COMPLETE,
            streamId,
            success: !0
          });
        }, result => {
          value.postMessage({
            sourceName,
            targetName,
            stream: const_St.PULL_COMPLETE,
            streamId,
            reason: fn_St(result)
          });
        });
        break;
      case const_St.ENQUEUE:
        if (fn__t(value2, "enqueue should have stream controller"), value2.isClosed) break;
        value2.controller.enqueue(arg.chunk);
        break;
      case const_St.CLOSE:
        if (fn__t(value2, "close should have stream controller"), value2.isClosed) break;
        value2.isClosed = !0, value2.controller.close(), this.#p(value2, streamId);
        break;
      case const_St.ERROR:
        fn__t(value2, "error should have stream controller"), value2.controller.error(fn_St(arg.reason)), this.#p(value2, streamId);
        break;
      case const_St.CANCEL_COMPLETE:
        arg.success ? value2.cancelCall.resolve() : value2.cancelCall.reject(fn_St(arg.reason)), this.#p(value2, streamId);
        break;
      case const_St.CANCEL:
        if (!value3) break;
        const value4 = fn_St(arg.reason);
        Promise.try(value3.onCancel || fn_dn, value4).then(() => {
          value.postMessage({
            sourceName,
            targetName,
            stream: const_St.CANCEL_COMPLETE,
            streamId,
            success: !0
          });
        }, result => {
          value.postMessage({
            sourceName,
            targetName,
            stream: const_St.CANCEL_COMPLETE,
            streamId,
            reason: fn_St(result)
          });
        }), value3.sinkCapability.reject(value4), value3.isCancelled = !0, this.#l.delete(streamId);
        break;
      default:
        throw new Error("Unexpected stream case");
    }
  }
  async #p(arg, arg2) {
    await Promise.allSettled([arg.startCall?.promise, arg.pullCall?.promise, arg.cancelCall?.promise]), this.#a.delete(arg2);
  }
  destroy() {
    this.#r?.abort(), this.#r = null;
  }
  get destroyed() {
    return !this.#r;
  }
}

class Class_wa {
  #t = Object.freeze({
    cMapUrl: "CMap",
    standardFontDataUrl: "font",
    wasmUrl: "wasm"
  });
  constructor({
    cMapUrl = null,
    standardFontDataUrl = null,
    wasmUrl = null
  }) {
    this.cMapUrl = cMapUrl, this.standardFontDataUrl = standardFontDataUrl, this.wasmUrl = wasmUrl;
  }
  async fetch({
    kind,
    filename
  }) {
    switch (kind) {
      case "cMapUrl":
      case "standardFontDataUrl":
      case "wasmUrl":
        break;
      default:
        fn_nt(`Not implemented: ${kind}`);
    }
    const value = this[kind];
    if (!value) throw new Error(`Ensure that the \`${kind}\` API parameter is provided.`);
    const value2 = `${value}${filename}`;
    return this._fetch(value2, kind).catch(error => {
      throw new Error(`Unable to load ${this.#t[kind]} data at: ${value2}`);
    });
  }
  async _fetch(arg, arg2) {
    fn_nt("Abstract method `_fetch` called.");
  }
}

class Class_un extends Class_wa {
  async _fetch(arg, arg2) {
    const value = arg2 === "cMapUrl" && !arg.endsWith(".bcmap") ? "text" : "bytes",
      data = await fetchData(arg, value);
    return data instanceof Uint8Array ? data : fn_Ei(data);
  }
}

class Class__a {
  #t = !1;
  constructor({
    enableHWA = !1
  }) {
    this.#t = enableHWA;
  }
  create(arg, arg2) {
    if (arg <= 0 || arg2 <= 0) throw new Error("Invalid canvas size");
    const canvas = this._createCanvas(arg, arg2);
    return {
      canvas,
      context: canvas.getContext("2d", {
        willReadFrequently: !this.#t
      })
    };
  }
  reset({
    canvas
  }, width, height) {
    if (!canvas) throw new Error("Canvas is not specified");
    if (width <= 0 || height <= 0) throw new Error("Invalid canvas size");
    canvas.width = width, canvas.height = height;
  }
  destroy(arg) {
    const {
      canvas
    } = arg;
    if (!canvas) throw new Error("Canvas is not specified");
    canvas.width = canvas.height = 0, arg.canvas = null, arg.context = null;
  }
  getNoAlphaContext(arg) {
    return arg.getContext("2d", {
      alpha: !1,
      willReadFrequently: !this.#t
    });
  }
  _createCanvas(arg, arg2) {
    fn_nt("Abstract method `_createCanvas` called.");
  }
}

class Class_Aa {
  addFilter(arg) {
    return "none";
  }
  addHCMFilter(arg, arg2) {
    return "none";
  }
  addAlphaFilter(arg) {
    return "none";
  }
  addLuminosityFilter(arg) {
    return "none";
  }
  addKnockoutFilter(arg = 0) {
    return "none";
  }
  addHighlightHCMFilter(arg, arg2, arg3, arg4, arg5) {
    return "none";
  }
  addSelectionHCMFilter(arg, arg2) {
    return "none";
  }
  addSelectionFilter() {
    return "none";
  }
  createSelectionStyle(arg = null) {
    return null;
  }
  destroy(arg = !1) {}
}

if (const_Yt) {
  let value;
  try {
    const require = process.getBuiltinModule("module").createRequire(import.meta.url);
    try {
      value = require("@napi-rs/canvas");
    } catch (error) {
      fn_z(`Cannot load "@napi-rs/canvas" package: "${error}".`);
    }
  } catch (error) {
    fn_z(`Cannot access the \`require\` function: "${error}".`);
  }
  globalThis.DOMMatrix || (value?.DOMMatrix ? globalThis.DOMMatrix = value.DOMMatrix : fn_z("Cannot polyfill `DOMMatrix`, rendering may be broken.")), globalThis.Path2D || (value?.Path2D ? globalThis.Path2D = value.Path2D : fn_z("Cannot polyfill `Path2D`, rendering may be broken.")), globalThis.navigator?.language || (globalThis.navigator = {
    language: "en-US",
    platform: "",
    userAgent: ""
  });
}

async function fn__c(arg) {
  const file = await process.getBuiltinModule("fs/promises").readFile(arg);
  return new Uint8Array(file);
}

class Class_Ac2 extends Class_Aa {}

class Class_Sc extends Class__a {
  _createCanvas(arg, arg2) {
    return process.getBuiltinModule("module").createRequire(import.meta.url)("@napi-rs/canvas").createCanvas(arg, arg2);
  }
}

class Class_Ec extends Class_wa {
  async _fetch(arg, arg2) {
    return fn__c(arg);
  }
}

const_fl();

const forcedDependencyText = "__forcedDependency";

const {
  floor,
  ceil
} = Math;

function fn_gn2(arg, arg2, arg3, arg4, arg5, arg6) {
  arg[arg2 * 4 + 0] = Math.min(arg[arg2 * 4 + 0], arg3), arg[arg2 * 4 + 1] = Math.min(arg[arg2 * 4 + 1], arg4), arg[arg2 * 4 + 2] = Math.max(arg[arg2 * 4 + 2], arg5), arg[arg2 * 4 + 3] = Math.max(arg[arg2 * 4 + 3], arg6);
}

function fn_Tc(arg, arg2, arg3, arg4, arg5) {
  let value;
  arg ? (arg < 0 && (value = arg5[0], arg5[0] = arg5[2], arg5[2] = value), arg5[0] *= arg, arg5[2] *= arg, arg2 < 0 && (value = arg5[1], arg5[1] = arg5[3], arg5[3] = value), arg5[1] *= arg2, arg5[3] *= arg2) : arg5.fill(0), arg5[0] += arg3, arg5[1] += arg4, arg5[2] += arg3, arg5[3] += arg4;
}

const const_rr = new Uint32Array(new Uint8Array([255, 255, 0, 0]).buffer)[0];

class Class_Ci {
  #t;
  #e;
  constructor(arg, arg2) {
    this.#t = arg, this.#e = arg2;
  }
  static fromBuffer(arg) {
    return new Class_Ci(new Uint32Array(arg), new Uint8ClampedArray(arg));
  }
  get buffer() {
    return this.#t.buffer;
  }
  get length() {
    return this.#t.length;
  }
  isEmpty(arg) {
    return this.#t[arg] === const_rr;
  }
  minX(arg) {
    return this.#e[arg * 4 + 0] / 256;
  }
  minY(arg) {
    return this.#e[arg * 4 + 1] / 256;
  }
  maxX(arg) {
    return (this.#e[arg * 4 + 2] + 1) / 256;
  }
  maxY(arg) {
    return (this.#e[arg * 4 + 3] + 1) / 256;
  }
}

const fn_mn2 = (arg, arg2) => arg?.getOrInsertComputed(arg2, () => ({
  dependencies: new Set(),
  isRenderingOperation: !1
}));

class Class_xc {
  #t = [[1, 0, 0, 1, 0, 0]];
  #e = [-1 / 0, -1 / 0, 1 / 0, 1 / 0];
  #s = new Float64Array(const_ue);
  _pendingBBoxIdx = -1;
  #i;
  #r;
  #n;
  #a;
  _savesStack = [];
  _markedContentStack = [];
  constructor(arg, arg2) {
    this.#i = arg.width, this.#r = arg.height, this.#o(arg2);
  }
  growOperationsCount(arg) {
    arg >= this.#a.length && this.#o(arg, this.#a);
  }
  #o(arg, arg2) {
    const arrayBuffer = new ArrayBuffer(arg * 4);
    this.#n = new Uint8ClampedArray(arrayBuffer), this.#a = new Uint32Array(arrayBuffer), arg2 && arg2.length > 0 ? (this.#a.set(arg2), this.#a.fill(const_rr, arg2.length)) : this.#a.fill(const_rr);
  }
  get clipBox() {
    return this.#e;
  }
  save(arg) {
    return this.#e = {
      __proto__: this.#e
    }, this._savesStack.push(arg), this;
  }
  restore(arg, arg2) {
    const prototypeOf = Object.getPrototypeOf(this.#e);
    if (prototypeOf === null) return this;
    this.#e = prototypeOf;
    const value = this._savesStack.pop();
    return value !== void 0 && (arg2?.(value, arg), this.#a[arg] = this.#a[value]), this;
  }
  recordOpenMarker(arg) {
    return this._savesStack.push(arg), this;
  }
  getOpenMarker() {
    return this._savesStack.length === 0 ? null : this._savesStack.at(-1);
  }
  recordCloseMarker(arg, arg2) {
    const value = this._savesStack.pop();
    return value !== void 0 && (arg2?.(value, arg), this.#a[arg] = this.#a[value]), this;
  }
  beginMarkedContent(arg) {
    return this._markedContentStack.push(arg), this;
  }
  endMarkedContent(arg, arg2) {
    const value = this._markedContentStack.pop();
    return value !== void 0 && (arg2?.(value, arg), this.#a[arg] = this.#a[value]), this;
  }
  pushBaseTransform(arg) {
    return this.#t.push(Util.multiplyByDOMMatrix(this.#t.at(-1), arg.getTransform())), this;
  }
  popBaseTransform() {
    return this.#t.length > 1 && this.#t.pop(), this;
  }
  resetBBox(_pendingBBoxIdx) {
    return this._pendingBBoxIdx !== _pendingBBoxIdx && (this._pendingBBoxIdx = _pendingBBoxIdx, this.#s.set(const_ue, 0)), this;
  }
  recordClipBox(arg, arg2, arg3, arg4, arg5, arg6) {
    const value = Util.multiplyByDOMMatrix(this.#t.at(-1), arg2.getTransform()),
      value2 = const_ue.slice();
    Util.axialAlignedBoundingBox([arg3, arg5, arg4, arg6], value, value2);
    const value3 = Util.intersect(this.#e, value2);
    return value3 ? (this.#e[0] = value3[0], this.#e[1] = value3[1], this.#e[2] = value3[2], this.#e[3] = value3[3]) : (this.#e[0] = this.#e[1] = 1 / 0, this.#e[2] = this.#e[3] = -1 / 0), this;
  }
  recordBBox(arg, arg2, arg3, arg4, arg5, arg6) {
    const value = this.#e;
    if (value[0] === 1 / 0) return this;
    const value2 = Util.multiplyByDOMMatrix(this.#t.at(-1), arg2.getTransform());
    if (value[0] === -1 / 0) return Util.axialAlignedBoundingBox([arg3, arg5, arg4, arg6], value2, this.#s), this;
    const value3 = const_ue.slice();
    return Util.axialAlignedBoundingBox([arg3, arg5, arg4, arg6], value2, value3), this.#s[0] = MathClamp(value3[0], value[0], this.#s[0]), this.#s[1] = MathClamp(value3[1], value[1], this.#s[1]), this.#s[2] = MathClamp(value3[2], this.#s[2], value[2]), this.#s[3] = MathClamp(value3[3], this.#s[3], value[3]), this;
  }
  recordFullPageBBox(arg) {
    return this.#s[0] = Math.max(0, this.#e[0]), this.#s[1] = Math.max(0, this.#e[1]), this.#s[2] = Math.min(this.#i, this.#e[2]), this.#s[3] = Math.min(this.#r, this.#e[3]), this;
  }
  recordOperation(arg, arg2 = !1, arg3) {
    if (this._pendingBBoxIdx !== arg) return this;
    const value = floor(this.#s[0] * 256 / this.#i),
      value2 = floor(this.#s[1] * 256 / this.#r),
      value3 = ceil(this.#s[2] * 256 / this.#i),
      value4 = ceil(this.#s[3] * 256 / this.#r);
    if (fn_gn2(this.#n, arg, value, value2, value3, value4), arg3) for (const item of arg3) for (const item2 of item) item2 !== arg && fn_gn2(this.#n, item2, value, value2, value3, value4);
    return arg2 || (this._pendingBBoxIdx = -1), this;
  }
  bboxToClipBoxDropOperation(arg) {
    return this._pendingBBoxIdx === arg && (this._pendingBBoxIdx = -1, this.#e[0] = Math.max(this.#e[0], this.#s[0]), this.#e[1] = Math.max(this.#e[1], this.#s[1]), this.#e[2] = Math.min(this.#e[2], this.#s[2]), this.#e[3] = Math.min(this.#e[3], this.#s[3])), this;
  }
  take() {
    return new Class_Ci(this.#a, this.#n);
  }
  takeDebugMetadata() {
    throw new Error("Unreachable");
  }
  recordSimpleData(arg, arg2) {
    return this;
  }
  recordIncrementalData(arg, arg2) {
    return this;
  }
  resetIncrementalData(arg, arg2) {
    return this;
  }
  recordNamedData(arg, arg2) {
    return this;
  }
  recordSimpleDataFromNamed(arg, arg2, arg3) {
    return this;
  }
  recordFutureForcedDependency(arg, arg2) {
    return this;
  }
  inheritSimpleDataAsFutureForcedDependencies(arg) {
    return this;
  }
  inheritPendingDependenciesAsFutureForcedDependencies() {
    return this;
  }
  recordCharacterBBox(arg, arg2, arg3, arg4 = 1, arg5 = 0, arg6 = 0, arg7) {
    return this;
  }
  getSimpleIndex(arg) {}
  recordDependencies(arg, arg2) {
    return this;
  }
  recordNamedDependency(arg, arg2) {
    return this;
  }
  recordShowTextOperation(arg, arg2 = !1) {
    return this;
  }
}

class Class_Cc2 {
  #t = {
    __proto__: null
  };
  #e = {
    __proto__: null,
    transform: [],
    moveText: [],
    sameLineText: [],
    [forcedDependencyText]: []
  };
  #s = new Map();
  #i = new Set();
  #r = new Map();
  #n;
  #a;
  #o;
  constructor(arg, arg2 = !1) {
    this.#o = arg, arg2 && (this.#n = new Map(), this.#a = (arg3, arg4) => {
      fn_mn2(this.#n, arg4).dependencies.add(arg3);
    });
  }
  get clipBox() {
    return this.#o.clipBox;
  }
  growOperationsCount(arg) {
    this.#o.growOperationsCount(arg);
  }
  save(arg) {
    return this.#t = {
      __proto__: this.#t
    }, this.#e = {
      __proto__: this.#e,
      transform: {
        __proto__: this.#e.transform
      },
      moveText: {
        __proto__: this.#e.moveText
      },
      sameLineText: {
        __proto__: this.#e.sameLineText
      },
      [forcedDependencyText]: {
        __proto__: this.#e[forcedDependencyText]
      }
    }, this.#o.save(arg), this;
  }
  restore(arg) {
    this.#o.restore(arg, this.#a);
    const prototypeOf = Object.getPrototypeOf(this.#t);
    return prototypeOf === null ? this : (this.#t = prototypeOf, this.#e = Object.getPrototypeOf(this.#e), this);
  }
  recordOpenMarker(arg) {
    return this.#o.recordOpenMarker(arg, this.#a), this;
  }
  getOpenMarker() {
    return this.#o.getOpenMarker();
  }
  recordCloseMarker(arg) {
    return this.#o.recordCloseMarker(arg, this.#a), this;
  }
  beginMarkedContent(arg) {
    return this.#o.beginMarkedContent(arg), this;
  }
  endMarkedContent(arg) {
    return this.#o.endMarkedContent(arg, this.#a), this;
  }
  pushBaseTransform(arg) {
    return this.#o.pushBaseTransform(arg), this;
  }
  popBaseTransform() {
    return this.#o.popBaseTransform(), this;
  }
  recordSimpleData(arg, arg2) {
    return this.#t[arg] = arg2, this;
  }
  recordIncrementalData(arg, arg2) {
    return this.#e[arg].push(arg2), this;
  }
  resetIncrementalData(arg, arg2) {
    return this.#e[arg].length = 0, this;
  }
  recordNamedData(arg, arg2) {
    return this.#s.set(arg, arg2), this;
  }
  recordSimpleDataFromNamed(arg, arg2, arg3) {
    this.#t[arg] = this.#s.get(arg2) ?? arg3;
  }
  recordFutureForcedDependency(arg, arg2) {
    return this.recordIncrementalData(forcedDependencyText, arg2), this;
  }
  inheritSimpleDataAsFutureForcedDependencies(arg) {
    for (const item of arg) item in this.#t && this.recordFutureForcedDependency(item, this.#t[item]);
    return this;
  }
  inheritPendingDependenciesAsFutureForcedDependencies() {
    for (const item of this.#i) this.recordFutureForcedDependency(forcedDependencyText, item);
    return this;
  }
  resetBBox(arg) {
    return this.#o.resetBBox(arg), this;
  }
  recordClipBox(arg, arg2, arg3, arg4, arg5, arg6) {
    return this.#o.recordClipBox(arg, arg2, arg3, arg4, arg5, arg6), this;
  }
  recordBBox(arg, arg2, arg3, arg4, arg5, arg6) {
    return this.#o.recordBBox(arg, arg2, arg3, arg4, arg5, arg6), this;
  }
  recordCharacterBBox(arg, arg2, arg3, arg4 = 1, arg5 = 0, arg6 = 0, arg7) {
    const bbox = arg3.bbox;
    let value, value2;
    if (bbox && (value = bbox[2] !== bbox[0] && bbox[3] !== bbox[1] && this.#r.get(arg3), value !== !1 && (value2 = [0, 0, 0, 0], Util.axialAlignedBoundingBox(bbox, arg3.fontMatrix, value2), (arg4 !== 1 || arg5 !== 0 || arg6 !== 0) && fn_Tc(arg4, -arg4, arg5, arg6, value2), value))) return this.recordBBox(arg, arg2, value2[0], value2[2], value2[1], value2[3]);
    if (!arg7) return this.recordFullPageBBox(arg);
    const value3 = arg7();
    return bbox && value2 && value === void 0 && (value = value2[0] <= arg5 - value3.actualBoundingBoxLeft && value2[2] >= arg5 + value3.actualBoundingBoxRight && value2[1] <= arg6 - value3.actualBoundingBoxAscent && value2[3] >= arg6 + value3.actualBoundingBoxDescent, this.#r.set(arg3, value), value) ? this.recordBBox(arg, arg2, value2[0], value2[2], value2[1], value2[3]) : this.recordBBox(arg, arg2, arg5 - value3.actualBoundingBoxLeft, arg5 + value3.actualBoundingBoxRight, arg6 - value3.actualBoundingBoxAscent, arg6 + value3.actualBoundingBoxDescent);
  }
  recordFullPageBBox(arg) {
    return this.#o.recordFullPageBBox(arg), this;
  }
  getSimpleIndex(arg) {
    return this.#t[arg];
  }
  recordDependencies(arg, arg2) {
    const value = this.#i,
      value2 = this.#t,
      value3 = this.#e;
    for (const item of arg2) item in this.#t ? value.add(value2[item]) : item in value3 && value3[item].forEach(value.add, value);
    return this;
  }
  recordNamedDependency(arg, arg2) {
    return this.#s.has(arg2) && this.#i.add(this.#s.get(arg2)), this;
  }
  recordOperation(arg, arg2 = !1) {
    if (this.recordDependencies(arg, [forcedDependencyText]), this.#n) {
      const value2 = fn_mn2(this.#n, arg),
        {
          dependencies
        } = value2;
      this.#i.forEach(dependencies.add, dependencies), this.#o._savesStack.forEach(dependencies.add, dependencies), this.#o._markedContentStack.forEach(dependencies.add, dependencies), dependencies.delete(arg), value2.isRenderingOperation = !0;
    }
    const value = !arg2 && arg === this.#o._pendingBBoxIdx;
    return this.#o.recordOperation(arg, arg2, [this.#i, this.#o._savesStack, this.#o._markedContentStack]), value && this.#i.clear(), this;
  }
  recordShowTextOperation(arg, arg2 = !1) {
    const value = Array.from(this.#i);
    this.recordOperation(arg, arg2), this.recordIncrementalData("sameLineText", arg);
    for (const item of value) this.recordIncrementalData("sameLineText", item);
    return this;
  }
  bboxToClipBoxDropOperation(arg, arg2 = !1) {
    const value = !arg2 && arg === this.#o._pendingBBoxIdx;
    return this.#o.bboxToClipBoxDropOperation(arg), value && this.#i.clear(), this;
  }
  take() {
    return this.#r.clear(), this.#o.take();
  }
  takeDebugMetadata() {
    return this.#n;
  }
}

class Class_Ts {
  #t;
  #e;
  #s;
  #i = 0;
  #r = 0;
  constructor(arg, arg2, arg3) {
    if (arg instanceof Class_Ts && arg.#s === !!arg3) return arg;
    this.#t = arg, this.#e = arg2, this.#s = !!arg3;
  }
  get clipBox() {
    return this.#t.clipBox;
  }
  growOperationsCount() {
    throw new Error("Unreachable");
  }
  save(arg) {
    return this.#r++, this.#t.save(this.#e), this;
  }
  restore(arg) {
    return this.#r > 0 && (this.#t.restore(this.#e), this.#r--), this;
  }
  recordOpenMarker(arg) {
    return this.#i++, this;
  }
  getOpenMarker() {
    return this.#i > 0 ? this.#e : this.#t.getOpenMarker();
  }
  recordCloseMarker(arg) {
    return this.#i--, this;
  }
  beginMarkedContent(arg) {
    return this;
  }
  endMarkedContent(arg) {
    return this;
  }
  pushBaseTransform(arg) {
    return this.#t.pushBaseTransform(arg), this;
  }
  popBaseTransform() {
    return this.#t.popBaseTransform(), this;
  }
  recordSimpleData(arg, arg2) {
    return this.#t.recordSimpleData(arg, this.#e), this;
  }
  recordIncrementalData(arg, arg2) {
    return this.#t.recordIncrementalData(arg, this.#e), this;
  }
  resetIncrementalData(arg, arg2) {
    return this.#t.resetIncrementalData(arg, this.#e), this;
  }
  recordNamedData(arg, arg2) {
    return this;
  }
  recordSimpleDataFromNamed(arg, arg2, arg3) {
    return this.#t.recordSimpleDataFromNamed(arg, arg2, this.#e), this;
  }
  recordFutureForcedDependency(arg, arg2) {
    return this.#t.recordFutureForcedDependency(arg, this.#e), this;
  }
  inheritSimpleDataAsFutureForcedDependencies(arg) {
    return this.#t.inheritSimpleDataAsFutureForcedDependencies(arg), this;
  }
  inheritPendingDependenciesAsFutureForcedDependencies() {
    return this.#t.inheritPendingDependenciesAsFutureForcedDependencies(), this;
  }
  resetBBox(arg) {
    return this.#s || this.#t.resetBBox(this.#e), this;
  }
  recordClipBox(arg, arg2, arg3, arg4, arg5, arg6) {
    return this.#s || this.#t.recordClipBox(this.#e, arg2, arg3, arg4, arg5, arg6), this;
  }
  recordBBox(arg, arg2, arg3, arg4, arg5, arg6) {
    return this.#s || this.#t.recordBBox(this.#e, arg2, arg3, arg4, arg5, arg6), this;
  }
  recordCharacterBBox(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
    return this.#s || this.#t.recordCharacterBBox(this.#e, arg2, arg3, arg4, arg5, arg6, arg7), this;
  }
  recordFullPageBBox(arg) {
    return this.#s || this.#t.recordFullPageBBox(this.#e), this;
  }
  getSimpleIndex(arg) {
    return this.#t.getSimpleIndex(arg);
  }
  recordDependencies(arg, arg2) {
    return this.#t.recordDependencies(this.#e, arg2), this;
  }
  recordNamedDependency(arg, arg2) {
    return this.#t.recordNamedDependency(this.#e, arg2), this;
  }
  recordOperation(arg) {
    return this.#t.recordOperation(this.#e, !0), this;
  }
  recordShowTextOperation(arg) {
    return this.#t.recordShowTextOperation(this.#e, !0), this;
  }
  bboxToClipBoxDropOperation(arg) {
    return this.#s || this.#t.bboxToClipBoxDropOperation(this.#e, !0), this;
  }
  take() {
    throw new Error("Unreachable");
  }
  takeDebugMetadata() {
    throw new Error("Unreachable");
  }
}

const const_Zt2 = {
  stroke: ["path", "transform", "filter", "strokeColor", "strokeAlpha", "lineWidth", "lineCap", "lineJoin", "miterLimit", "dash"],
  fill: ["path", "transform", "filter", "fillColor", "fillAlpha", "globalCompositeOperation", "SMask"],
  imageXObject: ["transform", "SMask", "filter", "fillAlpha", "strokeAlpha", "globalCompositeOperation"],
  rawFillPath: ["filter", "fillColor", "fillAlpha"],
  showText: ["transform", "leading", "charSpacing", "wordSpacing", "hScale", "textRise", "moveText", "textMatrix", "font", "fontObj", "filter", "fillColor", "textRenderingMode", "SMask", "fillAlpha", "strokeAlpha", "globalCompositeOperation", "sameLineText"],
  transform: ["transform"],
  transformAndFill: ["transform", "filter", "fillColor"]
};

class Class_ti {
  #t;
  #e;
  #s = 4;
  #i = 0;
  #r = new Class_ti.#n(this.#s * 6);
  static #n = FeatureTest.isFloat16ArraySupported ? Float16Array : Float32Array;
  constructor(arg) {
    this.#t = arg.width, this.#e = arg.height;
  }
  record(arg, arg2, arg3, arg4) {
    if (this.#i === this.#s) {
      this.#s *= 2;
      const value3 = new Class_ti.#n(this.#s * 6);
      value3.set(this.#r), this.#r = value3;
    }
    const value = fn_ut(arg);
    let value2;
    if (arg4[0] !== 1 / 0) {
      const value3 = const_ue.slice();
      Util.axialAlignedBoundingBox([0, -arg3, arg2, 0], value, value3);
      const value4 = Util.intersect(arg4, value3);
      if (!value4) return;
      const [value5, value6, value7, value8] = value4;
      if (value5 !== value3[0] || value6 !== value3[1] || value7 !== value3[2] || value8 !== value3[3]) {
        const value9 = Math.atan2(value[1], value[0]),
          value10 = Math.abs(Math.sin(value9)),
          value11 = Math.abs(Math.cos(value9));
        if (value10 < 1e-6 || value11 < 1e-6 || Math.abs(value10 - value11) < 1e-6) value2 = [value5, value6, value5, value8, value7, value6];else {
          const value12 = value7 - value5,
            value13 = value8 - value6,
            value14 = value10 * value10,
            value15 = value11 * value11,
            value16 = value11 * value10,
            value17 = value15 - value14,
            value18 = (value13 * value15 - value12 * value16) / value17,
            value19 = (value13 * value16 - value12 * value14) / value17;
          value2 = [value5 + value19, value6, value5, value6 + value18, value7, value8 - value18];
        }
      }
    }
    value2 || (value2 = [0, -arg3, 0, 0, arg2, -arg3], Util.applyTransform(value2, value, 0), Util.applyTransform(value2, value, 2), Util.applyTransform(value2, value, 4)), value2[0] /= this.#t, value2[1] /= this.#e, value2[2] /= this.#t, value2[3] /= this.#e, value2[4] /= this.#t, value2[5] /= this.#e, this.#r.set(value2, this.#i * 6), this.#i++;
  }
  take() {
    return this.#r.subarray(0, this.#i * 6);
  }
}

function fn_Pc(arg, arg2, {
  recordOperations = !1,
  recordImages = !1,
  recordDebugMetadata = !1
}) {
  const value = recordOperations || recordImages ? new Class_xc(arg, arg2) : null;
  return {
    dependencyTracker: recordOperations ? new Class_Cc2(value, recordDebugMetadata) : value,
    imagesTracker: recordImages ? new Class_ti(arg) : null
  };
}

function fn_Sa({
  src,
  srcPos = 0,
  dest,
  width,
  height,
  nonBlackColor = 4294967295,
  inverseDecode = !1
}) {
  const value = FeatureTest.isLittleEndian ? 4278190080 : 255,
    [value2, value3] = inverseDecode ? [nonBlackColor, value] : [value, nonBlackColor],
    value4 = width >> 3,
    value5 = width & 7,
    value6 = value2 ^ value3,
    length = src.length;
  dest = new Uint32Array(dest.buffer);
  let destPos = 0;
  for (let count = 0; count < height; ++count) {
    for (const value8 = srcPos + value4; srcPos < value8; ++srcPos, destPos += 8) {
      const value9 = src[srcPos];
      dest[destPos] = value2 ^ -(value9 >> 7 & 1) & value6, dest[destPos + 1] = value2 ^ -(value9 >> 6 & 1) & value6, dest[destPos + 2] = value2 ^ -(value9 >> 5 & 1) & value6, dest[destPos + 3] = value2 ^ -(value9 >> 4 & 1) & value6, dest[destPos + 4] = value2 ^ -(value9 >> 3 & 1) & value6, dest[destPos + 5] = value2 ^ -(value9 >> 2 & 1) & value6, dest[destPos + 6] = value2 ^ -(value9 >> 1 & 1) & value6, dest[destPos + 7] = value2 ^ -(value9 & 1) & value6;
    }
    if (value5 === 0) continue;
    const value7 = srcPos < length ? src[srcPos++] : 255;
    for (let count2 = 0; count2 < value5; ++count2, ++destPos) dest[destPos] = value2 ^ -(value7 >> 7 - count2 & 1) & value6;
  }
  return {
    srcPos,
    destPos
  };
}

function fn_Ic2({
  src,
  srcPos = 0,
  dest,
  destPos = 0,
  width,
  height
}) {
  let count = 0;
  const value = width * height * 3,
    value2 = src.byteOffset + srcPos,
    value3 = value2 % 4 === 0 ? Math.floor(MathClamp(src.length - srcPos, 0, value) / 4) : 0,
    value4 = value3 > 0 ? new Uint32Array(src.buffer, value2, value3) : null,
    value5 = FeatureTest.isLittleEndian ? 4278190080 : 255;
  if (FeatureTest.isLittleEndian) {
    for (; count < value3 - 2; count += 3, destPos += 4) {
      const value6 = value4[count],
        value7 = value4[count + 1],
        value8 = value4[count + 2];
      dest[destPos] = value6 | value5, dest[destPos + 1] = value6 >>> 24 | value7 << 8 | value5, dest[destPos + 2] = value7 >>> 16 | value8 << 16 | value5, dest[destPos + 3] = value8 >>> 8 | value5;
    }
    for (let value6 = srcPos + count * 4, value7 = srcPos + value; value6 < value7; value6 += 3) dest[destPos++] = src[value6] | src[value6 + 1] << 8 | src[value6 + 2] << 16 | value5;
  } else {
    for (; count < value3 - 2; count += 3, destPos += 4) {
      const value6 = value4[count],
        value7 = value4[count + 1],
        value8 = value4[count + 2];
      dest[destPos] = value6 | value5, dest[destPos + 1] = value6 << 24 | value7 >>> 8 | value5, dest[destPos + 2] = value7 << 16 | value8 >>> 16 | value5, dest[destPos + 3] = value8 << 8 | value5;
    }
    for (let value6 = srcPos + count * 4, value7 = srcPos + value; value6 < value7; value6 += 3) dest[destPos++] = src[value6] << 24 | src[value6 + 1] << 16 | src[value6 + 2] << 8 | value5;
  }
  return {
    srcPos: srcPos + value,
    destPos
  };
}

const const_Tt = {
  FILL: "Fill",
  STROKE: "Stroke",
  SHADING: "Shading"
};

function fn_Xs(arg, arg2) {
  if (!arg2) return;
  const value = arg2[2] - arg2[0],
    value2 = arg2[3] - arg2[1],
    path2D = new Path2D();
  path2D.rect(arg2[0], arg2[1], value, value2), arg.clip(path2D);
}

class Class_Mr {
  matrix = null;
  isModifyingCurrentTransform() {
    return !1;
  }
  getPattern() {
    fn_nt("Abstract method `getPattern` called.");
  }
}

class Class_kc extends Class_Mr {
  constructor(arg) {
    super(), this._type = arg[1], this._bbox = arg[2], this._colorStops = arg[3], this._p0 = arg[4], this._p1 = arg[5], this._r0 = arg[6], this._r1 = arg[7];
  }
  isOriginBased() {
    return this._p0[0] === 0 && this._p0[1] === 0 && (!this.isRadial() || this._p1[0] === 0 && this._p1[1] === 0);
  }
  isRadial() {
    return this._type === "radial";
  }
  areConic() {
    if (!this.isRadial()) return !1;
    const value = Math.hypot(this._p0[0] - this._p1[0], this._p0[1] - this._p1[1]);
    return value + this._r1 > this._r0 && value + this._r0 > this._r1;
  }
  _createGradient(arg, arg2 = null) {
    let linearGradient,
      _p0 = this._p0,
      _p1 = this._p1;
    if (arg2 && (_p0 = _p0.slice(), _p1 = _p1.slice(), Util.applyTransform(_p0, arg2), Util.applyTransform(_p1, arg2)), this._type === "axial") linearGradient = arg.createLinearGradient(_p0[0], _p0[1], _p1[0], _p1[1]);else if (this._type === "radial") {
      let _r0 = this._r0,
        _r1 = this._r1;
      if (arg2) {
        const float32Array3 = new Float32Array(2);
        Util.singularValueDecompose2dScale(arg2, float32Array3), _r0 *= float32Array3[0], _r1 *= float32Array3[0];
      }
      linearGradient = arg.createRadialGradient(_p0[0], _p0[1], _r0, _p1[0], _p1[1], _r1);
    }
    for (const _colorStop of this._colorStops) linearGradient.addColorStop(_colorStop[0], _colorStop[1]);
    return linearGradient;
  }
  _createReversedGradient(arg, arg2 = null) {
    let _p1 = this._p1,
      _p0 = this._p0;
    arg2 && (_p1 = _p1.slice(), _p0 = _p0.slice(), Util.applyTransform(_p1, arg2), Util.applyTransform(_p0, arg2));
    let _r1 = this._r1,
      _r0 = this._r0;
    if (arg2) {
      const float32Array3 = new Float32Array(2);
      Util.singularValueDecompose2dScale(arg2, float32Array3), _r1 *= float32Array3[0], _r0 *= float32Array3[0];
    }
    const radialGradient = arg.createRadialGradient(_p1[0], _p1[1], _r1, _p0[0], _p0[1], _r0),
      value = this._colorStops.map(([arg3, arg4]) => [1 - arg3, arg4]).reverse();
    for (const [item, item2] of value) radialGradient.addColorStop(item, item2);
    return radialGradient;
  }
  _createRasterPattern(arg, arg2, arg3, arg4, arg5, arg6) {
    const value = Math.ceil(arg4[2] - arg4[0]) || 1,
      value2 = Math.ceil(arg4[3] - arg4[1]) || 1,
      value3 = arg2.canvasFactory.create(value, value2),
      context = value3.context;
    context.clearRect(0, 0, value, value2), context.beginPath(), context.rect(0, 0, value, value2), context.translate(-arg4[0], -arg4[1]), arg3 = Util.transform(arg3, [1, 0, 0, 1, arg4[0], arg4[1]]), context.transform(...arg5), fn_Xs(context, this._bbox), this.areConic() && (context.fillStyle = this._createReversedGradient(context), context.fill()), context.fillStyle = this._createGradient(context), context.fill(), arg6?.applyToCanvas(context);
    const pattern = arg.createPattern(value3.canvas, "no-repeat");
    return arg2.canvasFactory.destroy(value3), pattern.setTransform(new DOMMatrix(arg3)), pattern;
  }
  getPattern(arg, arg2, arg3, arg4) {
    const transferMapsFallback = arg2.current.transferMapsFallback;
    if (arg4 === const_Tt.STROKE || arg4 === const_Tt.FILL) {
      if (this.isOriginBased() && !transferMapsFallback) {
        let value2 = Util.transform(arg3, arg2.baseTransform);
        this.matrix && (value2 = Util.transform(value2, this.matrix));
        const count = .001,
          value3 = Math.hypot(value2[0], value2[1]),
          value4 = Math.hypot(value2[2], value2[3]),
          value5 = (value2[0] * value2[2] + value2[1] * value2[3]) / (value3 * value4);
        if (Math.abs(value5) < count) if (this.isRadial()) {
          if (Math.abs(value3 - value4) < count) return this._createGradient(arg, value2);
        } else return this._createGradient(arg, value2);
      }
      const clippedPathBoundingBox = arg2.current.getClippedPathBoundingBox(arg4, fn_ut(arg)) || [0, 0, 0, 0],
        value = this.matrix ? Util.transform(arg2.baseTransform, this.matrix) : arg2.baseTransform;
      return this._createRasterPattern(arg, arg2, arg3, clippedPathBoundingBox, value, transferMapsFallback);
    }
    return transferMapsFallback && arg3 ? this._createRasterPattern(arg, arg2, arg3, arg2.current.clipBox, fn_ut(arg), transferMapsFallback) : (this.areConic() && (arg.save(), fn_Xs(arg, this._bbox), arg.fillStyle = this._createReversedGradient(arg), arg.fillRect(-1e10, -1e10, 2e10, 2e10), arg.restore()), fn_Xs(arg, this._bbox), this._createGradient(arg));
  }
}

function fn_Oc(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8) {
  const coords = arg2.coords,
    colors = arg2.colors,
    data = arg.data,
    value = arg.width * 4;
  let value2;
  coords[arg3 * 2 + 1] > coords[arg4 * 2 + 1] && (value2 = arg3, arg3 = arg4, arg4 = value2, value2 = arg6, arg6 = arg7, arg7 = value2), coords[arg4 * 2 + 1] > coords[arg5 * 2 + 1] && (value2 = arg4, arg4 = arg5, arg5 = value2, value2 = arg7, arg7 = arg8, arg8 = value2), coords[arg3 * 2 + 1] > coords[arg4 * 2 + 1] && (value2 = arg3, arg3 = arg4, arg4 = value2, value2 = arg6, arg6 = arg7, arg7 = value2);
  const value3 = (coords[arg3 * 2] + arg2.offsetX) * arg2.scaleX,
    value4 = (coords[arg3 * 2 + 1] + arg2.offsetY) * arg2.scaleY,
    value5 = (coords[arg4 * 2] + arg2.offsetX) * arg2.scaleX,
    value6 = (coords[arg4 * 2 + 1] + arg2.offsetY) * arg2.scaleY,
    value7 = (coords[arg5 * 2] + arg2.offsetX) * arg2.scaleX,
    value8 = (coords[arg5 * 2 + 1] + arg2.offsetY) * arg2.scaleY;
  if (value4 >= value8) return;
  const value9 = colors[arg6 * 4],
    value10 = colors[arg6 * 4 + 1],
    value11 = colors[arg6 * 4 + 2],
    value12 = colors[arg7 * 4],
    value13 = colors[arg7 * 4 + 1],
    value14 = colors[arg7 * 4 + 2],
    value15 = colors[arg8 * 4],
    value16 = colors[arg8 * 4 + 1],
    value17 = colors[arg8 * 4 + 2],
    value18 = Math.round(value4),
    value19 = Math.round(value8);
  let value20, value21, value22, value23, value24, value25, value26, value27;
  for (let value28 = value18; value28 <= value19; value28++) {
    if (value28 < value6) {
      const value33 = value28 < value4 ? 0 : (value4 - value28) / (value4 - value6);
      value20 = value3 - (value3 - value5) * value33, value21 = value9 - (value9 - value12) * value33, value22 = value10 - (value10 - value13) * value33, value23 = value11 - (value11 - value14) * value33;
    } else {
      let value33;
      value28 > value8 ? value33 = 1 : value6 === value8 ? value33 = 0 : value33 = (value6 - value28) / (value6 - value8), value20 = value5 - (value5 - value7) * value33, value21 = value12 - (value12 - value15) * value33, value22 = value13 - (value13 - value16) * value33, value23 = value14 - (value14 - value17) * value33;
    }
    let value29;
    value28 < value4 ? value29 = 0 : value28 > value8 ? value29 = 1 : value29 = (value4 - value28) / (value4 - value8), value24 = value3 - (value3 - value7) * value29, value25 = value9 - (value9 - value15) * value29, value26 = value10 - (value10 - value16) * value29, value27 = value11 - (value11 - value17) * value29;
    const value30 = Math.round(Math.min(value20, value24)),
      value31 = Math.round(Math.max(value20, value24));
    let value32 = value * value28 + value30 * 4;
    for (let value33 = value30; value33 <= value31; value33++) value29 = (value20 - value33) / (value20 - value24), value29 < 0 ? value29 = 0 : value29 > 1 && (value29 = 1), data[value32++] = value21 - (value21 - value25) * value29 | 0, data[value32++] = value22 - (value22 - value26) * value29 | 0, data[value32++] = value23 - (value23 - value27) * value29 | 0, data[value32++] = 255;
  }
}

class Class_Mc2 extends Class_Mr {
  constructor(arg) {
    super(), this._posData = arg[2], this._colData = arg[3], this._vertexCount = arg[4], this._bounds = arg[5], this._bbox = arg[6], this._background = arg[7], fn_bc();
  }
  _createMeshCanvas(arg, arg2, arg3, arg4 = null) {
    const value = Math.floor(this._bounds[0]),
      value2 = Math.floor(this._bounds[1]),
      value3 = Math.ceil(this._bounds[2]) - value,
      value4 = Math.ceil(this._bounds[3]) - value2,
      value5 = Math.min(Math.ceil(Math.abs(value3 * arg[0] * 1.1)), 3e3) || 1,
      value6 = Math.min(Math.ceil(Math.abs(value4 * arg[1] * 1.1)), 3e3) || 1,
      scaleX = value3 ? value3 / value5 : 1,
      scaleY = value4 ? value4 / value6 : 1,
      value7 = {
        coords: this._posData,
        colors: this._colData,
        offsetX: -value,
        offsetY: -value2,
        scaleX: 1 / scaleX,
        scaleY: 1 / scaleY
      },
      value8 = value5 + 4,
      value9 = value6 + 4,
      value10 = arg3.create(value8, value9);
    if (fn_ba() && this._vertexCount > 48) value10.context.drawImage(fn_wc(this._posData, this._colData, this._vertexCount, value7, arg2, value8, value9, 2), 0, 0);else {
      const imageData = value10.context.createImageData(value5, value6);
      if (arg2) {
        const data = imageData.data;
        for (let count = 0, length = data.length; count < length; count += 4) data[count] = arg2[0], data[count + 1] = arg2[1], data[count + 2] = arg2[2], data[count + 3] = 255;
      }
      for (let count = 0, _vertexCount = this._vertexCount; count < _vertexCount; count += 3) fn_Oc(imageData, value7, count, count + 1, count + 2, count, count + 1, count + 2);
      value10.context.putImageData(imageData, 2, 2);
    }
    return arg4?.applyToCanvas(value10.context), {
      canvas: value10.canvas,
      offsetX: value - 2 * scaleX,
      offsetY: value2 - 2 * scaleY,
      scaleX,
      scaleY
    };
  }
  isModifyingCurrentTransform() {
    return !0;
  }
  getPattern(arg, arg2, arg3, arg4) {
    fn_Xs(arg, this._bbox);
    const float32Array3 = new Float32Array(2);
    if (arg4 === const_Tt.SHADING) Util.singularValueDecompose2dScale(fn_ut(arg), float32Array3);else if (this.matrix) {
      Util.singularValueDecompose2dScale(this.matrix, float32Array3);
      const [value2, value3] = float32Array3;
      Util.singularValueDecompose2dScale(arg2.baseTransform, float32Array3), float32Array3[0] *= value2, float32Array3[1] *= value3;
    } else Util.singularValueDecompose2dScale(arg2.baseTransform, float32Array3);
    const value = this._createMeshCanvas(float32Array3, arg4 === const_Tt.SHADING ? null : this._background, arg2.canvasFactory, arg2.current.transferMapsFallback);
    arg4 !== const_Tt.SHADING && (arg.setTransform(...arg2.baseTransform), this.matrix && arg.transform(...this.matrix)), arg.translate(value.offsetX, value.offsetY), arg.scale(value.scaleX, value.scaleY);
    const pattern = arg.createPattern(value.canvas, "no-repeat");
    return arg2.canvasFactory.destroy(value), pattern;
  }
}

class Class_Fc extends Class_Mr {
  getPattern() {
    return "hotpink";
  }
}

function fn_Rc(arg) {
  switch (arg[0]) {
    case "RadialAxial":
      return new Class_kc(arg);
    case "Mesh":
      return new Class_Mc2(arg);
    case "Dummy":
      return new Class_Fc();
  }
  throw new Error(`Unknown IR type: ${arg[0]}`);
}

const const_vn2 = {
  COLORED: 1,
  UNCOLORED: 2
};

class Class__s {
  static MAX_PATTERN_SIZE = 3e3;
  constructor(arg, ctx, canvasGraphicsFactory, baseTransform) {
    this.color = arg[1], this.operatorList = arg[2], this.matrix = arg[3], this.bbox = arg[4], this.xstep = arg[5], this.ystep = arg[6], this.paintType = arg[7], this.tilingType = arg[8], this.needsIsolation = arg[9] ?? !0, this.ctx = ctx, this.canvasGraphicsFactory = canvasGraphicsFactory, this.baseTransform = baseTransform, this.patternBaseMatrix = this.matrix ? Util.transform(baseTransform, this.matrix) : baseTransform;
  }
  canSkipPatternCanvas([arg, arg2, arg3, arg4]) {
    const [value, value2, value3, value4] = this.bbox,
      value5 = Math.abs(this.xstep),
      value6 = Math.abs(this.ystep);
    if (arg > value5 + 1e-6 || arg2 > value6 + 1e-6) return null;
    const value7 = Math.floor((arg3 - value3) / value5) + 1,
      value8 = Math.ceil((arg3 + arg - value) / value5) - 1,
      value9 = Math.floor((arg4 - value4) / value6) + 1,
      value10 = Math.ceil((arg4 + arg2 - value2) / value6) - 1;
    return value8 <= value7 && value10 <= value9 ? [value7, value9] : null;
  }
  updatePatternDims(arg, arg2) {
    const value = const_ue.slice();
    Util.axialAlignedBoundingBox(arg, Util.inverseTransform(this.patternBaseMatrix), value), arg2[0] = value[2] - value[0], arg2[1] = value[3] - value[1], arg2[2] = value[0], arg2[3] = value[1];
  }
  _renderTileCanvas(arg, arg2, arg3, arg4) {
    const [value, value2, value3, value4] = this.bbox,
      value5 = arg.canvasFactory.create(arg3.size, arg4.size),
      context = value5.context,
      canvasGraphics = this.canvasGraphicsFactory.createCanvasGraphics(context, arg2);
    return canvasGraphics.groupLevel = arg.groupLevel, canvasGraphics.current.transferMapsFallback = arg.current.transferMapsFallback, this.setFillAndStrokeStyleToContext(canvasGraphics, this.paintType, this.color), context.translate(-arg3.scale * value, -arg4.scale * value2), canvasGraphics.transform(0, arg3.scale, 0, 0, arg4.scale, 0, 0), context.save(), canvasGraphics.dependencyTracker?.save(), this.clipBbox(canvasGraphics, value, value2, value3, value4), canvasGraphics.baseTransform = fn_ut(canvasGraphics.ctx), canvasGraphics.executeOperatorList(this.operatorList), canvasGraphics.endDrawing(), canvasGraphics.dependencyTracker?.restore(), context.restore(), value5;
  }
  _getCombinedScales() {
    const float32Array3 = new Float32Array(2);
    Util.singularValueDecompose2dScale(this.matrix, float32Array3);
    const [value, value2] = float32Array3;
    return Util.singularValueDecompose2dScale(this.baseTransform, float32Array3), [value * float32Array3[0], value2 * float32Array3[1]];
  }
  drawPattern(arg, arg2, arg3 = !1, [arg4, arg5], arg6) {
    const [value, value2, value3, value4] = this.bbox,
      dependencyTracker = arg.dependencyTracker;
    dependencyTracker && (arg.dependencyTracker = new Class_Ts(dependencyTracker, arg6));
    try {
      if (arg.save(), arg3 ? arg.ctx.clip(arg2, "evenodd") : arg.ctx.clip(arg2), arg.ctx.setTransform(...this.patternBaseMatrix), arg.ctx.translate(arg4 * this.xstep, arg5 * this.ystep), this.needsIsolation || arg.ctx.globalAlpha !== 1 || arg.ctx.globalCompositeOperation !== "source-over" || arg.inSMaskMode) {
        const value5 = value3 - value,
          value6 = value4 - value2,
          [value7, value8] = this._getCombinedScales(),
          sizeAndScale = this.getSizeAndScale(value5, this.ctx.canvas.width, value7),
          sizeAndScale2 = this.getSizeAndScale(value6, this.ctx.canvas.height, value8),
          value9 = this._renderTileCanvas(arg, arg6, sizeAndScale, sizeAndScale2);
        arg.ctx.drawImage(value9.canvas, value, value2, value5, value6), arg.canvasFactory.destroy(value9);
      } else arg.resetGraphicsState(), this.setFillAndStrokeStyleToContext(arg, this.paintType, this.color), this.clipBbox(arg, value, value2, value3, value4), arg.baseTransformStack.push(arg.baseTransform), arg.baseTransform = fn_ut(arg.ctx), arg.executeOperatorList(this.operatorList), arg.baseTransform = arg.baseTransformStack.pop();
      arg.restore();
    } finally {
      dependencyTracker && (arg.dependencyTracker = dependencyTracker);
    }
  }
  createPatternCanvas(arg, arg2) {
    const [offsetX, offsetY, value, value2] = this.bbox,
      value3 = value - offsetX,
      value4 = value2 - offsetY;
    let {
      xstep,
      ystep
    } = this;
    xstep = Math.abs(xstep), ystep = Math.abs(ystep), fn_Si("TilingType: " + this.tilingType);
    const [value5, value6] = this._getCombinedScales();
    let value7 = value3,
      value8 = value4,
      value9 = !1,
      value10 = !1;
    Math.ceil(xstep * value5) >= Math.ceil(value3 * value5) ? value7 = xstep : value9 = !0, Math.ceil(ystep * value6) >= Math.ceil(value4 * value6) ? value8 = ystep : value10 = !0;
    const sizeAndScale = this.getSizeAndScale(value7, this.ctx.canvas.width, value5),
      sizeAndScale2 = this.getSizeAndScale(value8, this.ctx.canvas.height, value6),
      canvasEntry = this._renderTileCanvas(arg, arg2, sizeAndScale, sizeAndScale2);
    if (value9 || value10) {
      const canvas = canvasEntry.canvas;
      value9 && (value7 = xstep), value10 && (value8 = ystep);
      const sizeAndScale3 = this.getSizeAndScale(value7, this.ctx.canvas.width, value5),
        sizeAndScale4 = this.getSizeAndScale(value8, this.ctx.canvas.height, value6),
        size = sizeAndScale3.size,
        size2 = sizeAndScale4.size,
        canvasEntry2 = arg.canvasFactory.create(size, size2),
        context = canvasEntry2.context,
        value11 = value9 ? Math.min(Math.floor(value3 / xstep), Math.ceil(canvas.width / size)) : 0,
        value12 = value10 ? Math.min(Math.floor(value4 / ystep), Math.ceil(canvas.height / size2)) : 0;
      let canvas2 = canvas,
        value13 = null;
      if (value10) {
        value13 = arg.canvasFactory.create(canvas.width, size2);
        const context2 = value13.context;
        for (let value14 = value12; value14 >= 0; value14--) context2.drawImage(canvas, 0, size2 * value14, canvas.width, size2, 0, 0, canvas.width, size2);
        canvas2 = value13.canvas;
      }
      for (let value14 = value11; value14 >= 0; value14--) context.drawImage(canvas2, size * value14, 0, size, size2, 0, 0, size, size2);
      return value13 && arg.canvasFactory.destroy(value13), arg.canvasFactory.destroy(canvasEntry), {
        canvas: canvasEntry2.canvas,
        canvasEntry: canvasEntry2,
        scaleX: sizeAndScale3.scale,
        scaleY: sizeAndScale4.scale,
        offsetX,
        offsetY
      };
    }
    return {
      canvas: canvasEntry.canvas,
      canvasEntry,
      scaleX: sizeAndScale.scale,
      scaleY: sizeAndScale2.scale,
      offsetX,
      offsetY
    };
  }
  getSizeAndScale(arg, arg2, scale) {
    const value = Math.max(Class__s.MAX_PATTERN_SIZE, arg2);
    let size = Math.ceil(arg * scale);
    return size >= value ? size = value : scale = size / arg, {
      scale,
      size
    };
  }
  clipBbox(arg, arg2, arg3, arg4, arg5) {
    const value = arg4 - arg2,
      value2 = arg5 - arg3,
      path2D = new Path2D();
    path2D.rect(arg2, arg3, value, value2), Util.axialAlignedBoundingBox([arg2, arg3, arg4, arg5], fn_ut(arg.ctx), arg.current.minMax), arg.ctx.clip(path2D), arg.current.updateClipFromPath();
  }
  setFillAndStrokeStyleToContext(arg, arg2, strokeColor) {
    switch (arg2) {
      case const_vn2.COLORED:
        strokeColor = "#000000";
        break;
      case const_vn2.UNCOLORED:
        break;
      default:
        throw new Class_zl(`Unsupported paint type: ${arg2}`);
    }
    const {
      ctx,
      current
    } = arg;
    current.patternFill = current.patternStroke = !1, ctx.fillStyle = ctx.strokeStyle = current.transferMapsFallback?.applyToColor(strokeColor) ?? strokeColor, current.fillColor = current.strokeColor = strokeColor;
  }
  isModifyingCurrentTransform() {
    return !1;
  }
  getPattern(arg, arg2, arg3, arg4, arg5) {
    const value = arg4 !== const_Tt.SHADING ? Util.transform(arg3, this.patternBaseMatrix) : arg3,
      patternCanvas = this.createPatternCanvas(arg2, arg5);
    let dOMMatrix = new DOMMatrix(value);
    dOMMatrix = dOMMatrix.translate(patternCanvas.offsetX, patternCanvas.offsetY), dOMMatrix = dOMMatrix.scale(1 / patternCanvas.scaleX, 1 / patternCanvas.scaleY);
    const pattern = arg.createPattern(patternCanvas.canvas, "repeat");
    return arg2.canvasFactory.destroy(patternCanvas.canvasEntry), pattern.setTransform(dOMMatrix), pattern;
  }
}

const const_Dc = 16;

const const_Nc = 100;

const const_Lc = 15;

const const_yn = 10;

const const_Gt2 = 16;

const float32Array2 = new Float32Array(2);

function fn_bn(arg, arg2) {
  if (arg._removeMirroring) throw new Error("Context is already forwarding operations.");
  const map2 = new Map();
  for (const item of ["save", "restore", "rotate", "scale", "translate", "transform", "setTransform", "resetTransform", "clip", "moveTo", "lineTo", "bezierCurveTo", "quadraticCurveTo", "arc", "arcTo", "ellipse", "rect", "roundRect", "closePath", "beginPath"]) {
    const value = arg[item];
    typeof value != "function" || typeof arg2[item] != "function" || (map2.set(item, value), arg[item] = function (...arg3) {
      return arg2[item](...arg3), value.apply(this, arg3);
    });
  }
  arg._removeMirroring = () => {
    for (const [item, item2] of map2) arg[item] = item2;
    delete arg._removeMirroring;
  };
}

function fn_js(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10) {
  const [value, value2, value3, value4, value5, value6] = fn_ut(arg);
  if (value2 === 0 && value3 === 0) {
    const value9 = arg7 * value + value5,
      value10 = Math.round(value9),
      value11 = arg8 * value4 + value6,
      value12 = Math.round(value11),
      value13 = (arg7 + arg9) * value + value5,
      value14 = Math.abs(Math.round(value13) - value10) || 1,
      value15 = (arg8 + arg10) * value4 + value6,
      value16 = Math.abs(Math.round(value15) - value12) || 1;
    return arg.setTransform(Math.sign(value), 0, 0, Math.sign(value4), value10, value12), arg.drawImage(arg2, arg3, arg4, arg5, arg6, 0, 0, value14, value16), arg.setTransform(value, value2, value3, value4, value5, value6), [value14, value16];
  }
  if (value === 0 && value4 === 0) {
    const value9 = arg8 * value3 + value5,
      value10 = Math.round(value9),
      value11 = arg7 * value2 + value6,
      value12 = Math.round(value11),
      value13 = (arg8 + arg10) * value3 + value5,
      value14 = Math.abs(Math.round(value13) - value10) || 1,
      value15 = (arg7 + arg9) * value2 + value6,
      value16 = Math.abs(Math.round(value15) - value12) || 1;
    return arg.setTransform(0, Math.sign(value2), Math.sign(value3), 0, value10, value12), arg.drawImage(arg2, arg3, arg4, arg5, arg6, 0, 0, value16, value14), arg.setTransform(value, value2, value3, value4, value5, value6), [value16, value14];
  }
  arg.drawImage(arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10);
  const value7 = Math.hypot(value, value2),
    value8 = Math.hypot(value3, value4);
  return [value7 * arg9, value8 * arg10];
}

class Class_Si {
  alphaIsShape = !1;
  fontSize = 0;
  fontSizeScale = 1;
  textMatrix = null;
  textMatrixScale = 1;
  fontMatrix = const_Xi;
  leading = 0;
  x = 0;
  y = 0;
  lineX = 0;
  lineY = 0;
  charSpacing = 0;
  wordSpacing = 0;
  textHScale = 1;
  textRenderingMode = const_Et.FILL;
  textRise = 0;
  fillColor = "#000000";
  strokeColor = "#000000";
  tilingPatternDims = null;
  patternFill = !1;
  patternStroke = !1;
  fillAlpha = 1;
  strokeAlpha = 1;
  lineWidth = 1;
  activeSMask = null;
  transferMaps = "none";
  transferMapsFallback = null;
  minMax = float32Array.slice();
  constructor(arg, arg2) {
    this.clipBox = new Float32Array([0, 0, arg, arg2]);
  }
  clone() {
    const value = Object.create(this);
    return value.clipBox = this.clipBox.slice(), value.minMax = this.minMax.slice(), value.tilingPatternDims = this.tilingPatternDims?.slice(), value;
  }
  getPathBoundingBox(arg = const_Tt.FILL, arg2 = null) {
    const value = this.minMax.slice();
    if (arg === const_Tt.STROKE) {
      arg2 || fn_nt("Stroke bounding box must include transform."), Util.singularValueDecompose2dScale(arg2, float32Array2);
      const value2 = float32Array2[0] * this.lineWidth / 2,
        value3 = float32Array2[1] * this.lineWidth / 2;
      value[0] -= value2, value[1] -= value3, value[2] += value2, value[3] += value3;
    }
    return value;
  }
  updateClipFromPath() {
    const value = Util.intersect(this.clipBox, this.getPathBoundingBox());
    this.startNewPathAndClipBox(value || [0, 0, 0, 0]);
  }
  isEmptyClip() {
    return this.minMax[0] === 1 / 0;
  }
  startNewPathAndClipBox(arg) {
    this.clipBox.set(arg, 0), this.minMax.set(float32Array, 0);
  }
  getClippedPathBoundingBox(arg = const_Tt.FILL, arg2 = null) {
    return Util.intersect(this.clipBox, this.getPathBoundingBox(arg, arg2));
  }
}

function fn_wn(arg, arg2) {
  const {
      width,
      height,
      kind
    } = arg2,
    value = height % const_Gt2,
    value2 = (height - value) / const_Gt2,
    value3 = value === 0 ? value2 : value2 + 1,
    imageData = arg.createImageData(width, const_Gt2);
  let srcPos = 0;
  const src = arg2.data,
    data = imageData.data;
  let value4;
  if (kind === ImageKind.GRAYSCALE_1BPP) for (value4 = 0; value4 < value3; value4++) ({
    srcPos
  } = fn_Sa({
    src,
    srcPos,
    dest: data,
    width,
    height: value4 < value2 ? const_Gt2 : value
  })), arg.putImageData(imageData, 0, value4 * const_Gt2);else if (kind === ImageKind.RGBA_32BPP) {
    let count = 0,
      value5 = width * const_Gt2 * 4;
    for (value4 = 0; value4 < value2; value4++) data.set(src.subarray(srcPos, srcPos + value5)), srcPos += value5, arg.putImageData(imageData, 0, count), count += const_Gt2;
    value4 < value3 && (value5 = width * value * 4, data.set(src.subarray(srcPos, srcPos + value5)), arg.putImageData(imageData, 0, count));
  } else if (kind === ImageKind.RGB_24BPP) for (value4 = 0; value4 < value3; value4++) ({
    srcPos
  } = fn_Ic2({
    src,
    srcPos,
    dest: new Uint32Array(data.buffer),
    width,
    height: value4 < value2 ? const_Gt2 : value
  })), arg.putImageData(imageData, 0, value4 * const_Gt2);else throw new Error(`bad image kind: ${kind}`);
}

function fn__n(arg, arg2) {
  if (arg2.bitmap) {
    arg.drawImage(arg2.bitmap, 0, 0);
    return;
  }
  const {
      width,
      height
    } = arg2,
    value = height % const_Gt2,
    value2 = (height - value) / const_Gt2,
    value3 = value === 0 ? value2 : value2 + 1,
    imageData = arg.createImageData(width, const_Gt2);
  let srcPos = 0;
  const data = arg2.data,
    data2 = imageData.data;
  for (let count = 0; count < value3; count++) ({
    srcPos
  } = fn_Sa({
    src: data,
    srcPos,
    dest: data2,
    width,
    height: count < value2 ? const_Gt2 : value,
    nonBlackColor: 0
  })), arg.putImageData(imageData, 0, count * const_Gt2);
}

function fn_Fe(arg, arg2) {
  const list = ["strokeStyle", "fillStyle", "fillRule", "globalAlpha", "lineWidth", "lineCap", "lineJoin", "miterLimit", "globalCompositeOperation", "font", "filter"];
  for (const item of list) arg[item] !== void 0 && (arg2[item] = arg[item]);
  arg.setLineDash !== void 0 && (arg2.setLineDash(arg.getLineDash()), arg2.lineDashOffset = arg.lineDashOffset);
}

function fn_Ea2(arg, _pdfjsCanvasName) {
  arg.setAttribute?.("data-canvas-name", _pdfjsCanvasName), arg._pdfjsCanvasName = _pdfjsCanvasName;
}

function fn_Bc2(arg) {
  return arg._pdfjsCanvasName ?? null;
}

function fn_Hs(arg) {
  arg.strokeStyle = arg.fillStyle = "#000000", arg.fillRule = "nonzero", arg.globalAlpha = 1, arg.lineWidth = 1, arg.lineCap = "butt", arg.lineJoin = "miter", arg.miterLimit = 10, arg.globalCompositeOperation = "source-over", arg.font = "10px sans-serif", arg.setLineDash !== void 0 && (arg.setLineDash([]), arg.lineDashOffset = 0);
  const {
    filter
  } = arg;
  filter !== "none" && filter !== "" && (arg.filter = "none");
}

class Class_Uc {
  #t;
  constructor(arg) {
    const [value, value2 = value, value3 = value] = arg,
      value4 = Util.identity0to256Map.slice();
    this.#t = [value || value4, value2 || value4, value3 || value4];
  }
  applyToColor(arg) {
    if (typeof arg != "string" || !arg.startsWith("#")) return arg;
    const [value, value2, value3] = getRGBA(arg),
      [value4, value5, value6] = this.#t;
    return Util.makeHexColor(value4[value], value5[value2], value6[value3]);
  }
  applyToImageData({
    data
  }) {
    const [value, value2, value3] = this.#t;
    for (let count = 0, length = data.length; count < length; count += 4) data[count] = value[data[count]], data[count + 1] = value2[data[count + 1]], data[count + 2] = value3[data[count + 2]];
  }
  applyToCanvas(arg) {
    const {
        width,
        height
      } = arg.canvas,
      imageData = arg.getImageData(0, 0, width, height);
    this.applyToImageData(imageData), arg.putImageData(imageData, 0, 0);
  }
}

function fn_An(arg, arg2, arg3) {
  if (arg2) return !0;
  Util.singularValueDecompose2dScale(arg, float32Array2);
  const value = Math.fround(arg3 * PixelsPerInch.PDF_TO_CSS_UNITS);
  return float32Array2[0] <= value && float32Array2[1] <= value;
}

const const_jc = ["butt", "round", "square"];

const const_Hc = ["miter", "round", "bevel"];

const const_Sc = {};

const const_Sn3 = {};

class Class_Ce {
  static #t = null;
  static #e = new WeakMap();
  #s = 0;
  #i = 0;
  #r = null;
  #n = null;
  #a = null;
  #o = null;
  #l = 1;
  #c;
  #u = null;
  #h = [];
  constructor(ctx, commonObjs, objs, canvasFactory, filterFactory, {
    optionalContentConfig,
    markedContentStack = null,
    pixelRatio = OutputScale.pixelRatio
  }, annotationCanvasMap, pageColors, arg, arg2) {
    this.ctx = ctx, this.current = new Class_Si(this.ctx.canvas.width, this.ctx.canvas.height), this.stateStack = [], this.pendingClip = null, this.pendingEOFill = !1, this.commonObjs = commonObjs, this.objs = objs, this.canvasFactory = canvasFactory, this.filterFactory = filterFactory, this.groupStack = [], this.baseTransform = null, this.baseTransformStack = [], this.groupLevel = 0, this.smaskStack = [], this.tempSMask = null, this.smaskGroupCanvases = [], this.smaskPreparedEntry = null, this.smaskPreparedFor = null, this.smaskPreparedOffsetX = 0, this.smaskPreparedOffsetY = 0, this.smaskPreparedOOBAlpha = null, this.suspendedCtx = null, this.contentVisible = !0, this.markedContentStack = markedContentStack || [], this.optionalContentConfig = optionalContentConfig, this.pixelRatio = pixelRatio, this.cachedPatterns = new Map(), this.annotationCanvasMap = annotationCanvasMap, this.viewportScale = 1, this.outputScaleX = 1, this.outputScaleY = 1, this.pageColors = pageColors, this._cachedScaleForStroking = [-1, 0], this._cachedBitmapsMap = new Map(), this.dependencyTracker = arg ?? null, this.imagesTracker = arg2 ?? null;
  }
  getObject(arg, arg2, arg3 = null) {
    return typeof arg2 == "string" ? (this.dependencyTracker?.recordNamedDependency(arg, arg2), arg2.startsWith("g_") ? this.commonObjs.get(arg2) : this.objs.get(arg2)) : arg3;
  }
  beginDrawing({
    transform,
    viewport,
    transparency = !1,
    background = null
  }) {
    const width = this.ctx.canvas.width,
      height = this.ctx.canvas.height,
      fillStyle = this.ctx.fillStyle;
    if (this.ctx.fillStyle = background || "#ffffff", this.ctx.fillRect(0, 0, width, height), this.ctx.fillStyle = fillStyle, transparency) {
      const value = this.transparentCanvasEntry = this.canvasFactory.create(width, height);
      this.compositeCtx = this.ctx, {
        canvas: this.transparentCanvas,
        context: this.ctx
      } = value, this.ctx.save(), this.ctx.transform(...fn_ut(this.compositeCtx));
    }
    this.ctx.save(), fn_Hs(this.ctx), transform && (this.ctx.transform(...transform), this.outputScaleX = transform[0], this.outputScaleY = transform[3]), this.ctx.transform(...viewport.transform), this.viewportScale = viewport.scale, this.baseTransform = fn_ut(this.ctx);
  }
  executeOperatorList(arg, arg2, arg3, arg4, arg5, arg6) {
    const argsArray = arg.argsArray,
      fnArray = arg.fnArray,
      _pathCache = this._pathCache;
    this._pathCache = arg.pathCache ?? Class_Ce.#e.getOrInsertComputed(arg, makeMap);
    try {
      let value = arg2 || 0;
      const length = argsArray.length;
      if (length === value) return value;
      const value2 = length - value > const_yn && typeof arg3 == "function",
        value3 = value2 ? Date.now() + const_Lc : 0;
      let count = 0;
      const commonObjs = this.commonObjs,
        objs = this.objs;
      let value4, value5;
      for (;;) {
        if (arg5 !== void 0) {
          if (value === arg5.nextBreakPoint) return arg5.breakIt(value, arg3), value;
          if (arg5.shouldSkip(value)) {
            if (++value === length) return value;
            continue;
          }
        }
        if (!arg6 || arg6(value, arg)) if (value4 = fnArray[value], value5 = argsArray[value] ?? null, value4 !== OPS.dependency) value5 === null ? this[value4](value) : this[value4](value, ...value5);else for (const item of value5) {
          this.dependencyTracker?.recordNamedData(item, value);
          const value6 = item.startsWith("g_") ? commonObjs : objs;
          if (!value6.has(item)) return value6.get(item, arg3, arg4), value;
        }
        if (value++, value === length) return value;
        if (value2 && ++count > const_yn) {
          if (Date.now() > value3) return arg3(), value;
          count = 0;
        }
      }
    } finally {
      this._pathCache = _pathCache;
    }
  }
  #f() {
    for (; this.stateStack.length || this.inSMaskMode;) this.restore();
    this.current.activeSMask = null, this.ctx.restore(), this.transparentCanvas && (this.ctx = this.compositeCtx, this.ctx.save(), this.ctx.setTransform(1, 0, 0, 1, 0, 0), this.ctx.drawImage(this.transparentCanvas, 0, 0), this.ctx.restore(), this.canvasFactory.destroy(this.transparentCanvasEntry), this.transparentCanvas = null, this.transparentCanvasEntry = null);
  }
  endDrawing() {
    this.#f();
    for (const smaskGroupCanvas of this.smaskGroupCanvases) this.canvasFactory.destroy(smaskGroupCanvas);
    this.smaskGroupCanvases.length = 0, this._clearPreparedSMask(), this.tempSMask = null, this.smaskStack.length = 0;
    for (const item of this.#h) this.#_(item);
    this.#h.length = 0, this.#r = null, this.#n = null, this.#a = null, this.#o = null, this.#l = 1, this.#u = null, this.#i = 0, this.#s = 0, this.cachedPatterns.clear();
    for (const item of this._cachedBitmapsMap.values()) {
      for (const item2 of item.values()) typeof HTMLCanvasElement < "u" && item2 instanceof HTMLCanvasElement && (item2.width = item2.height = 0);
      item.clear();
    }
    this._cachedBitmapsMap.clear(), this.#p();
  }
  #p() {
    if (this.pageColors) {
      const filter = this.filterFactory.addHCMFilter(this.pageColors.foreground, this.pageColors.background);
      if (filter !== "none") {
        const filter2 = this.ctx.filter;
        this.ctx.filter = filter, this.ctx.drawImage(this.ctx.canvas, 0, 0), this.ctx.filter = filter2;
      }
    }
  }
  _scaleImage(img, arg) {
    const width = img.width ?? img.displayWidth,
      height = img.height ?? img.displayHeight,
      value = Math.max(Math.hypot(arg[0], arg[1]), 1),
      value2 = Math.max(Math.hypot(arg[2], arg[3]), 1),
      list = [];
    let value3 = value,
      value4 = value2,
      value5 = width,
      value6 = height;
    for (; value3 > 2 && value5 > 1 || value4 > 2 && value6 > 1;) {
      let newWidth = value5,
        newHeight = value6;
      value3 > 2 && value5 > 1 && (newWidth = Math.ceil(value5 / 2), value3 /= value5 / newWidth), value4 > 2 && value6 > 1 && (newHeight = Math.ceil(value6 / 2), value4 /= value6 / newHeight), list.push({
        newWidth,
        newHeight
      }), value5 = newWidth, value6 = newHeight;
    }
    if (list.length === 0) return {
      img,
      paintWidth: width,
      paintHeight: height,
      tmpCanvas: null
    };
    if (list.length === 1) {
      const {
          newWidth,
          newHeight
        } = list[0],
        tmpCanvas2 = this.canvasFactory.create(newWidth, newHeight);
      return tmpCanvas2.context.drawImage(img, 0, 0, width, height, 0, 0, newWidth, newHeight), {
        img: tmpCanvas2.canvas,
        paintWidth: newWidth,
        paintHeight: newHeight,
        tmpCanvas: tmpCanvas2
      };
    }
    let tmpCanvas = this.canvasFactory.create(1, 1),
      value7 = this.canvasFactory.create(1, 1),
      paintWidth = width,
      paintHeight = height,
      canvas = img;
    for (const {
      newWidth,
      newHeight
    } of list) this.canvasFactory.reset(value7, newWidth, newHeight), value7.context.drawImage(canvas, 0, 0, paintWidth, paintHeight, 0, 0, newWidth, newHeight), [tmpCanvas, value7] = [value7, tmpCanvas], canvas = tmpCanvas.canvas, paintWidth = newWidth, paintHeight = newHeight;
    return this.canvasFactory.destroy(value7), {
      img: tmpCanvas.canvas,
      paintWidth,
      paintHeight,
      tmpCanvas
    };
  }
  _createMaskCanvas(arg, arg2) {
    const ctx = this.ctx,
      {
        width,
        height
      } = arg2,
      patternFill = this.current.patternFill,
      value = patternFill ? this.current.fillColor : ctx.fillStyle,
      value2 = fn_ut(ctx);
    let orInsertComputed, value3, img, value4;
    if ((arg2.bitmap || arg2.data) && arg2.count > 1) {
      const bitmap = arg2.bitmap || arg2.data.buffer;
      value3 = JSON.stringify(patternFill ? value2 : [value2.slice(0, 4), value]), orInsertComputed = this._cachedBitmapsMap.getOrInsertComputed(bitmap, makeMap);
      const canvas = orInsertComputed.get(value3);
      if (canvas && !patternFill) {
        const offsetX = Math.round(Math.min(value2[0], value2[2]) + value2[4]),
          offsetY = Math.round(Math.min(value2[1], value2[3]) + value2[5]);
        return this.dependencyTracker?.recordDependencies(arg, const_Zt2.transformAndFill), {
          canvas,
          offsetX,
          offsetY
        };
      }
      img = canvas;
    }
    img || (value4 = this.canvasFactory.create(width, height), fn__n(value4.context, arg2));
    let value5 = Util.transform(value2, [1 / width, 0, 0, -1 / height, 0, 0]);
    value5 = Util.transform(value5, [1, 0, 0, 1, 0, -height]);
    const value6 = float32Array.slice();
    Util.axialAlignedBoundingBox([0, 0, width, height], value5, value6);
    const [value7, value8, value9, value10] = value6,
      value11 = Math.round(value9 - value7) || 1,
      value12 = Math.round(value10 - value8) || 1,
      value13 = this.canvasFactory.create(value11, value12),
      context = value13.context,
      value14 = value7,
      value15 = value8;
    context.translate(-value14, -value15), context.transform(...value5);
    let tmpCanvas = null;
    if (!img) {
      const value17 = this._scaleImage(value4.canvas, fn_me(context));
      img = value17.img, tmpCanvas = value17.tmpCanvas, img !== value4.canvas && (this.canvasFactory.destroy(value4), value4 = null), orInsertComputed && patternFill && (orInsertComputed.set(value3, img), tmpCanvas = null, value4 = null);
    }
    context.imageSmoothingEnabled = fn_An(fn_ut(context), arg2.interpolate, this.pixelRatio), fn_js(context, img, 0, 0, img.width, img.height, 0, 0, width, height), tmpCanvas && this.canvasFactory.destroy(tmpCanvas), value4 && this.canvasFactory.destroy(value4), context.globalCompositeOperation = "source-in";
    const value16 = Util.transform(fn_me(context), [1, 0, 0, 1, -value14, -value15]);
    return context.fillStyle = patternFill ? value.getPattern(ctx, this, value16, const_Tt.FILL, arg) : value, context.fillRect(0, 0, width, height), orInsertComputed && !patternFill && orInsertComputed.set(value3, value13.canvas), this.dependencyTracker?.recordDependencies(arg, const_Zt2.transformAndFill), {
      canvas: value13.canvas,
      canvasEntry: orInsertComputed && !patternFill ? null : value13,
      offsetX: Math.round(value14),
      offsetY: Math.round(value15)
    };
  }
  setLineWidth(arg, lineWidth) {
    this.dependencyTracker?.recordSimpleData("lineWidth", arg), lineWidth !== this.current.lineWidth && (this._cachedScaleForStroking[0] = -1), this.current.lineWidth = lineWidth, this.ctx.lineWidth = lineWidth;
  }
  setLineCap(arg, arg2) {
    this.dependencyTracker?.recordSimpleData("lineCap", arg), this.ctx.lineCap = const_jc[arg2];
  }
  setLineJoin(arg, arg2) {
    this.dependencyTracker?.recordSimpleData("lineJoin", arg), this.ctx.lineJoin = const_Hc[arg2];
  }
  setMiterLimit(arg, miterLimit) {
    this.dependencyTracker?.recordSimpleData("miterLimit", arg), this.ctx.miterLimit = miterLimit;
  }
  setDash(arg, arg2, lineDashOffset) {
    this.dependencyTracker?.recordSimpleData("dash", arg);
    const ctx = this.ctx;
    ctx.setLineDash !== void 0 && (ctx.setLineDash(arg2), ctx.lineDashOffset = lineDashOffset);
  }
  setRenderingIntent(arg, arg2) {}
  setFlatness(arg, arg2) {}
  setGState(arg, arg2) {
    for (const [item, globalCompositeOperation] of arg2) switch (item) {
      case "LW":
        this.setLineWidth(arg, globalCompositeOperation);
        break;
      case "LC":
        this.setLineCap(arg, globalCompositeOperation);
        break;
      case "LJ":
        this.setLineJoin(arg, globalCompositeOperation);
        break;
      case "ML":
        this.setMiterLimit(arg, globalCompositeOperation);
        break;
      case "D":
        this.setDash(arg, globalCompositeOperation[0], globalCompositeOperation[1]);
        break;
      case "RI":
        this.setRenderingIntent(arg, globalCompositeOperation);
        break;
      case "FL":
        this.setFlatness(arg, globalCompositeOperation);
        break;
      case "Font":
        this.setFont(arg, globalCompositeOperation[0], globalCompositeOperation[1]);
        break;
      case "CA":
        this.dependencyTracker?.recordSimpleData("strokeAlpha", arg), this.current.strokeAlpha = globalCompositeOperation;
        break;
      case "ca":
        this.dependencyTracker?.recordSimpleData("fillAlpha", arg), this.ctx.globalAlpha = this.current.fillAlpha = globalCompositeOperation;
        break;
      case "BM":
        this.dependencyTracker?.recordSimpleData("globalCompositeOperation", arg), this.ctx.globalCompositeOperation = globalCompositeOperation;
        break;
      case "SMask":
        this.dependencyTracker?.recordSimpleData("SMask", arg), this.current.activeSMask = globalCompositeOperation ? this.tempSMask : null, this.current.activeSMask && (this.current.activeSMask.blendMode = this.ctx.globalCompositeOperation), this.tempSMask = null, this.checkSMaskState(arg);
        break;
      case "TR":
        {
          this.dependencyTracker?.recordSimpleData("filter", arg);
          let transferMaps = this.filterFactory.addFilter(globalCompositeOperation);
          this.ctx.filter = transferMaps;
          let transferMapsFallback = null;
          globalCompositeOperation && (transferMaps === "none" || !FeatureTest.isCanvasFilterSupported || this.ctx.filter === "none" || this.ctx.filter === "") && (this.ctx.filter = transferMaps = "none", transferMapsFallback = new Class_Uc(globalCompositeOperation)), this.current.transferMaps = transferMaps, (transferMapsFallback || this.current.transferMapsFallback) && (this.current.transferMapsFallback = transferMapsFallback, this.current.patternFill || (this.ctx.fillStyle = this.#A(this.current.fillColor)), this.current.patternStroke || (this.ctx.strokeStyle = this.#A(this.current.strokeColor)));
          break;
        }
    }
  }
  get inSMaskMode() {
    return !!this.suspendedCtx;
  }
  _clearPreparedSMask() {
    this.smaskPreparedEntry && (this.canvasFactory.destroy(this.smaskPreparedEntry), this.smaskPreparedEntry = null), this.smaskPreparedFor = null, this.smaskPreparedOffsetX = 0, this.smaskPreparedOffsetY = 0, this.smaskPreparedOOBAlpha = null;
  }
  _ensurePreparedSMask(arg) {
    arg !== this.smaskPreparedFor && (this._clearPreparedSMask(), this._prepareSMaskCanvas(arg));
  }
  checkSMaskState(arg) {
    const inSMaskMode = this.inSMaskMode;
    this.current.activeSMask && !inSMaskMode ? this.beginSMaskMode(arg) : !this.current.activeSMask && inSMaskMode ? this.endSMaskMode() : this.current.activeSMask && inSMaskMode && this._ensurePreparedSMask(this.current.activeSMask);
  }
  _prepareSMaskCanvas(smaskPreparedFor) {
    const {
        canvas,
        subtype,
        backdrop,
        transferMap
      } = smaskPreparedFor,
      value = subtype === "Luminosity" || subtype === "Alpha" && transferMap;
    if (!value && !(subtype === "Luminosity" && backdrop)) {
      this.smaskPreparedFor = smaskPreparedFor;
      return;
    }
    let value2;
    if (subtype === "Luminosity" && backdrop) {
      const [value7, value8, value9] = getRGBA(backdrop),
        value10 = Math.round(.3 * value7 + .59 * value8 + .11 * value9);
      value2 = transferMap?.[value10] ?? value10;
    } else value2 = transferMap?.[0] ?? 0;
    const count = 4,
      {
        width,
        height
      } = this.ctx.canvas,
      value3 = canvas.width * canvas.height,
      value4 = width * height < count * value3,
      value5 = value ? {
        url: subtype === "Alpha" ? this.filterFactory.addAlphaFilter(transferMap) : this.filterFactory.addLuminosityFilter(transferMap),
        subtype,
        transferMap
      } : null,
      value6 = subtype === "Luminosity" ? backdrop : null;
    let smaskPreparedEntry, smaskPreparedOffsetX, smaskPreparedOffsetY;
    value4 ? (smaskPreparedEntry = this._bakeSMaskCanvas(canvas, smaskPreparedFor.offsetX, smaskPreparedFor.offsetY, width, height, value6, value5), smaskPreparedOffsetX = 0, smaskPreparedOffsetY = 0) : (smaskPreparedEntry = this._bakeSMaskCanvas(canvas, 0, 0, canvas.width, canvas.height, value6, value5), smaskPreparedOffsetX = smaskPreparedFor.offsetX, smaskPreparedOffsetY = smaskPreparedFor.offsetY), this.smaskPreparedEntry = smaskPreparedEntry, this.smaskPreparedFor = smaskPreparedFor, this.smaskPreparedOffsetX = smaskPreparedOffsetX, this.smaskPreparedOffsetY = smaskPreparedOffsetY, this.smaskPreparedOOBAlpha = !value4 && value2 !== 0 ? value2 : null;
  }
  _bakeSMaskCanvas(arg, arg2, arg3, arg4, arg5, fillStyle, arg6) {
    !fillStyle && !arg6 && fn_nt("_bakeSMaskCanvas with neither backdrop nor filter");
    const value = this.canvasFactory.create(arg4, arg5),
      context = value.context;
    if (context.drawImage(arg, arg2, arg3), fillStyle && (context.globalCompositeOperation = "destination-atop", context.fillStyle = fillStyle, context.fillRect(0, 0, arg4, arg5)), !arg6) return value;
    const value2 = this.canvasFactory.create(arg4, arg5),
      context2 = value2.context;
    context2.filter = arg6.url;
    const value3 = FeatureTest.isCanvasFilterSupported && context2.filter !== "none" && context2.filter !== "";
    if (context2.drawImage(value.canvas, 0, 0), FeatureTest.isCanvasFilterSupported && (context2.filter = "none"), !value3) {
      const imageData = context2.getImageData(0, 0, arg4, arg5),
        {
          data
        } = imageData,
        {
          transferMap
        } = arg6;
      if (arg6.subtype === "Luminosity") for (let count = 0, length = data.length; count < length; count += 4) {
        const value4 = .3 * data[count] + .59 * data[count + 1] + .11 * data[count + 2] + .5 | 0;
        data[count] = data[count + 1] = data[count + 2] = 0, data[count + 3] = transferMap?.[value4] ?? value4;
      } else for (let count = 3, length = data.length; count < length; count += 4) data[count] = transferMap[data[count]];
      context2.putImageData(imageData, 0, 0);
    }
    return this.canvasFactory.destroy(value), value2;
  }
  beginSMaskMode(arg) {
    if (this.inSMaskMode) throw new Error("beginSMaskMode called while already in smask mode");
    const {
        width,
        height
      } = this.ctx.canvas,
      smaskScratchCanvas = this.canvasFactory.create(width, height);
    this.smaskScratchCanvas = smaskScratchCanvas, this.suspendedCtx = this.ctx;
    const value = this.ctx = smaskScratchCanvas.context;
    value.setTransform(this.suspendedCtx.getTransform()), fn_Fe(this.suspendedCtx, value), fn_bn(value, this.suspendedCtx), this._ensurePreparedSMask(this.current.activeSMask), this.setGState(arg, [["BM", "source-over"]]);
  }
  endSMaskMode() {
    if (!this.inSMaskMode) throw new Error("endSMaskMode called while not in smask mode");
    this.ctx._removeMirroring(), fn_Fe(this.ctx, this.suspendedCtx), this.ctx = this.suspendedCtx, this.suspendedCtx = null, this.canvasFactory.destroy(this.smaskScratchCanvas), this.smaskScratchCanvas = null, this._clearPreparedSMask();
  }
  #m(arg, arg2 = null, arg3 = 1) {
    const {
        width,
        height
      } = arg,
      value = arg2 ?? this.canvasFactory.create(width, height),
      context = value.context;
    arg3 = Math.round(arg3 * 255) / 255;
    const value2 = arg3 < 1;
    value2 && this.#c === void 0 && (this.#c = FeatureTest.isCanvasFilterSupported ? new Map() : "none");
    let orInsertComputed = "none";
    if (value2 && this.#c instanceof Map && (orInsertComputed = this.#c.getOrInsertComputed(arg3, () => this.filterFactory.addKnockoutFilter(arg3))), !value2 || orInsertComputed !== "none") return arg2 && (context.save(), context.setTransform(1, 0, 0, 1, 0, 0), context.clearRect(0, 0, width, height), context.restore()), context.filter = orInsertComputed, context.drawImage(arg, 0, 0), context.filter = "none", value;
    const imageData = arg.getContext("2d", {
        willReadFrequently: !0
      }).getImageData(0, 0, width, height),
      imageData2 = context.createImageData(width, height),
      data = imageData.data,
      data2 = imageData2.data,
      value3 = arg3 > 0 ? 1 / arg3 : 1e6;
    for (let count = 3, length = data.length; count < length; count += 4) data2[count] = Math.min(Math.round(data[count] * value3), 255);
    return context.putImageData(imageData2, 0, 0), value;
  }
  #d(arg, arg2, arg3, arg4) {
    let value = arg?.[arg2] ?? null;
    if (value && (value.canvas.width !== arg3 || value.canvas.height !== arg4) && (this.canvasFactory.destroy(value), value = null), !value) return value = this.canvasFactory.create(arg3, arg4), arg && (arg[arg2] = value), value;
    const context = value.context;
    return context.save(), context.setTransform(1, 0, 0, 1, 0, 0), context.clearRect(0, 0, arg3, arg4), context.restore(), value;
  }
  #g(arg, arg2, arg3 = {}) {
    const {
        backdropCanvas = null,
        destTransform = [1, 0, 0, 1, 0, 0],
        backdropOffset = [0, 0],
        reuseMaskEntry = null,
        poolMeta = null,
        sourceAlpha = 1,
        sourceFilter = "none",
        knockoutAlpha = 1
      } = arg3,
      {
        width,
        height
      } = arg2,
      value = this.#m(arg2, reuseMaskEntry, knockoutAlpha),
      globalCompositeOperation = arg.globalCompositeOperation;
    if (arg.save(), arg.setTransform(...destTransform), arg.globalAlpha = 1, FeatureTest.isCanvasFilterSupported && (arg.filter = "none"), arg.globalCompositeOperation = "destination-out", arg.drawImage(value.canvas, 0, 0), backdropCanvas) {
      const [value2, value3] = backdropOffset,
        value4 = this.#d(poolMeta, "knockoutBackdropEntry", width, height),
        context = value4.context;
      context.drawImage(backdropCanvas, value2, value3, width, height, 0, 0, width, height), context.globalCompositeOperation = "destination-in", context.drawImage(value.canvas, 0, 0), context.globalCompositeOperation = "source-over", arg.globalCompositeOperation = "destination-over", arg.drawImage(value4.canvas, 0, 0), poolMeta || this.canvasFactory.destroy(value4);
    }
    arg.globalCompositeOperation = globalCompositeOperation, arg.globalAlpha = sourceAlpha, FeatureTest.isCanvasFilterSupported && (arg.filter = sourceFilter ?? "none"), arg.drawImage(arg2, 0, 0), arg.restore(), reuseMaskEntry || this.canvasFactory.destroy(value);
  }
  #v(arg = 1) {
    if (this.#s === 0 || this.#i > 0 || !this.contentVisible) return !1;
    this.#i++, this.#l = arg;
    const value = this.#h.at(-1),
      {
        canvas
      } = this.ctx,
      value2 = this.#d(value, "knockoutTempEntry", canvas.width, canvas.height);
    this.#r = value2;
    const context = value2.context;
    return context.save(), context.setTransform(this.ctx.getTransform()), fn_Fe(this.ctx, context), this.#o = context.globalCompositeOperation, context.globalCompositeOperation = "source-over", fn_bn(context, this.ctx), this.#u = value, this.#n = this.ctx, this.#a = this.suspendedCtx, this.ctx = context, this.inSMaskMode && (this.suspendedCtx = context), !0;
  }
  #y(arg) {
    if (!arg) return;
    const value = this.#r,
      ctx = this.#n,
      suspendedCtx = this.#a,
      context = value.context;
    this.#r = null, this.#n = null, this.#a = null, this.inSMaskMode && this.suspendedCtx === context && this.ctx !== context && this.endSMaskMode(), this.inSMaskMode && (this.suspendedCtx = suspendedCtx), this.ctx._removeMirroring(), this.ctx.globalCompositeOperation = this.#o, this.#o = null, fn_Fe(this.ctx, ctx), this.ctx = ctx;
    const poolMeta = this.#u;
    this.#u = null;
    const knockoutAlpha = this.#l;
    this.#l = 1;
    try {
      this.#g(suspendedCtx ?? ctx, value.canvas, {
        backdropCanvas: poolMeta?.backdropCtx?.canvas ?? null,
        backdropOffset: poolMeta?.backdropCtx ? [poolMeta.offsetX, poolMeta.offsetY] : [0, 0],
        reuseMaskEntry: poolMeta?.knockoutMaskEntry ?? null,
        poolMeta,
        knockoutAlpha
      });
    } finally {
      context.restore(), this.#i--, poolMeta || this.canvasFactory.destroy(value);
    }
  }
  compose(arg) {
    if (!this.current.activeSMask) return;
    arg = arg ? [Math.floor(arg[0]), Math.floor(arg[1]), Math.ceil(arg[2]), Math.ceil(arg[3])] : [0, 0, this.ctx.canvas.width, this.ctx.canvas.height];
    const activeSMask = this.current.activeSMask,
      suspendedCtx = this.suspendedCtx,
      value = this.#i > 0 && suspendedCtx === this.ctx;
    this.composeSMask(value ? null : suspendedCtx, activeSMask, this.ctx, arg), !value && (this.ctx.save(), this.ctx.setTransform(1, 0, 0, 1, 0, 0), this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height), this.ctx.restore());
  }
  composeSMask(arg, arg2, arg3, arg4) {
    const value = arg4[0],
      value2 = arg4[1],
      value3 = arg4[2] - value,
      value4 = arg4[3] - value2;
    if (value3 === 0 || value4 === 0) return;
    const smaskPreparedEntry = this.smaskPreparedEntry;
    if (smaskPreparedEntry) {
      let value5 = value,
        value6 = value2,
        value7 = value3,
        value8 = value4;
      const smaskPreparedOOBAlpha = this.smaskPreparedOOBAlpha,
        value9 = smaskPreparedOOBAlpha !== null;
      if (value9) {
        value5 = Math.max(value, arg2.offsetX), value6 = Math.max(value2, arg2.offsetY);
        const value10 = Math.min(value + value3, arg2.offsetX + arg2.canvas.width),
          value11 = Math.min(value2 + value4, arg2.offsetY + arg2.canvas.height);
        value7 = value10 - value5, value8 = value11 - value6;
      }
      if (value7 > 0 && value8 > 0) {
        const value10 = value5 - this.smaskPreparedOffsetX,
          value11 = value6 - this.smaskPreparedOffsetY;
        arg3.save(), arg3.globalAlpha = 1, arg3.setTransform(1, 0, 0, 1, 0, 0);
        const path2D = new Path2D();
        path2D.rect(value5, value6, value7, value8), arg3.clip(path2D), arg3.globalCompositeOperation = "destination-in", arg3.drawImage(smaskPreparedEntry.canvas, value10, value11, value7, value8, value5, value6, value7, value8), arg3.restore();
      }
      value9 && smaskPreparedOOBAlpha < 255 && this._applySMaskOOBAlpha(arg3, value, value2, value3, value4, value5, value6, value5 + value7, value6 + value8, smaskPreparedOOBAlpha);
    } else this.genericComposeSMask(arg2, arg3, value3, value4, value, value2);
    arg && (arg.save(), arg.globalAlpha = 1, arg.globalCompositeOperation = arg2.blendMode || "source-over", arg.setTransform(1, 0, 0, 1, 0, 0), arg.drawImage(arg3.canvas, value, value2, value3, value4, value, value2, value3, value4), arg.restore());
  }
  _applySMaskOOBAlpha(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10) {
    const value = arg6 < arg8 && arg7 < arg9;
    if (value && arg6 === arg2 && arg7 === arg3 && arg8 === arg2 + arg4 && arg9 === arg3 + arg5) return;
    const path2D = new Path2D();
    path2D.rect(arg2, arg3, arg4, arg5), value && path2D.rect(arg6, arg7, arg8 - arg6, arg9 - arg7), arg.save(), arg.globalAlpha = arg10 / 255, arg.setTransform(1, 0, 0, 1, 0, 0), arg.clip(path2D, "evenodd"), arg.globalCompositeOperation = "destination-in", arg.fillStyle = "#000000", arg.fillRect(arg2, arg3, arg4, arg5), arg.restore();
  }
  genericComposeSMask(arg, arg2, arg3, arg4, arg5, arg6) {
    const {
      context,
      offsetX,
      offsetY
    } = arg;
    arg2.save(), arg2.globalAlpha = 1, arg2.setTransform(1, 0, 0, 1, 0, 0);
    const path2D = new Path2D();
    path2D.rect(arg5, arg6, arg3, arg4), arg2.clip(path2D), arg2.globalCompositeOperation = "destination-in", arg2.drawImage(context.canvas, arg5 - offsetX, arg6 - offsetY, arg3, arg4, arg5, arg6, arg3, arg4), arg2.restore();
  }
  save(arg) {
    this.inSMaskMode && fn_Fe(this.ctx, this.suspendedCtx), this.ctx.save();
    const current = this.current;
    this.stateStack.push(current), this.current = current.clone(), this.dependencyTracker?.save(arg);
  }
  restore(arg) {
    if (this.dependencyTracker?.restore(arg), this.stateStack.length === 0) {
      this.inSMaskMode && this.endSMaskMode();
      return;
    }
    this.current = this.stateStack.pop(), this.ctx.restore(), this.inSMaskMode && (fn_Fe(this.suspendedCtx, this.ctx), this.ctx.setTransform(this.suspendedCtx.getTransform())), this.checkSMaskState(arg), this.pendingClip = null, this._cachedScaleForStroking[0] = -1;
  }
  resetGraphicsState() {
    const {
        clipBox,
        transferMaps,
        transferMapsFallback
      } = this.current,
      value = this.current = new Class_Si(0, 0);
    value.clipBox = clipBox, value.transferMaps = transferMaps, value.transferMapsFallback = transferMapsFallback;
    const ctx = this.ctx;
    ctx.lineWidth = 1, ctx.lineCap = "butt", ctx.lineJoin = "miter", ctx.miterLimit = 10, ctx.setLineDash !== void 0 && (ctx.setLineDash([]), ctx.lineDashOffset = 0), this._cachedScaleForStroking[0] = -1;
  }
  transform(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
    this.dependencyTracker?.recordIncrementalData("transform", arg), this.ctx.transform(arg2, arg3, arg4, arg5, arg6, arg7), this._cachedScaleForStroking[0] = -1;
  }
  constructPath(_pathStartIdx, arg, arg2, arg3) {
    let path2D = this._pathCache.get(_pathStartIdx);
    if (!arg3) {
      path2D || (path2D = new Path2D(), this._pathCache.set(_pathStartIdx, path2D)), arg !== OPS.stroke && arg !== OPS.closeStroke && (this.current.tilingPatternDims = null), this[arg](_pathStartIdx, path2D);
      return;
    }
    if (this.dependencyTracker !== null) {
      const value = arg === OPS.stroke ? this.current.lineWidth / 2 : 0;
      this.dependencyTracker.resetBBox(_pathStartIdx).recordBBox(_pathStartIdx, this.ctx, arg3[0] - value, arg3[2] + value, arg3[1] - value, arg3[3] + value).recordDependencies(_pathStartIdx, ["transform"]);
    }
    path2D || (path2D = fn_da(arg2[0]), this._pathCache.set(_pathStartIdx, path2D)), Util.axialAlignedBoundingBox(arg3, fn_ut(this.ctx), this.current.minMax);
    const tilingPatternDims = this.current.tilingPatternDims;
    if (tilingPatternDims && arg !== OPS.stroke && arg !== OPS.closeStroke && this.current.fillColor instanceof Class__s) {
      const value = Util.intersect(this.current.clipBox, this.current.minMax);
      value ? this.current.fillColor.updatePatternDims(value, tilingPatternDims) : this.current.tilingPatternDims = null;
    }
    this[arg](_pathStartIdx, path2D), this._pathStartIdx = _pathStartIdx;
  }
  closePath(arg) {
    this.ctx.closePath();
  }
  stroke(arg, arg2, arg3 = !0) {
    const value = arg3 && this.#v(this.current.strokeAlpha),
      ctx = this.ctx,
      strokeColor = this.current.strokeColor;
    if (ctx.globalAlpha = this.current.strokeAlpha, this.contentVisible) if (typeof strokeColor == "object" && strokeColor?.getPattern) {
      const value2 = strokeColor.isModifyingCurrentTransform() ? ctx.getTransform() : null;
      if (ctx.save(), ctx.strokeStyle = strokeColor.getPattern(ctx, this, fn_me(ctx), const_Tt.STROKE, arg), value2) {
        const path2D = new Path2D();
        path2D.addPath(arg2, ctx.getTransform().invertSelf().multiplySelf(value2)), arg2 = path2D;
      }
      this.rescaleAndStroke(arg2, !1), ctx.restore();
    } else this.rescaleAndStroke(arg2, !0);
    this.dependencyTracker?.recordDependencies(arg, const_Zt2.stroke), arg3 && this.consumePath(arg, arg2, this.current.getClippedPathBoundingBox(const_Tt.STROKE, fn_ut(this.ctx))), ctx.globalAlpha = this.current.fillAlpha, this.#y(value);
  }
  closeStroke(arg, arg2) {
    this.stroke(arg, arg2);
  }
  fill(arg, arg2, arg3 = !0) {
    const value = arg3 && this.#v(this.current.fillAlpha),
      ctx = this.ctx,
      fillColor = this.current.fillColor,
      patternFill = this.current.patternFill;
    let value2 = !1;
    const clippedPathBoundingBox = this.current.getClippedPathBoundingBox();
    if (this.dependencyTracker?.recordDependencies(arg, const_Zt2.fill), patternFill) {
      const tilingPatternDims = this.current.tilingPatternDims,
        value3 = tilingPatternDims && fillColor.canSkipPatternCanvas(tilingPatternDims);
      if (value3) {
        const {
          pendingClip,
          pendingEOFill
        } = this;
        this.pendingClip = null, this.pendingEOFill = !1, fillColor.drawPattern(this, arg2, pendingEOFill, value3, arg), this.pendingClip = pendingClip, arg3 && this.consumePath(arg, arg2, clippedPathBoundingBox), this.current.tilingPatternDims = null, this.#y(value);
        return;
      }
      const value4 = fillColor.isModifyingCurrentTransform() ? ctx.getTransform() : null;
      if (this.dependencyTracker?.save(arg), ctx.save(), ctx.fillStyle = fillColor.getPattern(ctx, this, fn_me(ctx), const_Tt.FILL, arg), value4) {
        const path2D = new Path2D();
        path2D.addPath(arg2, ctx.getTransform().invertSelf().multiplySelf(value4)), arg2 = path2D;
      }
      value2 = !0;
    }
    this.contentVisible && clippedPathBoundingBox !== null && (this.pendingEOFill ? (ctx.fill(arg2, "evenodd"), this.pendingEOFill = !1) : ctx.fill(arg2)), value2 && (ctx.restore(), this.dependencyTracker?.restore(arg)), arg3 && this.consumePath(arg, arg2, clippedPathBoundingBox), this.#y(value);
  }
  eoFill(arg, arg2) {
    this.pendingEOFill = !0, this.fill(arg, arg2);
  }
  fillStroke(arg, arg2) {
    const value = this.#v(Math.min(this.current.fillAlpha, this.current.strokeAlpha));
    this.fill(arg, arg2, !1), this.stroke(arg, arg2, !1), this.consumePath(arg, arg2), this.#y(value);
  }
  eoFillStroke(arg, arg2) {
    this.pendingEOFill = !0, this.fillStroke(arg, arg2);
  }
  closeFillStroke(arg, arg2) {
    this.fillStroke(arg, arg2);
  }
  closeEOFillStroke(arg, arg2) {
    this.pendingEOFill = !0, this.fillStroke(arg, arg2);
  }
  endPath(arg, arg2) {
    this.consumePath(arg, arg2);
  }
  rawFillPath(arg, arg2) {
    const value = this.#v(this.current.fillAlpha);
    this.ctx.fill(arg2), this.dependencyTracker?.recordDependencies(arg, const_Zt2.rawFillPath).recordOperation(arg), this.#y(value);
  }
  clip(arg) {
    this.dependencyTracker?.recordFutureForcedDependency("clipMode", arg), this.pendingClip = const_Sc;
  }
  eoClip(arg) {
    this.dependencyTracker?.recordFutureForcedDependency("clipMode", arg), this.pendingClip = const_Sn3;
  }
  beginText(arg) {
    this.current.textMatrix = null, this.current.textMatrixScale = 1, this.current.x = this.current.lineX = 0, this.current.y = this.current.lineY = 0, this.dependencyTracker?.recordOpenMarker(arg).resetIncrementalData("sameLineText").resetIncrementalData("moveText", arg);
  }
  endText(arg) {
    const pendingTextPaths = this.pendingTextPaths,
      ctx = this.ctx;
    if (this.dependencyTracker) {
      const {
        dependencyTracker
      } = this;
      pendingTextPaths !== void 0 && dependencyTracker.recordFutureForcedDependency("textClip", dependencyTracker.getOpenMarker()).recordFutureForcedDependency("textClip", arg), dependencyTracker.recordCloseMarker(arg);
    }
    if (pendingTextPaths !== void 0) {
      const path2D = new Path2D(),
        value = ctx.getTransform().invertSelf();
      for (const {
        transform,
        x: pendingTextPath,
        y: pendingTextPath2,
        fontSize,
        path
      } of pendingTextPaths) path && path2D.addPath(path, new DOMMatrix(transform).preMultiplySelf(value).translate(pendingTextPath, pendingTextPath2).scale(fontSize, -fontSize));
      ctx.clip(path2D);
    }
    delete this.pendingTextPaths;
  }
  setCharSpacing(arg, charSpacing) {
    this.dependencyTracker?.recordSimpleData("charSpacing", arg), this.current.charSpacing = charSpacing;
  }
  setWordSpacing(arg, wordSpacing) {
    this.dependencyTracker?.recordSimpleData("wordSpacing", arg), this.current.wordSpacing = wordSpacing;
  }
  setHScale(arg, arg2) {
    this.dependencyTracker?.recordSimpleData("hScale", arg), this.current.textHScale = arg2 / 100;
  }
  setLeading(arg, arg2) {
    this.dependencyTracker?.recordSimpleData("leading", arg), this.current.leading = -arg2;
  }
  setFont(arg, arg2, fontSize) {
    this.dependencyTracker?.recordSimpleData("font", arg).recordSimpleDataFromNamed("fontObj", arg2, arg);
    const font = this.commonObjs.get(arg2),
      current = this.current;
    if (!font) throw new Error(`Can't find font for ${arg2}`);
    if (current.fontMatrix = font.fontMatrix || const_Xi, (current.fontMatrix[0] === 0 || current.fontMatrix[3] === 0) && fn_z("Invalid font matrix for font " + arg2), fontSize < 0 ? (fontSize = -fontSize, current.fontDirection = -1) : current.fontDirection = 1, this.current.font = font, this.current.fontSize = fontSize, font.isType3Font) return;
    const loadedName = font.loadedName || "sans-serif",
      css = font.systemFontInfo?.css || `"${loadedName}", ${font.fallbackName}`;
    let value = "normal";
    font.black ? value = "900" : font.bold && (value = "bold");
    const value2 = font.italic ? "italic" : "normal",
      value3 = MathClamp(fontSize, const_Dc, const_Nc);
    this.current.fontSizeScale = fontSize / value3, this.ctx.font = `${value2} ${value} ${value3}px ${css}`;
  }
  setTextRenderingMode(arg, textRenderingMode) {
    this.dependencyTracker?.recordSimpleData("textRenderingMode", arg), this.current.textRenderingMode = textRenderingMode;
  }
  setTextRise(arg, textRise) {
    this.dependencyTracker?.recordSimpleData("textRise", arg), this.current.textRise = textRise;
  }
  moveText(arg, lineX, lineY) {
    this.dependencyTracker?.resetIncrementalData("sameLineText").recordIncrementalData("moveText", arg), this.current.x = this.current.lineX += lineX, this.current.y = this.current.lineY += lineY;
  }
  setLeadingMoveText(arg, arg2, arg3) {
    this.setLeading(arg, -arg3), this.moveText(arg, arg2, arg3);
  }
  setTextMatrix(arg, textMatrix) {
    this.dependencyTracker?.resetIncrementalData("sameLineText").recordSimpleData("textMatrix", arg);
    const {
      current
    } = this;
    current.textMatrix = textMatrix, current.textMatrixScale = Math.hypot(textMatrix[0], textMatrix[1]), current.x = current.lineX = 0, current.y = current.lineY = 0;
  }
  nextLine(arg) {
    this.moveText(arg, 0, this.current.leading), this.dependencyTracker?.recordIncrementalData("moveText", this.dependencyTracker.getSimpleIndex("leading") ?? arg);
  }
  #b(arg, arg2, arg3) {
    const path2D = new Path2D();
    return path2D.addPath(arg, new DOMMatrix(arg3).invertSelf().multiplySelf(arg2)), path2D;
  }
  paintChar(arg, arg2, arg3, arg4, arg5, arg6) {
    const ctx = this.ctx,
      current = this.current,
      font = current.font,
      textRenderingMode = current.textRenderingMode,
      fontSize = current.fontSize / current.fontSizeScale,
      value = textRenderingMode & const_Et.FILL_STROKE_MASK,
      value2 = !!(textRenderingMode & const_Et.ADD_TO_PATH_FLAG),
      patternFill = current.patternFill && !font.missingFile,
      patternStroke = current.patternStroke && !font.missingFile;
    let path;
    if ((font.disableFontFace || value2 || patternFill || patternStroke) && !font.missingFile && (path = font.getPathGenerator(this.commonObjs, arg2)), path && (font.disableFontFace || patternFill || patternStroke)) {
      ctx.save(), ctx.translate(arg3, arg4), ctx.scale(fontSize, -fontSize), this.dependencyTracker?.recordCharacterBBox(arg, ctx, font);
      let transform;
      if (value === const_Et.FILL || value === const_Et.FILL_STROKE) if (arg5) {
        transform = ctx.getTransform(), ctx.setTransform(...arg5);
        const value3 = this.#b(path, transform, arg5);
        ctx.fill(value3);
      } else ctx.fill(path);
      if (value === const_Et.STROKE || value === const_Et.FILL_STROKE) if (arg6) {
        transform ||= ctx.getTransform(), ctx.setTransform(...arg6);
        const {
            a: value3,
            b: value4,
            c: value5,
            d: value6
          } = transform,
          value7 = Util.inverseTransform(arg6),
          value8 = Util.transform([value3, value4, value5, value6, 0, 0], value7);
        Util.singularValueDecompose2dScale(value8, float32Array2), ctx.lineWidth *= Math.max(float32Array2[0], float32Array2[1]) / fontSize, ctx.stroke(this.#b(path, transform, arg6));
      } else ctx.lineWidth /= fontSize, ctx.stroke(path);
      ctx.restore();
    } else (value === const_Et.FILL || value === const_Et.FILL_STROKE) && (ctx.fillText(arg2, arg3, arg4), this.dependencyTracker?.recordCharacterBBox(arg, ctx, font, fontSize, arg3, arg4, () => ctx.measureText(arg2))), (value === const_Et.STROKE || value === const_Et.FILL_STROKE) && (this.dependencyTracker && this.dependencyTracker?.recordCharacterBBox(arg, ctx, font, fontSize, arg3, arg4, () => ctx.measureText(arg2)).recordDependencies(arg, const_Zt2.stroke), ctx.strokeText(arg2, arg3, arg4));
    value2 && ((this.pendingTextPaths ||= []).push({
      transform: fn_ut(ctx),
      x: arg3,
      y: arg4,
      fontSize,
      path
    }), this.dependencyTracker?.recordCharacterBBox(arg, ctx, font, fontSize, arg3, arg4));
  }
  get isFontSubpixelAAEnabled() {
    const value = this.canvasFactory.create(10, 10),
      context = value.context;
    context.scale(1.5, 1), context.fillText("I", 0, 10);
    const data = context.getImageData(0, 0, 10, 10).data;
    this.canvasFactory.destroy(value);
    let value2 = !1;
    for (let count = 3; count < data.length; count += 4) if (data[count] > 0 && data[count] < 255) {
      value2 = !0;
      break;
    }
    return shadow(this, "isFontSubpixelAAEnabled", value2);
  }
  #w(arg, arg2, arg3) {
    const ctx = this.ctx;
    ctx.save();
    const pattern = arg.getPattern(ctx, this, fn_me(ctx), arg2, arg3),
      value = fn_ut(ctx);
    return ctx.restore(), [pattern, value];
  }
  showText(arg, arg2) {
    this.dependencyTracker && (this.dependencyTracker.recordDependencies(arg, const_Zt2.showText).resetBBox(arg), this.current.textRenderingMode & const_Et.ADD_TO_PATH_FLAG && this.dependencyTracker.recordFutureForcedDependency("textClip", arg).inheritPendingDependenciesAsFutureForcedDependencies());
    const current = this.current,
      font = current.font;
    if (font.isType3Font) {
      const value12 = this.#v(current.fillAlpha);
      this.showType3Text(arg, arg2), this.dependencyTracker?.recordShowTextOperation(arg), this.#y(value12);
      return;
    }
    const fontSize = current.fontSize;
    if (fontSize === 0) {
      this.dependencyTracker?.recordOperation(arg);
      return;
    }
    const value = this.#v(current.fillAlpha),
      ctx = this.ctx,
      fontSizeScale = current.fontSizeScale,
      charSpacing = current.charSpacing,
      wordSpacing = current.wordSpacing,
      fontDirection = current.fontDirection,
      value2 = current.textHScale * fontDirection,
      length = arg2.length,
      vertical = font.vertical,
      value3 = vertical ? 1 : -1,
      value4 = fontSize * current.fontMatrix[0],
      value5 = current.textRenderingMode === const_Et.FILL && !font.disableFontFace && !current.patternFill;
    ctx.save(), current.textMatrix && ctx.transform(...current.textMatrix), ctx.translate(current.x, current.y + current.textRise), fontDirection > 0 ? ctx.scale(value2, -1) : ctx.scale(value2, 1);
    let value6, value7;
    const value8 = current.textRenderingMode & const_Et.FILL_STROKE_MASK,
      value9 = value8 === const_Et.FILL || value8 === const_Et.FILL_STROKE,
      value10 = value8 === const_Et.STROKE || value8 === const_Et.FILL_STROKE;
    let lineWidth = current.lineWidth;
    const textMatrixScale = current.textMatrixScale;
    if (textMatrixScale === 0 || lineWidth === 0 ? value10 && (lineWidth = this.getSinglePixelWidth()) : lineWidth /= textMatrixScale, fontSizeScale !== 1 && (ctx.scale(fontSizeScale, fontSizeScale), lineWidth /= fontSizeScale), ctx.lineWidth = lineWidth, value9 && current.patternFill && ([ctx.fillStyle, value6] = this.#w(current.fillColor, const_Tt.FILL, arg)), value10 && current.patternStroke && ([ctx.strokeStyle, value7] = this.#w(current.strokeColor, const_Tt.STROKE, arg)), font.isInvalidPDFjsFont) {
      const list = [];
      let width = 0;
      for (const item of arg2) list.push(item.unicode), width += item.width;
      const value12 = list.join("");
      if (ctx.fillText(value12, 0, 0), this.dependencyTracker !== null) {
        const value13 = ctx.measureText(value12);
        this.dependencyTracker.recordBBox(arg, this.ctx, -value13.actualBoundingBoxLeft, value13.actualBoundingBoxRight, -value13.actualBoundingBoxAscent, value13.actualBoundingBoxDescent).recordShowTextOperation(arg);
      }
      current.x += width * value4 * value2, ctx.restore(), this.compose(), this.#y(value);
      return;
    }
    let count = 0,
      value11,
      map2 = null;
    for (value11 = 0; value11 < length; ++value11) {
      const value12 = arg2[value11];
      if (typeof value12 == "number") {
        count += value3 * value12 * fontSize / 1e3;
        continue;
      }
      let value13 = !1;
      const value14 = (value12.isSpace ? wordSpacing : 0) + charSpacing,
        fontChar = value12.fontChar,
        accent = value12.accent;
      let value15,
        value16,
        value17,
        width = value12.width;
      if (vertical) {
        const vmetric = value12.vmetric,
          value20 = -vmetric[1] * value4,
          value21 = vmetric[2] * value4;
        if (width = -vmetric[0], value15 = value20 / fontSizeScale, value16 = (count + value21) / fontSizeScale, value12.isRotated) {
          value17 = ctx.measureText(fontChar);
          const value22 = value4 / fontSizeScale,
            value23 = value12.width / 2 * value22,
            value24 = value15 + value23;
          value15 = value16 - (880 - 1e3 / 2) * value22 - value23, value16 = (value17.actualBoundingBoxAscent - value17.actualBoundingBoxDescent) / 2 - value24, value13 = !0, ctx.save(), ctx.rotate(Math.PI / 2);
        }
      } else value15 = count / fontSizeScale, value16 = 0;
      const value18 = value12.isRotated ? value12.width : width;
      let count2 = 1;
      if ((font.remeasure || value12.isRotated) && value18 > 0) {
        value17 ??= ctx.measureText(fontChar);
        const value20 = value17.width * 1e3 / fontSize * fontSizeScale;
        value18 < value20 && this.isFontSubpixelAAEnabled ? (count2 = value18 / value20, value13 || (value13 = !0, ctx.save()), ctx.scale(count2, 1), value15 /= count2) : value18 !== value20 && (value15 += (value18 - value20) / 2e3 * fontSize / fontSizeScale);
      }
      if (value13 && font.missingFile && (value6 || value7) && (map2 ||= new Map(), [ctx.fillStyle, ctx.strokeStyle] = map2.getOrInsertComputed(value12.isRotated ? -count2 : count2, () => [value6 ? this.#w(current.fillColor, const_Tt.FILL, arg)[0] : ctx.fillStyle, value7 ? this.#w(current.strokeColor, const_Tt.STROKE, arg)[0] : ctx.strokeStyle])), this.contentVisible && (value12.isInFont || font.missingFile)) {
        if (value5 && !accent) ctx.fillText(fontChar, value15, value16), this.dependencyTracker?.recordCharacterBBox(arg, ctx, value17 ? {
          bbox: null
        } : font, fontSize / fontSizeScale, value15, value16, () => value17 ?? ctx.measureText(fontChar));else if (this.paintChar(arg, fontChar, value15, value16, value6, value7), accent) {
          const value20 = value15 + fontSize * accent.offset.x / fontSizeScale,
            value21 = value16 - fontSize * accent.offset.y / fontSizeScale;
          this.paintChar(arg, accent.fontChar, value20, value21, value6, value7);
        }
      }
      const value19 = vertical ? width * value4 - value14 * fontDirection : width * value4 + value14 * fontDirection;
      count += value19, value13 && ctx.restore();
    }
    vertical ? current.y -= count : current.x += count * value2, ctx.restore(), this.compose(), this.dependencyTracker?.recordShowTextOperation(arg), this.#y(value);
  }
  showType3Text(arg, arg2) {
    const ctx = this.ctx,
      current = this.current,
      font = current.font,
      fontSize = current.fontSize,
      fontDirection = current.fontDirection,
      value = font.vertical ? 1 : -1,
      charSpacing = current.charSpacing,
      wordSpacing = current.wordSpacing,
      value2 = current.textHScale * fontDirection,
      fontMatrix = current.fontMatrix || const_Xi,
      length = arg2.length,
      value3 = current.textRenderingMode !== const_Et.INVISIBLE;
    let value4, value5, value6, value7;
    if (fontSize === 0) return;
    this._cachedScaleForStroking[0] = -1, ctx.save(), current.textMatrix && ctx.transform(...current.textMatrix), ctx.translate(current.x, current.y + current.textRise), ctx.scale(value2, fontDirection);
    const dependencyTracker = this.dependencyTracker;
    this.dependencyTracker = dependencyTracker ? new Class_Ts(dependencyTracker, arg) : null;
    try {
      for (value4 = 0; value4 < length; ++value4) {
        if (value5 = arg2[value4], typeof value5 == "number") {
          value7 = value * value5 * fontSize / 1e3, this.ctx.translate(value7, 0), current.x += value7 * value2;
          continue;
        }
        const value8 = (value5.isSpace ? wordSpacing : 0) + charSpacing,
          value9 = font.charProcOperatorList.get(value5.operatorListId);
        value9 ? this.contentVisible && value3 && (this.save(), ctx.scale(fontSize, fontSize), ctx.transform(...fontMatrix), this.executeOperatorList(value9), this.restore()) : fn_z(`Type3 character "${value5.operatorListId}" is not available.`), value6 = value5.width * fontMatrix[0] * fontSize + value8 * fontDirection, ctx.translate(value6, 0), current.x += value6 * value2;
      }
    } finally {
      dependencyTracker && (this.dependencyTracker = dependencyTracker);
    }
    ctx.restore();
  }
  setCharWidth(arg, arg2, arg3) {}
  setCharWidthAndBounds(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
    const path2D = new Path2D();
    path2D.rect(arg4, arg5, arg6 - arg4, arg7 - arg5), this.ctx.clip(path2D), this.dependencyTracker?.recordBBox(arg, this.ctx, arg4, arg6, arg5, arg7).recordClipBox(arg, this.ctx, arg4, arg6, arg5, arg7), this.endPath(arg);
  }
  getColorN_Pattern(arg, arg2) {
    let value;
    if (arg2[0] === "TilingPattern") {
      const baseTransform = this.baseTransform || fn_ut(this.ctx),
        value2 = {
          createCanvasGraphics: (arg3, arg4) => new Class_Ce(arg3, this.commonObjs, this.objs, this.canvasFactory, this.filterFactory, {
            optionalContentConfig: this.optionalContentConfig,
            markedContentStack: this.markedContentStack,
            pixelRatio: this.pixelRatio
          }, void 0, void 0, this.dependencyTracker ? new Class_Ts(this.dependencyTracker, arg4, !0) : null)
        };
      value = new Class__s(arg2, this.ctx, value2, baseTransform);
    } else value = this._getPattern(arg, arg2[1], arg2[2]);
    return value;
  }
  setStrokeColorN(arg, ...arg2) {
    this.dependencyTracker?.recordSimpleData("strokeColor", arg), this.current.strokeColor = this.getColorN_Pattern(arg, arg2), this.current.patternStroke = !0;
  }
  setFillColorN(arg, ...arg2) {
    this.dependencyTracker?.recordSimpleData("fillColor", arg);
    const value = this.current.fillColor = this.getColorN_Pattern(arg, arg2);
    this.current.patternFill = !0, this.current.tilingPatternDims = value instanceof Class__s ? [0, 0, 0, 0] : null;
  }
  #A(arg) {
    return this.current.transferMapsFallback?.applyToColor(arg) ?? arg;
  }
  setStrokeRGBColor(arg, strokeColor) {
    this.dependencyTracker?.recordSimpleData("strokeColor", arg), this.current.strokeColor = strokeColor, this.ctx.strokeStyle = this.#A(strokeColor), this.current.patternStroke = !1;
  }
  setStrokeTransparent(arg) {
    this.dependencyTracker?.recordSimpleData("strokeColor", arg), this.ctx.strokeStyle = this.current.strokeColor = "transparent", this.current.patternStroke = !1;
  }
  setFillRGBColor(arg, fillColor) {
    this.dependencyTracker?.recordSimpleData("fillColor", arg), this.current.fillColor = fillColor, this.ctx.fillStyle = this.#A(fillColor), this.current.patternFill = !1, this.current.tilingPatternDims = null;
  }
  setFillTransparent(arg) {
    this.dependencyTracker?.recordSimpleData("fillColor", arg), this.ctx.fillStyle = this.current.fillColor = "transparent", this.current.patternFill = !1, this.current.tilingPatternDims = null;
  }
  _getPattern(arg, arg2, matrix = null) {
    const orInsertComputed = this.cachedPatterns.getOrInsertComputed(arg2, () => fn_Rc(this.getObject(arg, arg2)));
    return matrix && (orInsertComputed.matrix = matrix), orInsertComputed;
  }
  shadingFill(arg, arg2) {
    if (!this.contentVisible) return;
    const value = this.#v(this.current.fillAlpha),
      ctx = this.ctx;
    this.save(arg);
    const value2 = this._getPattern(arg, arg2);
    ctx.fillStyle = value2.getPattern(ctx, this, fn_me(ctx), const_Tt.SHADING, arg);
    const value3 = fn_me(ctx);
    if (value3) {
      const {
          width,
          height
        } = ctx.canvas,
        value4 = float32Array.slice();
      Util.axialAlignedBoundingBox([0, 0, width, height], value3, value4);
      const [value5, value6, value7, value8] = value4;
      this.ctx.fillRect(value5, value6, value7 - value5, value8 - value6);
    } else this.ctx.fillRect(-1e10, -1e10, 2e10, 2e10);
    this.dependencyTracker?.resetBBox(arg).recordFullPageBBox(arg).recordDependencies(arg, const_Zt2.transform).recordDependencies(arg, const_Zt2.fill).recordOperation(arg), this.compose(this.current.getClippedPathBoundingBox()), this.restore(arg), this.#y(value);
  }
  beginInlineImage() {
    fn_nt("Should not call beginInlineImage");
  }
  beginImageData() {
    fn_nt("Should not call beginImageData");
  }
  paintFormXObjectBegin(arg, arg2, arg3) {
    if (this.contentVisible && (this.save(arg), this.baseTransformStack.push(this.baseTransform), arg2 && this.transform(arg, ...arg2), this.baseTransform = fn_ut(this.ctx), arg3)) {
      Util.axialAlignedBoundingBox(arg3, this.baseTransform, this.current.minMax);
      const [value, value2, value3, value4] = arg3,
        path2D = new Path2D();
      path2D.rect(value, value2, value3 - value, value4 - value2), this.ctx.clip(path2D), this.dependencyTracker?.recordClipBox(arg, this.ctx, value, value3, value2, value4), this.endPath(arg);
    }
  }
  paintFormXObjectEnd(arg) {
    this.contentVisible && (this.restore(arg), this.baseTransform = this.baseTransformStack.pop());
  }
  beginGroup(arg, arg2) {
    if (!this.contentVisible) return;
    this.save(arg);
    const {
      inSMaskMode
    } = this;
    inSMaskMode && (this.endSMaskMode(), this.current.activeSMask = null);
    const ctx = this.ctx;
    if ((!arg2.needsIsolation || !arg2.isolated && !arg2.hasSoftMask) && !arg2.knockout && !arg2.isGray && this.#s === 0 && ctx.globalAlpha === 1 && ctx.globalCompositeOperation === "source-over" && !inSMaskMode) {
      if (arg2.bbox) {
        let path2D = new Path2D();
        const [value7, value8, value9, value10] = arg2.bbox;
        if (path2D.rect(value7, value8, value9 - value7, value10 - value8), arg2.matrix) {
          const path2D2 = new Path2D();
          path2D2.addPath(path2D, new DOMMatrix(arg2.matrix)), path2D = path2D2;
        }
        ctx.clip(path2D);
      }
      this.groupStack.push(null), this.#h.push(null), this.groupLevel++;
      return;
    }
    !arg2.isolated && !arg2.knockout && this.#s === 0 && fn_Si("TODO: Fully support non-isolated non-knockout groups.");
    const value = fn_ut(ctx);
    arg2.matrix && ctx.transform(...arg2.matrix);
    const list = [0, 0, ctx.canvas.width, ctx.canvas.height];
    let value2;
    arg2.bbox ? (value2 = float32Array.slice(), Util.axialAlignedBoundingBox(arg2.bbox, fn_ut(ctx), value2), value2 = Util.intersect(value2, list) || [0, 0, 0, 0]) : value2 = list;
    const offsetX = Math.floor(value2[0]),
      offsetY = Math.floor(value2[1]),
      value3 = Math.max(Math.ceil(value2[2]) - offsetX, 1),
      value4 = Math.max(Math.ceil(value2[3]) - offsetY, 1);
    this.current.startNewPathAndClipBox([0, 0, value3, value4]);
    const value5 = this.canvasFactory.create(value3, value4);
    arg2.smask && this.smaskGroupCanvases.push(value5);
    const context = value5.context,
      backdropCtx = arg2.knockout && !arg2.isolated ? ctx : null,
      hasInnerBackdrop = !arg2.isolated && !arg2.knockout && !arg2.smask && arg2.needsIsolation && this.#s > 0,
      knockoutMaskEntry = arg2.knockout ? this.canvasFactory.create(value3, value4) : null,
      savedKnockoutLevel = this.#s;
    arg2.knockout ? this.#s++ : this.#s = 0, context.translate(-offsetX, -offsetY), context.transform(...value);
    const value6 = !arg2.isolated && !arg2.smask && arg2.needsIsolation,
      replaceBackdrop = value6 && !inSMaskMode && savedKnockoutLevel === 0 && !arg2.knockout && !arg2.isGray && arg2.hasSoftMask && ctx.globalAlpha === 1 && ctx.globalCompositeOperation === "source-over" && this.current.transferMaps === "none" && !this.current.transferMapsFallback;
    if (value6 && (inSMaskMode || replaceBackdrop) && (context.save(), context.setTransform(1, 0, 0, 1, 0, 0), context.drawImage(ctx.canvas, -offsetX, -offsetY), context.restore()), arg2.bbox) {
      let path2D = new Path2D();
      const [value7, value8, value9, value10] = arg2.bbox;
      if (path2D.rect(value7, value8, value9 - value7, value10 - value8), arg2.matrix) {
        const path2D2 = new Path2D();
        path2D2.addPath(path2D, new DOMMatrix(arg2.matrix)), path2D = path2D2;
      }
      context.clip(path2D);
    }
    arg2.smask && this.smaskStack.push({
      canvas: value5.canvas,
      context,
      offsetX,
      offsetY,
      subtype: arg2.smask.subtype,
      backdrop: arg2.smask.backdrop,
      transferMap: arg2.smask.transferMap || null
    }), (!arg2.smask || this.dependencyTracker) && (ctx.setTransform(1, 0, 0, 1, 0, 0), ctx.translate(offsetX, offsetY), ctx.save()), fn_Fe(ctx, context), this.ctx = context, this.dependencyTracker?.inheritSimpleDataAsFutureForcedDependencies(["fillAlpha", "strokeAlpha", "globalCompositeOperation"]).pushBaseTransform(ctx), this.setGState(arg, [["BM", "source-over"], ["ca", 1], ["CA", 1], ["TR", null]]), this.groupStack.push(ctx), this.#h.push({
      backdropCtx,
      savedKnockoutLevel,
      offsetX,
      offsetY,
      hasInnerBackdrop,
      replaceBackdrop,
      knockoutMaskEntry,
      knockoutTempEntry: null,
      knockoutBackdropEntry: null
    }), this.groupLevel++;
  }
  endGroup(arg, arg2) {
    if (!this.contentVisible) return;
    this.groupLevel--;
    const ctx = this.ctx,
      ctx2 = this.groupStack.pop(),
      value = this.#h.pop();
    if (value && (this.#s = value.savedKnockoutLevel), ctx2 === null) {
      this.restore(arg);
      return;
    }
    if (arg2.isGray && this.#S(ctx), this.ctx = ctx2, this.ctx.imageSmoothingEnabled = !1, this.dependencyTracker?.popBaseTransform(), arg2.smask) this.tempSMask = this.smaskStack.pop(), this.restore(arg), this.dependencyTracker && (this.ctx.restore(), this.inSMaskMode && this.ctx.setTransform(this.suspendedCtx.getTransform())), this.#_(value);else {
      this.ctx.restore();
      const destTransform = fn_ut(this.ctx);
      this.restore(arg), this.current.transferMapsFallback?.applyToCanvas(ctx), this.ctx.save(), this.ctx.setTransform(...destTransform);
      const value2 = float32Array.slice();
      Util.axialAlignedBoundingBox([0, 0, ctx.canvas.width, ctx.canvas.height], destTransform, value2);
      const value3 = this.#h.at(-1);
      if (this.#s > 0) {
        if (value.hasInnerBackdrop) {
          const {
              width,
              height
            } = ctx.canvas,
            value4 = this.canvasFactory.create(width, height),
            context = value4.context;
          context.drawImage(ctx2.canvas, value.offsetX, value.offsetY, width, height, 0, 0, width, height), context.globalCompositeOperation = "source-over", context.drawImage(ctx.canvas, 0, 0);
          const value5 = this.#m(ctx.canvas);
          context.globalCompositeOperation = "destination-in", context.drawImage(value5.canvas, 0, 0);
          const globalCompositeOperation = this.ctx.globalCompositeOperation,
            globalAlpha = this.ctx.globalAlpha,
            filter = this.ctx.filter;
          this.ctx.save(), this.ctx.setTransform(...destTransform), this.ctx.globalAlpha = 1, FeatureTest.isCanvasFilterSupported && (this.ctx.filter = "none"), this.ctx.globalCompositeOperation = "destination-out", this.ctx.drawImage(value5.canvas, 0, 0), this.ctx.globalCompositeOperation = globalCompositeOperation, this.ctx.globalAlpha = globalAlpha, FeatureTest.isCanvasFilterSupported && (this.ctx.filter = filter ?? "none"), this.ctx.drawImage(value4.canvas, 0, 0), this.ctx.restore(), this.canvasFactory.destroy(value5), this.canvasFactory.destroy(value4);
        } else {
          const backdropCtx = value3?.backdropCtx ?? null;
          this.#g(this.ctx, ctx.canvas, {
            backdropCanvas: backdropCtx?.canvas ?? null,
            destTransform,
            backdropOffset: backdropCtx ? [value3.offsetX + value.offsetX, value3.offsetY + value.offsetY] : [0, 0],
            sourceAlpha: this.ctx.globalAlpha,
            sourceFilter: this.ctx.filter
          });
        }
      } else {
        if (value.replaceBackdrop) {
          const path2D = new Path2D();
          path2D.rect(0, 0, ctx.canvas.width, ctx.canvas.height), this.ctx.clip(path2D), this.ctx.globalCompositeOperation = "copy";
        }
        this.ctx.drawImage(ctx.canvas, 0, 0);
      }
      this.ctx.restore(), this.canvasFactory.destroy({
        canvas: ctx.canvas,
        context: ctx
      }), this.#_(value), this.compose(value2);
    }
  }
  #S(arg) {
    const {
        canvas
      } = arg,
      {
        width,
        height
      } = canvas;
    if (FeatureTest.isCanvasFilterSupported) {
      arg.save(), arg.setTransform(1, 0, 0, 1, 0, 0), arg.filter = "grayscale(1)", arg.globalAlpha = 1, arg.globalCompositeOperation = "copy", arg.drawImage(canvas, 0, 0), arg.restore();
      return;
    }
    const imageData = arg.getImageData(0, 0, width, height),
      {
        data
      } = imageData;
    for (let count = 0, length = data.length; count < length; count += 4) {
      const value = data[count] * .2126 + data[count + 1] * .7152 + data[count + 2] * .0722 + .5 | 0;
      data[count] = data[count + 1] = data[count + 2] = value;
    }
    arg.putImageData(imageData, 0, 0);
  }
  #_(arg) {
    arg && (arg.knockoutMaskEntry && (this.canvasFactory.destroy(arg.knockoutMaskEntry), arg.knockoutMaskEntry = null), arg.knockoutTempEntry && (this.canvasFactory.destroy(arg.knockoutTempEntry), arg.knockoutTempEntry = null), arg.knockoutBackdropEntry && (this.canvasFactory.destroy(arg.knockoutBackdropEntry), arg.knockoutBackdropEntry = null));
  }
  beginAnnotation(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
    if (this.#f(), fn_Hs(this.ctx), this.ctx.save(), this.save(arg), this.baseTransform && this.ctx.setTransform(...this.baseTransform), arg3) {
      const value = arg3[2] - arg3[0],
        value2 = arg3[3] - arg3[1];
      if (arg6 && this.annotationCanvasMap) {
        arg4 = arg4.slice(), arg4[4] -= arg3[0], arg4[5] -= arg3[1], Util.singularValueDecompose2dScale(fn_ut(this.ctx), float32Array2);
        const {
            viewportScale
          } = this,
          value3 = Math.ceil(value * this.outputScaleX * viewportScale),
          value4 = Math.ceil(value2 * this.outputScaleY * viewportScale);
        this.annotationCanvas = this.canvasFactory.create(value3, value4);
        const {
          canvas,
          context
        } = this.annotationCanvas;
        if (arg7) {
          const orInsertComputed = this.annotationCanvasMap.getOrInsertComputed(arg2, makeArr);
          fn_Ea2(canvas, arg7);
          const index = orInsertComputed.findIndex(item => fn_Bc2(item) === arg7);
          index === -1 ? orInsertComputed.push(canvas) : orInsertComputed[index] = canvas;
        } else this.annotationCanvasMap.set(arg2, canvas);
        this.annotationCanvas.savedCtx = this.ctx, this.ctx = context, this.ctx.save(), this.ctx.setTransform(float32Array2[0], 0, 0, -float32Array2[1], 0, value2 * float32Array2[1]), fn_Hs(this.ctx);
      } else {
        fn_Hs(this.ctx), this.endPath(arg);
        const path2D = new Path2D();
        path2D.rect(arg3[0], arg3[1], value, value2), this.ctx.clip(path2D);
      }
    }
    this.current = new Class_Si(this.ctx.canvas.width, this.ctx.canvas.height), this.baseTransformStack.push(this.baseTransform), this.transform(arg, ...arg4), this.transform(arg, ...arg5), this.baseTransform = fn_ut(this.ctx);
  }
  endAnnotation(arg) {
    this.annotationCanvas && (this.ctx.restore(), this.#p(), this.ctx = this.annotationCanvas.savedCtx, delete this.annotationCanvas.savedCtx, delete this.annotationCanvas), this.baseTransform = this.baseTransformStack.pop();
  }
  paintImageMaskXObject(arg, object) {
    if (!this.contentVisible) return;
    const count = object.count;
    object = this.getObject(arg, object.data, object), object.count = count;
    const value = this.#v(this.current.fillAlpha),
      ctx = this.ctx,
      value2 = this._createMaskCanvas(arg, object),
      canvas = value2.canvas;
    ctx.save(), ctx.setTransform(1, 0, 0, 1, 0, 0), ctx.drawImage(canvas, value2.offsetX, value2.offsetY), this.dependencyTracker?.resetBBox(arg).recordBBox(arg, this.ctx, value2.offsetX, value2.offsetX + canvas.width, value2.offsetY, value2.offsetY + canvas.height).recordOperation(arg), ctx.restore(), value2.canvasEntry && this.canvasFactory.destroy(value2.canvasEntry), this.compose(), this.#y(value);
  }
  paintImageMaskXObjectRepeat(arg, object, arg2, arg3 = 0, arg4 = 0, arg5, arg6) {
    if (!this.contentVisible) return;
    object = this.getObject(arg, object.data, object);
    const value = this.#v(this.current.fillAlpha),
      ctx = this.ctx;
    ctx.save();
    const value2 = fn_ut(ctx);
    ctx.transform(arg2, arg3, arg4, arg5, 0, 0);
    const value3 = this._createMaskCanvas(arg, object);
    ctx.setTransform(1, 0, 0, 1, value3.offsetX - value2[4], value3.offsetY - value2[5]), this.dependencyTracker?.resetBBox(arg);
    for (let count = 0, length = arg6.length; count < length; count += 2) {
      const value4 = Util.transform(value2, [arg2, arg3, arg4, arg5, arg6[count], arg6[count + 1]]);
      ctx.drawImage(value3.canvas, value4[4], value4[5]), this.dependencyTracker?.recordBBox(arg, this.ctx, value4[4], value4[4] + value3.canvas.width, value4[5], value4[5] + value3.canvas.height);
    }
    ctx.restore(), value3.canvasEntry && this.canvasFactory.destroy(value3.canvasEntry), this.compose(), this.dependencyTracker?.recordOperation(arg), this.#y(value);
  }
  paintImageMaskXObjectGroup(arg, arg2) {
    if (!this.contentVisible) return;
    const value = this.#v(this.current.fillAlpha),
      ctx = this.ctx,
      patternFill = this.current.patternFill,
      value2 = patternFill ? this.current.fillColor : ctx.fillStyle;
    this.dependencyTracker?.resetBBox(arg).recordDependencies(arg, const_Zt2.transformAndFill);
    for (const item of arg2) {
      const {
          data,
          width,
          height,
          transform
        } = item,
        value3 = this.canvasFactory.create(width, height),
        context = value3.context;
      context.save();
      const object = this.getObject(arg, data, item);
      fn__n(context, object), context.globalCompositeOperation = "source-in", context.fillStyle = patternFill ? value2.getPattern(context, this, fn_me(ctx), const_Tt.FILL, arg) : value2, context.fillRect(0, 0, width, height), context.restore(), ctx.save(), ctx.transform(...transform), ctx.scale(1, -1), fn_js(ctx, value3.canvas, 0, 0, width, height, 0, -1, 1, 1), this.canvasFactory.destroy(value3), this.dependencyTracker?.recordBBox(arg, ctx, 0, width, 0, height), ctx.restore();
    }
    this.compose(), this.dependencyTracker?.recordOperation(arg), this.#y(value);
  }
  paintImageXObject(arg, arg2) {
    if (!this.contentVisible) return;
    const object = this.getObject(arg, arg2);
    if (!object) {
      fn_z("Dependent image isn't ready yet");
      return;
    }
    this.paintInlineImageXObject(arg, object);
  }
  paintImageXObjectRepeat(arg, arg2, arg3, arg4, arg5) {
    if (!this.contentVisible) return;
    const object = this.getObject(arg, arg2);
    if (!object) {
      fn_z("Dependent image isn't ready yet");
      return;
    }
    const width = object.width,
      height = object.height,
      list = [];
    for (let count = 0, length = arg5.length; count < length; count += 2) list.push({
      transform: [arg3, 0, 0, arg4, arg5[count], arg5[count + 1]],
      x: 0,
      y: 0,
      w: width,
      h: height
    });
    this.paintInlineImageXObjectGroup(arg, object, list);
  }
  applyTransferMapsToCanvas(arg) {
    return this.current.transferMaps !== "none" ? (arg.filter = this.current.transferMaps, arg.drawImage(arg.canvas, 0, 0), arg.filter = "none") : this.current.transferMapsFallback?.applyToCanvas(arg), arg.canvas;
  }
  applyTransferMapsToBitmap(arg) {
    const {
      transferMaps,
      transferMapsFallback
    } = this.current;
    if (transferMaps === "none" && !transferMapsFallback) return {
      img: arg.bitmap,
      canvasEntry: null
    };
    const {
        bitmap,
        width,
        height
      } = arg,
      canvasEntry = this.canvasFactory.create(width, height),
      context = canvasEntry.context;
    return context.filter = transferMaps, context.drawImage(bitmap, 0, 0), context.filter = "none", transferMapsFallback?.applyToCanvas(context), {
      img: canvasEntry.canvas,
      canvasEntry
    };
  }
  paintInlineImageXObject(arg, arg2) {
    if (!this.contentVisible) return;
    const width = arg2.width,
      height = arg2.height,
      value = this.#v(this.current.fillAlpha),
      ctx = this.ctx;
    this.save(arg);
    const {
      filter
    } = ctx;
    filter !== "none" && filter !== "" && (ctx.filter = "none"), ctx.scale(1 / width, -1 / height);
    let img,
      canvasEntry = null;
    if (arg2.bitmap) {
      const value3 = this.applyTransferMapsToBitmap(arg2);
      img = value3.img, canvasEntry = value3.canvasEntry;
    } else {
      const value3 = this.canvasFactory.create(width, height);
      fn_wn(value3.context, arg2), img = this.applyTransferMapsToCanvas(value3.context), canvasEntry = value3;
    }
    const value2 = this._scaleImage(img, fn_me(ctx));
    ctx.imageSmoothingEnabled = fn_An(fn_ut(ctx), arg2.interpolate, this.pixelRatio), this.dependencyTracker && (this.dependencyTracker.resetBBox(arg).recordBBox(arg, ctx, 0, width, -height, 0).recordDependencies(arg, const_Zt2.imageXObject).recordOperation(arg), this.imagesTracker?.record(ctx, width, height, this.dependencyTracker.clipBox)), fn_js(ctx, value2.img, 0, 0, value2.paintWidth, value2.paintHeight, 0, -height, width, height), value2.tmpCanvas && this.canvasFactory.destroy(value2.tmpCanvas), canvasEntry && this.canvasFactory.destroy(canvasEntry), this.compose(), this.restore(arg), this.#y(value);
  }
  paintInlineImageXObjectGroup(arg, arg2, arg3) {
    if (!this.contentVisible) return;
    const value = this.#v(this.current.fillAlpha),
      ctx = this.ctx;
    let img,
      canvasEntry = null;
    if (arg2.bitmap && !this.current.transferMapsFallback) img = arg2.bitmap;else if (arg2.bitmap) ({
      img,
      canvasEntry
    } = this.applyTransferMapsToBitmap(arg2));else {
      const width = arg2.width,
        height = arg2.height,
        value2 = this.canvasFactory.create(width, height);
      fn_wn(value2.context, arg2), img = this.applyTransferMapsToCanvas(value2.context), canvasEntry = value2;
    }
    this.dependencyTracker?.resetBBox(arg);
    for (const item of arg3) ctx.save(), ctx.transform(...item.transform), ctx.scale(1, -1), fn_js(ctx, img, item.x, item.y, item.w, item.h, 0, -1, 1, 1), this.dependencyTracker?.recordBBox(arg, ctx, 0, 1, -1, 0), ctx.restore();
    canvasEntry && this.canvasFactory.destroy(canvasEntry), this.dependencyTracker?.recordOperation(arg), this.compose(), this.#y(value);
  }
  paintSolidColorImageMask(arg) {
    if (!this.contentVisible) return;
    const value = this.#v(this.current.fillAlpha);
    this.dependencyTracker?.resetBBox(arg).recordBBox(arg, this.ctx, 0, 1, 0, 1).recordDependencies(arg, const_Zt2.fill).recordOperation(arg), this.ctx.fillRect(0, 0, 1, 1), this.compose(), this.#y(value);
  }
  markPoint(arg, arg2) {}
  markPointProps(arg, arg2, arg3) {}
  beginMarkedContent(arg, arg2) {
    this.dependencyTracker?.beginMarkedContent(arg), this.markedContentStack.push({
      visible: !0
    });
  }
  beginMarkedContentProps(arg, arg2, arg3) {
    this.dependencyTracker?.beginMarkedContent(arg), arg2 === "OC" ? this.markedContentStack.push({
      visible: this.optionalContentConfig.isVisible(arg3)
    }) : this.markedContentStack.push({
      visible: !0
    }), this.contentVisible = this.isContentVisible();
  }
  endMarkedContent(arg) {
    this.dependencyTracker?.endMarkedContent(arg), this.markedContentStack.pop(), this.contentVisible = this.isContentVisible();
  }
  beginCompat(arg) {}
  endCompat(arg) {}
  consumePath(arg, arg2, arg3) {
    const value = this.current.isEmptyClip();
    this.pendingClip && this.current.updateClipFromPath(), this.pendingClip || this.compose(arg3);
    const ctx = this.ctx;
    this.pendingClip ? (value || (this.pendingClip === const_Sn3 ? ctx.clip(arg2, "evenodd") : ctx.clip(arg2)), this.pendingClip = null, this.dependencyTracker?.bboxToClipBoxDropOperation(arg).recordFutureForcedDependency("clipPath", arg)) : this.dependencyTracker?.recordOperation(arg), this.current.startNewPathAndClipBox(this.current.clipBox);
  }
  getSinglePixelWidth() {
    const value = fn_ut(this.ctx);
    if (value[1] === 0 && value[2] === 0) return 1 / Math.min(Math.abs(value[0]), Math.abs(value[3]));
    const value2 = Math.abs(value[0] * value[3] - value[2] * value[1]),
      value3 = Math.hypot(value[0], value[2]),
      value4 = Math.hypot(value[1], value[3]);
    return Math.max(value3, value4) / value2;
  }
  getScaleForStroking() {
    if (this._cachedScaleForStroking[0] === -1) {
      const {
          lineWidth
        } = this.current,
        {
          a: value,
          b: value2,
          c: value3,
          d: value4
        } = this.ctx.getTransform();
      let value5, value6;
      if (value2 === 0 && value3 === 0) {
        const value7 = Math.abs(value),
          value8 = Math.abs(value4);
        if (value7 === value8) {
          if (lineWidth === 0) value5 = value6 = 1 / value7;else {
            const value9 = value7 * lineWidth;
            value5 = value6 = value9 < 1 ? 1 / value9 : 1;
          }
        } else if (lineWidth === 0) value5 = 1 / value7, value6 = 1 / value8;else {
          const value9 = value7 * lineWidth,
            value10 = value8 * lineWidth;
          value5 = value9 < 1 ? 1 / value9 : 1, value6 = value10 < 1 ? 1 / value10 : 1;
        }
      } else {
        const value7 = Math.abs(value * value4 - value2 * value3),
          value8 = Math.hypot(value, value2),
          value9 = Math.hypot(value3, value4);
        if (lineWidth === 0) value5 = value9 / value7, value6 = value8 / value7;else {
          const value10 = lineWidth * value7;
          value5 = value9 > value10 ? value9 / value10 : 1, value6 = value8 > value10 ? value8 / value10 : 1;
        }
      }
      this._cachedScaleForStroking[0] = value5, this._cachedScaleForStroking[1] = value6;
    }
    return this._cachedScaleForStroking;
  }
  rescaleAndStroke(arg, arg2) {
    const {
        ctx,
        current: {
          lineWidth
        }
      } = this,
      [value, value2] = this.getScaleForStroking();
    if (value === value2) {
      ctx.lineWidth = (lineWidth || 1) * value, ctx.stroke(arg);
      return;
    }
    const value3 = Class_Ce.#t ??= new DOMMatrix(),
      lineDash = ctx.getLineDash();
    arg2 && ctx.save(), ctx.scale(value, value2), value3.a = 1 / value, value3.d = 1 / value2;
    const path2D = new Path2D();
    if (path2D.addPath(arg, value3), lineDash.length > 0) {
      const lineDashOffset = Math.max(value, value2);
      ctx.setLineDash(lineDash.map(item => item / lineDashOffset)), ctx.lineDashOffset /= lineDashOffset;
    }
    ctx.lineWidth = lineWidth || 1, ctx.stroke(path2D), arg2 && ctx.restore();
  }
  isContentVisible() {
    for (let value = this.markedContentStack.length - 1; value >= 0; value--) if (!this.markedContentStack[value].visible) return !1;
    return !0;
  }
}

for (const value in OPS) Class_Ce.prototype[value] !== void 0 && (Class_Ce.prototype[OPS[value]] = Class_Ce.prototype[value]);

class Class_Gc extends Class__a {
  constructor({
    ownerDocument = globalThis.document,
    enableHWA = !1
  }) {
    super({
      enableHWA
    }), this._document = ownerDocument;
  }
  _createCanvas(width, height) {
    const element = this._document.createElement("canvas");
    return element.width = width, element.height = height, element;
  }
}

class Class_Wc extends Class_Aa {
  #t;
  #e;
  #s;
  #i;
  #r;
  #n;
  #a = 0;
  constructor({
    docId,
    ownerDocument = globalThis.document
  }) {
    super(), this.#i = docId, this.#r = ownerDocument;
  }
  get #o() {
    return this.#e ||= new Map();
  }
  get #l() {
    return this.#n ||= new Map();
  }
  get #c() {
    if (!this.#s) {
      const element = this.#r.createElement("div"),
        {
          style
        } = element;
      style.colorScheme = "only light", style.visibility = "hidden", style.contain = "strict", style.width = style.height = 0, style.position = "absolute", style.top = style.left = 0, style.zIndex = -1;
      const elementNS = this.#r.createElementNS(httpWwwW3Org2000SvgKey, "svg");
      elementNS.setAttribute("width", 0), elementNS.setAttribute("height", 0), this.#s = this.#r.createElementNS(httpWwwW3Org2000SvgKey, "defs"), element.append(elementNS), elementNS.append(this.#s), this.#r.body.append(element);
    }
    return this.#s;
  }
  #u(arg) {
    const fn = arg2 => arg2 && Array.from(arg2, arg3 => arg3 / 255).join(",");
    if (arg.length === 1) {
      const value4 = fn(arg[0]);
      return [value4, value4, value4];
    }
    const [value, value2, value3] = arg;
    return [fn(value), fn(value2), fn(value3)];
  }
  #h(arg) {
    if (this.#t === void 0) {
      this.#t = "";
      const URL2 = this.#r.URL;
      URL2 !== this.#r.baseURI && (isDataScheme(URL2) ? fn_z('#createUrl: ignore "data:"-URL for performance reasons.') : this.#t = updateUrlHash(URL2, ""));
    }
    return `url(${this.#t}#${arg})`;
  }
  addFilter(arg) {
    if (!arg) return "none";
    let value = this.#o.get(arg);
    if (value) return value;
    const [value2, value3, value4] = this.#u(arg),
      value5 = arg.length === 1 ? value2 : `${value2}${value3}${value4}`;
    if (value = this.#o.get(value5), value) return this.#o.set(arg, value), value;
    const value6 = `g_${this.#i}_transfer_map_${this.#a++}`,
      value7 = this.#h(value6);
    this.#o.set(arg, value7), this.#o.set(value5, value7);
    const value8 = this.#m(value6);
    return this.#g(value2, value3, value4, value8), value7;
  }
  addHCMFilter(hexColor, hexColor2) {
    const value = `${hexColor}-${hexColor2}`,
      value2 = "base";
    let value3 = this.#l.get(value2);
    if (value3?.key === value || (value3 ? (value3.filter?.remove(), value3.key = value, value3.url = "none", value3.filter = null) : (value3 = {
      key: value,
      url: "none",
      filter: null
    }, this.#l.set(value2, value3)), !hexColor || !hexColor2)) return value3.url;
    const value4 = this.#y(hexColor);
    hexColor = Util.makeHexColor(...value4);
    const value5 = this.#y(hexColor2);
    if (hexColor2 = Util.makeHexColor(...value5), this.#w(), hexColor === "#000000" && hexColor2 === "#ffffff" || hexColor === hexColor2) return value3.url;
    const value6 = Array.from({
        length: 256
      }, (arg, arg2) => fn_Zi(arg2 / 255)).join(","),
      value7 = `g_${this.#i}_hcm_filter`,
      value8 = value3.filter = this.#m(value7);
    this.#g(value6, value6, value6, value8), this.#p(value8);
    const fn = (arg, arg2) => {
      const value9 = value4[arg] / 255,
        value10 = value5[arg] / 255,
        array = new Array(arg2 + 1);
      for (let count = 0; count <= arg2; count++) array[count] = value9 + count / arg2 * (value10 - value9);
      return array.join(",");
    };
    return this.#g(fn(0, 5), fn(1, 5), fn(2, 5), value8), value3.url = this.#h(value7), value3.url;
  }
  addSelectionHCMFilter(arg, arg2) {
    return this.addHighlightHCMFilter("selection", arg, arg2, "HighlightText", "Highlight");
  }
  addSelectionFilter() {
    return this.addHighlightHCMFilter("selection_default", "black", "white", "HighlightText", "Highlight");
  }
  createSelectionStyle(arg = null) {
    const backdropFilter = arg ? this.addSelectionHCMFilter(arg.foreground, arg.background) : this.addSelectionFilter();
    return backdropFilter === "none" || !FeatureTest.platform.isFirefox ? null : {
      "backdrop-filter": backdropFilter,
      "background-color": "transparent"
    };
  }
  addAlphaFilter(arg) {
    let value = this.#o.get(arg);
    if (value) return value;
    const [value2] = this.#u([arg]),
      value3 = `alpha_${value2}`;
    if (value = this.#o.get(value3), value) return this.#o.set(arg, value), value;
    const value4 = `g_${this.#i}_alpha_map_${this.#a++}`,
      value5 = this.#h(value4);
    this.#o.set(arg, value5), this.#o.set(value3, value5);
    const value6 = this.#m(value4);
    return this.#v(value2, value6), value5;
  }
  addLuminosityFilter(arg) {
    let value = this.#o.get(arg || "luminosity");
    if (value) return value;
    let value2, value3;
    if (arg ? ([value2] = this.#u([arg]), value3 = `luminosity_${value2}`) : value3 = "luminosity", value = this.#o.get(value3), value) return this.#o.set(arg, value), value;
    const value4 = `g_${this.#i}_luminosity_map_${this.#a++}`,
      value5 = this.#h(value4);
    this.#o.set(arg, value5), this.#o.set(value3, value5);
    const value6 = this.#m(value4);
    return this.#f(value6), arg && this.#v(value2, value6), value5;
  }
  addKnockoutFilter(arg = 0) {
    const value = arg > 0 ? Math.min(1 / arg, 1e6) : 1e6,
      value2 = `knockout_${value}`,
      value3 = this.#o.get(value2);
    if (value3) return value3;
    const value4 = `g_${this.#i}_knockout_filter_${this.#a++}`,
      value5 = this.#h(value4);
    this.#o.set(value2, value5);
    const value6 = this.#m(value4),
      elementNS = this.#r.createElementNS(httpWwwW3Org2000SvgKey, "feComponentTransfer");
    value6.append(elementNS);
    const elementNS2 = this.#r.createElementNS(httpWwwW3Org2000SvgKey, "feFuncA");
    return elementNS2.setAttribute("type", "linear"), elementNS2.setAttribute("slope", `${value}`), elementNS2.setAttribute("intercept", "0"), elementNS.append(elementNS2), value5;
  }
  addHighlightHCMFilter(arg, arg2, arg3, arg4, arg5) {
    const value = `${arg2}-${arg3}-${arg4}-${arg5}`;
    let value2 = this.#l.get(arg);
    if (value2?.key === value || (value2 ? (value2.filter?.remove(), value2.key = value, value2.url = "none", value2.filter = null) : (value2 = {
      key: value,
      url: "none",
      filter: null
    }, this.#l.set(arg, value2)), !arg2 || !arg3)) return value2.url;
    const [value3, value4] = [arg2, arg3].map(this.#y.bind(this));
    let value5 = Math.round(.2126 * value3[0] + .7152 * value3[1] + .0722 * value3[2]),
      value6 = Math.round(.2126 * value4[0] + .7152 * value4[1] + .0722 * value4[2]),
      [value7, value8] = [arg4, arg5].map(this.#A.bind(this));
    value6 < value5 && ([value5, value6, value7, value8] = [value6, value5, value8, value7]), this.#w();
    const fn = (arg6, arg7, arg8) => {
        const array = new Array(256),
          value11 = (value6 - value5) / arg8,
          value12 = arg6 / 255,
          value13 = (arg7 - arg6) / (255 * arg8);
        let count = 0;
        for (let count2 = 0; count2 <= arg8; count2++) {
          const value14 = Math.round(value5 + count2 * value11),
            value15 = value12 + count2 * value13;
          for (let value16 = count; value16 <= value14; value16++) array[value16] = value15;
          count = value14 + 1;
        }
        for (let value14 = count; value14 < 256; value14++) array[value14] = array[count - 1];
        return array.join(",");
      },
      value9 = `g_${this.#i}_hcm_${arg}_filter`,
      value10 = value2.filter = this.#m(value9);
    return this.#p(value10), this.#g(fn(value7[0], value8[0], 5), fn(value7[1], value8[1], 5), fn(value7[2], value8[2], 5), value10), value2.url = this.#h(value9), value2.url;
  }
  destroy(arg = !1) {
    arg && this.#n?.size || (this.#s?.parentNode.parentNode.remove(), this.#s = null, this.#e?.clear(), this.#e = null, this.#n?.clear(), this.#n = null, this.#a = 0);
  }
  #f(arg) {
    const elementNS = this.#r.createElementNS(httpWwwW3Org2000SvgKey, "feColorMatrix");
    elementNS.setAttribute("type", "matrix"), elementNS.setAttribute("values", "0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.3 0.59 0.11 0 0"), arg.append(elementNS);
  }
  #p(arg) {
    const elementNS = this.#r.createElementNS(httpWwwW3Org2000SvgKey, "feColorMatrix");
    elementNS.setAttribute("type", "matrix"), elementNS.setAttribute("values", "0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0"), arg.append(elementNS);
  }
  #m(arg) {
    const elementNS = this.#r.createElementNS(httpWwwW3Org2000SvgKey, "filter");
    return elementNS.setAttribute("color-interpolation-filters", "sRGB"), elementNS.setAttribute("id", arg), this.#c.append(elementNS), elementNS;
  }
  #d(arg, arg2, arg3) {
    if (!arg3) return;
    const elementNS = this.#r.createElementNS(httpWwwW3Org2000SvgKey, arg2);
    elementNS.setAttribute("type", "discrete"), elementNS.setAttribute("tableValues", arg3), arg.append(elementNS);
  }
  #g(arg, arg2, arg3, arg4) {
    const elementNS = this.#r.createElementNS(httpWwwW3Org2000SvgKey, "feComponentTransfer");
    arg4.append(elementNS), this.#d(elementNS, "feFuncR", arg), this.#d(elementNS, "feFuncG", arg2), this.#d(elementNS, "feFuncB", arg3);
  }
  #v(arg, arg2) {
    const elementNS = this.#r.createElementNS(httpWwwW3Org2000SvgKey, "feComponentTransfer");
    arg2.append(elementNS), this.#d(elementNS, "feFuncA", arg);
  }
  #y(backgroundColor) {
    return this.#c.style.color = "CanvasText", this.#c.style.backgroundColor = backgroundColor, getRGB(getComputedStyle(this.#c).getPropertyValue("background-color"));
  }
  #b(backgroundColor) {
    return this.#c.style.color = "CanvasText", this.#c.style.backgroundColor = backgroundColor, getRGBA(getComputedStyle(this.#c).getPropertyValue("background-color"));
  }
  #w() {
    this.#c.style.color = "", this.#c.style.backgroundColor = "";
  }
  #A(arg) {
    const [value, value2, value3, value4] = this.#b(arg);
    if (value4 === 1) return [value, value2, value3];
    const [value5, value6, value7] = this.#y("Canvas");
    return [fn_Gi(value, value5, value4), fn_Gi(value2, value6, value4), fn_Gi(value3, value7, value4)];
  }
}

function fn_Gi(arg, arg2, arg3) {
  return Math.round(arg3 * arg + (1 - arg3) * arg2);
}

const regExp = new RegExp("\\p{Cc}", "u");

function fn_zc(arg) {
  const value = arg[0];
  if (arg.length < 2 || value !== '"' && value !== "'" || arg.at(-1) !== value) return !1;
  const value2 = arg.length - 1;
  for (let count = 1; count < value2; count++) {
    const value3 = arg[count];
    if (value3 === value || regExp.test(value3) || value3 === "\\" && (++count >= value2 || regExp.test(arg[count]))) return !1;
  }
  return !0;
}

function fn_Tn2(arg) {
  return fn_zc(arg) ? arg : `"${arg.replaceAll(/["\\\p{Cc}]/gu, arg2 => arg2 === '"' || arg2 === "\\" ? `\\${arg2}` : `\\${arg2.codePointAt(0).toString(16)} `)}"`;
}

class Class_Vc {
  #t = new Set();
  #e = new Set();
  #s = null;
  constructor({
    ownerDocument = globalThis.document,
    styleElement = null
  }) {
    this._document = ownerDocument, this.styleElement = null, this.loadingRequests = [], this.loadTestFontId = 0;
  }
  addNativeFontFace(arg) {
    this.#t.add(arg), this._document.fonts.add(arg);
  }
  removeNativeFontFace(arg) {
    this.#t.delete(arg), this._document.fonts.delete(arg);
  }
  insertRule(arg) {
    const value = this.#i();
    value.insertRule(arg, value.cssRules.length);
  }
  #i() {
    if (this.#s) return this.#s;
    const CSSStyleSheet = this._document.defaultView?.CSSStyleSheet || globalThis.CSSStyleSheet;
    if (!this.styleElement && CSSStyleSheet) {
      const {
        adoptedStyleSheets
      } = this._document;
      if (adoptedStyleSheets) {
        const value = new CSSStyleSheet();
        return adoptedStyleSheets.push(value), this.#s = value;
      }
    }
    return this.styleElement || (this.styleElement = this._document.createElement("style"), this._document.documentElement.getElementsByTagName("head")[0].append(this.styleElement)), this.#s = this.styleElement.sheet;
  }
  clear() {
    for (const item of this.#t) this._document.fonts.delete(item);
    if (this.#t.clear(), this.#e.clear(), this.#s) {
      const {
        adoptedStyleSheets
      } = this._document;
      adoptedStyleSheets?.includes(this.#s) && (this._document.adoptedStyleSheets = adoptedStyleSheets.filter(adoptedStyleSheet => adoptedStyleSheet !== this.#s)), this.#s = null;
    }
    this.styleElement?.remove(), this.styleElement = null;
  }
  async loadSystemFont({
    systemFontInfo,
    disableFontFace,
    _inspectFont
  }) {
    if (!(!systemFontInfo || this.#e.has(systemFontInfo.loadedName))) {
      if (fn__t(!disableFontFace, "loadSystemFont shouldn't be called when `disableFontFace` is set."), this.isFontLoadingAPISupported) {
        const {
            loadedName,
            src,
            style
          } = systemFontInfo,
          fontFace = new FontFace(loadedName, src, style);
        this.addNativeFontFace(fontFace);
        try {
          await fontFace.load(), this.#e.add(loadedName), _inspectFont?.(systemFontInfo);
        } catch {
          fn_z(`Cannot load system font: ${systemFontInfo.baseFontName}, installing it could help to improve PDF rendering.`), this.removeNativeFontFace(fontFace);
        }
        return;
      }
      fn_nt("Not implemented: loadSystemFont without the Font Loading API.");
    }
  }
  async bind(arg) {
    if (arg.attached || arg.missingFile && !arg.systemFontInfo) return;
    if (arg.attached = !0, arg.systemFontInfo) {
      await this.loadSystemFont(arg);
      return;
    }
    if (this.isFontLoadingAPISupported) {
      const nativeFontFace = arg.createNativeFontFace();
      if (nativeFontFace) {
        this.addNativeFontFace(nativeFontFace);
        try {
          await nativeFontFace.loaded;
        } catch (error) {
          throw fn_z(`Failed to load font '${nativeFontFace.family}': '${error}'.`), arg.disableFontFace = !0, error;
        }
      }
      return;
    }
    const fontFaceRule = arg.createFontFaceRule();
    if (fontFaceRule) {
      if (this.insertRule(fontFaceRule), this.isSyncFontLoadingSupported) return;
      await this.#r(arg);
    }
  }
  get isFontLoadingAPISupported() {
    return shadow(this, "isFontLoadingAPISupported", !!this._document?.fonts);
  }
  get isSyncFontLoadingSupported() {
    return shadow(this, "isSyncFontLoadingSupported", const_Yt || FeatureTest.platform.isFirefox);
  }
  #r(arg) {
    function fn() {
      for (fn__t(!value.done, "completeRequest() cannot be called twice."), value.done = !0; loadingRequests.length > 0 && loadingRequests[0].done;) {
        const value8 = loadingRequests.shift();
        setTimeout(value8.resolve, 0);
      }
    }
    const {
        loadingRequests
      } = this,
      {
        promise,
        resolve
      } = Promise.withResolvers(),
      value = {
        done: !1,
        resolve
      };
    loadingRequests.push(value), this._loadTestFont ??= atob("T1RUTwALAIAAAwAwQ0ZGIDHtZg4AAAOYAAAAgUZGVE1lkzZwAAAEHAAAABxHREVGABQAFQAABDgAAAAeT1MvMlYNYwkAAAEgAAAAYGNtYXABDQLUAAACNAAAAUJoZWFk/xVFDQAAALwAAAA2aGhlYQdkA+oAAAD0AAAAJGhtdHgD6AAAAAAEWAAAAAZtYXhwAAJQAAAAARgAAAAGbmFtZVjmdH4AAAGAAAAAsXBvc3T/hgAzAAADeAAAACAAAQAAAAEAALZRFsRfDzz1AAsD6AAAAADOBOTLAAAAAM4KHDwAAAAAA+gDIQAAAAgAAgAAAAAAAAABAAADIQAAAFoD6AAAAAAD6AABAAAAAAAAAAAAAAAAAAAAAQAAUAAAAgAAAAQD6AH0AAUAAAKKArwAAACMAooCvAAAAeAAMQECAAACAAYJAAAAAAAAAAAAAQAAAAAAAAAAAAAAAFBmRWQAwAAuAC4DIP84AFoDIQAAAAAAAQAAAAAAAAAAACAAIAABAAAADgCuAAEAAAAAAAAAAQAAAAEAAAAAAAEAAQAAAAEAAAAAAAIAAQAAAAEAAAAAAAMAAQAAAAEAAAAAAAQAAQAAAAEAAAAAAAUAAQAAAAEAAAAAAAYAAQAAAAMAAQQJAAAAAgABAAMAAQQJAAEAAgABAAMAAQQJAAIAAgABAAMAAQQJAAMAAgABAAMAAQQJAAQAAgABAAMAAQQJAAUAAgABAAMAAQQJAAYAAgABWABYAAAAAAAAAwAAAAMAAAAcAAEAAAAAADwAAwABAAAAHAAEACAAAAAEAAQAAQAAAC7//wAAAC7////TAAEAAAAAAAABBgAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAD/gwAyAAAAAQAAAAAAAAAAAAAAAAAAAAABAAQEAAEBAQJYAAEBASH4DwD4GwHEAvgcA/gXBIwMAYuL+nz5tQXkD5j3CBLnEQACAQEBIVhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYAAABAQAADwACAQEEE/t3Dov6fAH6fAT+fPp8+nwHDosMCvm1Cvm1DAz6fBQAAAAAAAABAAAAAMmJbzEAAAAAzgTjFQAAAADOBOQpAAEAAAAAAAAADAAUAAQAAAABAAAAAgABAAAAAAAAAAAD6AAAAAAAAA==");
    function fn2(arg2, arg3) {
      return arg2.charCodeAt(arg3) << 24 | arg2.charCodeAt(arg3 + 1) << 16 | arg2.charCodeAt(arg3 + 2) << 8 | arg2.charCodeAt(arg3 + 3) & 255;
    }
    function fn3(arg2) {
      return String.fromCharCode(arg2 >> 24 & 255, arg2 >> 16 & 255, arg2 >> 8 & 255, arg2 & 255);
    }
    function fn4(arg2, arg3, arg4, arg5) {
      const value8 = arg2.substring(0, arg3),
        value9 = arg2.substring(arg3 + arg4);
      return value8 + arg5 + value9;
    }
    let value2, value3;
    const element = this._document.createElement("canvas");
    element.width = 1, element.height = 1;
    const context = element.getContext("2d");
    let count = 0;
    function fn5(arg2, arg3) {
      if (++count > 30) {
        fn_z("Load test font never loaded."), arg3();
        return;
      }
      if (context.font = "30px " + arg2, context.fillText(".", 0, 20), context.getImageData(0, 0, 1, 1).data[3] > 0) {
        arg3();
        return;
      }
      setTimeout(fn5.bind(null, arg2, arg3));
    }
    const value4 = `lt${Date.now()}${this.loadTestFontId++}`;
    let _loadTestFont = this._loadTestFont;
    _loadTestFont = fn4(_loadTestFont, 976, value4.length, value4);
    const count2 = 16,
      count3 = 1482184792;
    let value5 = fn2(_loadTestFont, count2);
    for (value2 = 0, value3 = value4.length - 3; value2 < value3; value2 += 4) value5 = value5 - count3 + fn2(value4, value2) | 0;
    value2 < value4.length && (value5 = value5 - count3 + fn2(value4 + "XXX", value2) | 0), _loadTestFont = fn4(_loadTestFont, count2, 4, fn3(value5));
    const value6 = `url(data:font/opentype;base64,${btoa(_loadTestFont)});`,
      value7 = `@font-face {font-family:"${value4}";src:${value6}}`;
    this.insertRule(value7);
    const element2 = this._document.createElement("div");
    element2.style.visibility = "hidden", element2.style.width = element2.style.height = "10px", element2.style.position = "absolute", element2.style.top = element2.style.left = "0px";
    for (const fontFamily of [arg.loadedName, value4]) {
      const element3 = this._document.createElement("span");
      element3.textContent = "Hi", element3.style.fontFamily = fontFamily, element2.append(element3);
    }
    return this._document.body.append(element2), fn5(value4, () => {
      element2.remove(), fn();
    }), promise;
  }
}

class Class_Xc2 {
  #t = new Map();
  #e;
  constructor(arg, _inspectFont = null, charProcOperatorList, arg2) {
    this.#e = arg, this._inspectFont = _inspectFont, charProcOperatorList && (this.charProcOperatorList = charProcOperatorList), arg2 && Object.assign(this, arg2);
  }
  createNativeFontFace() {
    const {
      data
    } = this;
    if (!data || this.disableFontFace) return null;
    let fontFace;
    if (!this.cssFontInfo) fontFace = new FontFace(this.loadedName, data, {});else {
      const value = {
        weight: this.cssFontInfo.fontWeight
      };
      this.cssFontInfo.italicAngle && (value.style = `oblique ${this.cssFontInfo.italicAngle}deg`), fontFace = new FontFace(fn_Tn2(this.cssFontInfo.fontFamily), data, value);
    }
    return this._inspectFont?.(this), fontFace;
  }
  createFontFaceRule() {
    const {
      data
    } = this;
    if (!data || this.disableFontFace) return null;
    const value = `url(data:${this.mimetype};base64,${data.toBase64()});`;
    let value2;
    if (!this.cssFontInfo) value2 = `@font-face {font-family:"${this.loadedName}";src:${value}}`;else {
      let value3 = `font-weight: ${this.cssFontInfo.fontWeight};`;
      this.cssFontInfo.italicAngle && (value3 += `font-style: oblique ${this.cssFontInfo.italicAngle}deg;`), value2 = `@font-face {font-family:${fn_Tn2(this.cssFontInfo.fontFamily)};${value3}src:${value}}`;
    }
    return this._inspectFont?.(this, value), value2;
  }
  getPathGenerator(arg, arg2) {
    let value = this.#t.get(arg2);
    if (value) return value;
    const value2 = `${this.loadedName}_path_${arg2}`;
    let value3;
    try {
      value3 = arg.get(value2);
    } catch (error) {
      fn_z(`getPathGenerator - ignoring character: "${error}".`);
    }
    return value = fn_da(value3?.path), this.fontExtraProperties || arg.delete(value2), this.#t.set(arg2, value), value;
  }
  get black() {
    return this.#e.black;
  }
  get bold() {
    return this.#e.bold;
  }
  get disableFontFace() {
    return this.#e.disableFontFace;
  }
  set disableFontFace(arg) {
    shadow(this, "disableFontFace", !!arg);
  }
  get fontExtraProperties() {
    return this.#e.fontExtraProperties;
  }
  get isInvalidPDFjsFont() {
    return this.#e.isInvalidPDFjsFont;
  }
  get isType3Font() {
    return this.#e.isType3Font;
  }
  get italic() {
    return this.#e.italic;
  }
  get missingFile() {
    return this.#e.missingFile;
  }
  get remeasure() {
    return this.#e.remeasure;
  }
  get vertical() {
    return this.#e.vertical;
  }
  get bbox() {
    return this.#e.bbox;
  }
  get fontMatrix() {
    return this.#e.fontMatrix;
  }
  get fallbackName() {
    return this.#e.fallbackName;
  }
  get loadedName() {
    return this.#e.loadedName;
  }
  get mimetype() {
    return this.missingFile ? null : "font/opentype";
  }
  get data() {
    return this.#e.data;
  }
  clearData() {
    this.#e.clearData();
  }
  get cssFontInfo() {
    return this.#e.cssFontInfo;
  }
  get systemFontInfo() {
    return this.#e.systemFontInfo;
  }
}

class Class_Pi {
  #t = null;
  #e = null;
  _fullReader = null;
  _rangeReaders = new Set();
  _source = null;
  constructor(_source, arg, arg2) {
    this._source = _source, this.#t = arg, this.#e = arg2;
  }
  get _progressiveDataLength() {
    return this._fullReader?._loaded ?? 0;
  }
  getFullReader() {
    return fn__t(!this._fullReader, "BasePDFStream.getFullReader can only be called once."), this._fullReader = new this.#t(this);
  }
  getRangeReader(arg, arg2) {
    if (arg2 <= this._progressiveDataLength) return null;
    const value = new this.#e(this, arg, arg2);
    return this._rangeReaders.add(value), value;
  }
  cancelAllRequests(arg) {
    this._fullReader?.cancel(arg);
    for (const item of new Set(this._rangeReaders)) item.cancel(arg);
  }
}

class Class_Ii {
  onProgress = null;
  _contentLength = 0;
  _filename = null;
  _headersCapability = Promise.withResolvers();
  _isRangeSupported = !1;
  _isStreamingSupported = !1;
  _loaded = 0;
  _stream = null;
  constructor(_stream) {
    this._stream = _stream;
  }
  _callOnProgress() {
    this.onProgress?.({
      loaded: this._loaded,
      total: this._contentLength
    });
  }
  get headersReady() {
    return this._headersCapability.promise;
  }
  get filename() {
    return this._filename;
  }
  get contentLength() {
    return this._contentLength;
  }
  get isRangeSupported() {
    return this._isRangeSupported;
  }
  get isStreamingSupported() {
    return this._isStreamingSupported;
  }
  async read() {
    fn_nt("Abstract method `read` called");
  }
  cancel(arg) {
    fn_nt("Abstract method `cancel` called");
  }
}

class Class_ki {
  _stream = null;
  constructor(_stream, arg, arg2) {
    this._stream = _stream;
  }
  async read() {
    fn_nt("Abstract method `read` called");
  }
  cancel(arg) {
    fn_nt("Abstract method `cancel` called");
  }
}

function fn_Yc(arg) {
  let value = !0,
    value2 = fn("filename\\*", "i").exec(arg);
  if (value2) {
    value2 = value2[1];
    let value3 = fn5(value2);
    return value3 = unescape(value3), value3 = fn6(value3), value3 = fn7(value3), fn3(value3);
  }
  if (value2 = fn4(arg), value2) {
    const value3 = fn7(value2);
    return fn3(value3);
  }
  if (value2 = fn("filename", "i").exec(arg), value2) {
    value2 = value2[1];
    let value3 = fn5(value2);
    return value3 = fn7(value3), fn3(value3);
  }
  function fn(arg2, arg3) {
    return new RegExp("(?:^|;)\\s*" + arg2 + '\\s*=\\s*([^";\\s][^;\\s]*|"(?:[^"\\\\]|\\\\"?)+"?)', arg3);
  }
  function fn2(arg2, arg3) {
    if (arg2) {
      if (!/^[\x00-\xFF]+$/.test(arg3)) return arg3;
      try {
        const textDecoder = new TextDecoder(arg2, {
            fatal: !0
          }),
          value3 = fn_Ei(arg3);
        arg3 = textDecoder.decode(value3), value = !1;
      } catch {}
    }
    return arg3;
  }
  function fn3(arg2) {
    return value && /[\x80-\xff]/.test(arg2) && (arg2 = fn2("utf-8", arg2), value && (arg2 = fn2("iso-8859-1", arg2))), arg2;
  }
  function fn4(arg2) {
    const list = [];
    let value3;
    const value4 = fn("filename\\*((?!0\\d)\\d+)(\\*?)", "ig");
    for (; (value3 = value4.exec(arg2)) !== null;) {
      let [, value5, value6, value7] = value3;
      if (value5 = parseInt(value5, 10), value5 in list) {
        if (value5 === 0) break;
        continue;
      }
      list[value5] = [value6, value7];
    }
    const list2 = [];
    for (let count = 0; count < list.length && count in list; ++count) {
      let [value5, value6] = list[count];
      value6 = fn5(value6), value5 && (value6 = unescape(value6), count === 0 && (value6 = fn6(value6))), list2.push(value6);
    }
    return list2.join("");
  }
  function fn5(arg2) {
    if (arg2.startsWith('"')) {
      const value3 = arg2.slice(1).split('\\"');
      for (let count = 0; count < value3.length; ++count) {
        const value4 = value3[count].indexOf('"');
        value4 !== -1 && (value3[count] = value3[count].slice(0, value4), value3.length = count + 1), value3[count] = value3[count].replaceAll(/\\(.)/g, "$1");
      }
      arg2 = value3.join('"');
    }
    return arg2;
  }
  function fn6(arg2) {
    const value3 = arg2.indexOf("'");
    if (value3 === -1) return arg2;
    const value4 = arg2.slice(0, value3),
      value5 = arg2.slice(value3 + 1).replace(/^[^']*'/, "");
    return fn2(value4, value5);
  }
  function fn7(arg2) {
    return !arg2.startsWith("=?") || /[\x00-\x19\x80-\xff]/.test(arg2) ? arg2 : arg2.replaceAll(/=\?([\w-]*)\?([QB])\?((?:[^?]|\?(?!=))*)\?=/gi, function (arg3, arg4, arg5, arg6) {
      if (arg5 === "q" || arg5 === "Q") return arg6 = arg6.replaceAll("_", " ").replaceAll(/=([0-9a-f]{2})/gi, (arg7, arg8) => String.fromCharCode(parseInt(arg8, 16))), fn2(arg4, arg6);
      try {
        arg6 = atob(arg6);
      } catch {}
      return fn2(arg4, arg6);
    });
  }
  return "";
}

function fn_Ta(arg, arg2) {
  const headers = new Headers();
  if (!arg || !arg2 || typeof arg2 != "object") return headers;
  for (const value in arg2) {
    const value2 = arg2[value];
    value2 !== void 0 && headers.append(value, value2);
  }
  return headers;
}

function fn_Kc(arg) {
  let length = arg.length;
  for (; length > 0 && arg[length - 1] !== " " && /\s/.test(arg[length - 1]);) length--;
  return arg.slice(0, length);
}

function fn_Oi(arg) {
  return URL.parse(arg)?.origin ?? null;
}

function fn_xa({
  responseHeaders,
  isHttp,
  rangeChunkSize,
  disableRange
}) {
  const value = {
      contentLength: 0,
      isRangeSupported: !1
    },
    contentLength = parseInt(responseHeaders.get("Content-Length"), 10);
  return !Number.isInteger(contentLength) || (value.contentLength = contentLength, contentLength <= 2 * rangeChunkSize) || disableRange || !isHttp || responseHeaders.get("Accept-Ranges") !== "bytes" || (responseHeaders.get("Content-Encoding") || "identity") === "identity" && (value.isRangeSupported = !0), value;
}

function fn_Ca(arg) {
  const value = arg.get("Content-Disposition");
  if (value) {
    let value2 = fn_Yc(value);
    if (value2.includes("%")) try {
      value2 = decodeURIComponent(value2);
    } catch {}
    if (isPdfFile(value2)) return value2;
  }
  return null;
}

function fn_Mi(arg, arg2) {
  return new ResponseException(`Unexpected server response (${arg}) while retrieving PDF "${arg2.href}".`, arg, arg === 404 || arg === 0 && arg2.protocol === "file:");
}

function fn_Pa2(arg, arg2) {
  if (arg !== arg2) throw new Error(`Expected range response-origin "${arg}" to match "${arg2}".`);
}

function fn_Ia(arg, headers, arg2, arg3) {
  return fetch(arg, {
    method: "GET",
    headers,
    signal: arg3.signal,
    mode: "cors",
    credentials: arg2 ? "include" : "same-origin",
    redirect: "follow"
  });
}

function fn_ka(arg, arg2) {
  if (arg !== 200 && arg !== 206) throw fn_Mi(arg, arg2);
}

function fn_Fi(arg) {
  if (arg instanceof Uint8Array) return arg.buffer;
  if (arg instanceof ArrayBuffer) return arg;
  throw new Error(`getArrayBuffer - unexpected data: ${arg}`);
}

class Class_qc extends Class_Pi {
  _responseOrigin = null;
  constructor(arg) {
    super(arg, Class_Jc, Class_Qc2);
    const {
      httpHeaders,
      url
    } = arg;
    fn__t(/https?:/.test(url.protocol), "PDFFetchStream only supports http(s):// URLs."), this.headers = fn_Ta(!0, httpHeaders);
  }
}

class Class_Jc extends Class_Ii {
  _abortController = new AbortController();
  _reader = null;
  constructor(arg) {
    super(arg);
    const {
      disableRange,
      disableStream,
      rangeChunkSize,
      url,
      withCredentials
    } = arg._source;
    this._isStreamingSupported = !disableStream;
    const headers = new Headers(arg.headers);
    fn_Ia(url, headers, withCredentials, this._abortController).then(result => {
      arg._responseOrigin = fn_Oi(result.url), fn_ka(result.status, url), this._reader = result.body.getReader();
      const headers2 = result.headers,
        {
          contentLength,
          isRangeSupported
        } = fn_xa({
          responseHeaders: headers2,
          isHttp: !0,
          rangeChunkSize,
          disableRange
        });
      this._contentLength = contentLength, this._isRangeSupported = isRangeSupported, this._filename = fn_Ca(headers2), !this._isStreamingSupported && this._isRangeSupported && this.cancel(new AbortException("Streaming is disabled.")), this._headersCapability.resolve();
    }).catch(this._headersCapability.reject);
  }
  async read() {
    await this._headersCapability.promise;
    const {
      value,
      done
    } = await this._reader.read();
    return done ? {
      value,
      done
    } : (this._loaded += value.byteLength, this._callOnProgress(), {
      value: fn_Fi(value),
      done: !1
    });
  }
  cancel(arg) {
    this._reader?.cancel(arg).catch(() => {}), this._abortController.abort();
  }
}

class Class_Qc2 extends Class_ki {
  _abortController = new AbortController();
  _readCapability = Promise.withResolvers();
  _reader = null;
  constructor(arg, arg2, arg3) {
    super(arg, arg2, arg3);
    const {
        url,
        withCredentials
      } = arg._source,
      headers = new Headers(arg.headers);
    headers.append("Range", `bytes=${arg2}-${arg3 - 1}`), fn_Ia(url, headers, withCredentials, this._abortController).then(result => {
      const value = fn_Oi(result.url);
      fn_Pa2(value, arg._responseOrigin), fn_ka(result.status, url), this._reader = result.body.getReader(), this._readCapability.resolve();
    }).catch(this._readCapability.reject), this._readCapability.promise.catch(() => {});
  }
  async read() {
    await this._readCapability.promise;
    const {
      value,
      done
    } = await this._reader.read();
    return done ? {
      value,
      done
    } : {
      value: fn_Fi(value),
      done: !1
    };
  }
  cancel(arg) {
    this._reader?.cancel(arg).catch(() => {}), this._abortController.abort();
  }
}

function fn_xn(arg) {
  return arg instanceof Uint8Array && arg.byteLength === arg.buffer.byteLength ? arg.buffer : new Uint8Array(arg).buffer;
}

function fn_Ri() {
  for (const _request of this._requests) _request.resolve({
    value: void 0,
    done: !0
  });
  this._requests.length = 0;
}

class Class_Zc extends Class_Pi {
  _progressiveDone = !1;
  _queuedChunks = [];
  constructor(arg) {
    super(arg, Class_th, Class_eh);
    const {
        pdfDataRangeTransport
      } = arg,
      {
        initialData,
        progressiveDone
      } = pdfDataRangeTransport;
    if (initialData?.length > 0) {
      const value = fn_xn(initialData);
      this._queuedChunks.push(value);
    }
    this._progressiveDone = progressiveDone;
    const fn = arg2 => {
      switch (arg2.type) {
        case "range":
        case "progressiveRead":
          this.#t(arg2.begin, arg2.chunk);
          break;
        case "progressiveDone":
          this._fullReader?.progressiveDone(), this._progressiveDone = !0;
          break;
      }
    };
    pdfDataRangeTransport.transportReady(fn);
  }
  #t(arg, arg2) {
    const value = fn_xn(arg2);
    if (arg === void 0) this._fullReader ? this._fullReader._enqueue(value) : this._queuedChunks.push(value);else {
      const value2 = this._rangeReaders.keys().find(item => item._begin === arg);
      fn__t(value2, "#onReceiveData - no `PDFDataTransportStreamRangeReader` instance found."), value2._enqueue(value);
    }
  }
  getFullReader() {
    const fullReader = super.getFullReader();
    return this._queuedChunks = null, fullReader;
  }
  getRangeReader(arg, arg2) {
    const rangeReader = super.getRangeReader(arg, arg2);
    return rangeReader && (rangeReader.onDone = () => this._rangeReaders.delete(rangeReader), this._source.pdfDataRangeTransport.requestDataRange(arg, arg2)), rangeReader;
  }
  cancelAllRequests(arg) {
    super.cancelAllRequests(arg), this._source.pdfDataRangeTransport.abort();
  }
}

class Class_th extends Class_Ii {
  #t = fn_Ri.bind(this);
  _done = !1;
  _queuedChunks = null;
  _requests = [];
  constructor(arg) {
    super(arg);
    const {
        pdfDataRangeTransport,
        disableRange,
        disableStream
      } = arg._source,
      {
        length: _contentLength,
        contentDispositionFilename
      } = pdfDataRangeTransport;
    this._queuedChunks = arg._queuedChunks || [];
    for (const _queuedChunk of this._queuedChunks) this._loaded += _queuedChunk.byteLength;
    this._done = arg._progressiveDone, this._contentLength = _contentLength, this._isStreamingSupported = !disableStream, this._isRangeSupported = !disableRange, isPdfFile(contentDispositionFilename) && (this._filename = contentDispositionFilename), this._headersCapability.resolve();
    const _loaded = this._loaded;
    Promise.resolve().then(() => {
      _loaded > 0 && this._loaded === _loaded && this._callOnProgress();
    });
  }
  _enqueue(value) {
    this._done || (this._requests.length > 0 ? this._requests.shift().resolve({
      value,
      done: !1
    }) : this._queuedChunks.push(value), this._loaded += value.byteLength, this._callOnProgress());
  }
  async read() {
    if (this._queuedChunks.length > 0) return {
      value: this._queuedChunks.shift(),
      done: !1
    };
    if (this._done) return {
      value: void 0,
      done: !0
    };
    const value = Promise.withResolvers();
    return this._requests.push(value), value.promise;
  }
  cancel(arg) {
    this._done = !0, this.#t();
  }
  progressiveDone() {
    this._done ||= !0, this._queuedChunks.length === 0 && this.#t();
  }
}

class Class_eh extends Class_ki {
  #t = fn_Ri.bind(this);
  onDone = null;
  _begin = -1;
  _done = !1;
  _queuedChunk = null;
  _requests = [];
  constructor(arg, _begin, arg2) {
    super(arg, _begin, arg2), this._begin = _begin;
  }
  _enqueue(_queuedChunk) {
    this._done || (this._requests.length === 0 ? this._queuedChunk = _queuedChunk : (this._requests.shift().resolve({
      value: _queuedChunk,
      done: !1
    }), this.#t()), this._done = !0, this.onDone?.());
  }
  async read() {
    if (this._queuedChunk) {
      const _queuedChunk = this._queuedChunk;
      return this._queuedChunk = null, {
        value: _queuedChunk,
        done: !1
      };
    }
    if (this._done) return {
      value: void 0,
      done: !0
    };
    const value = Promise.withResolvers();
    return this._requests.push(value), value.promise;
  }
  cancel(arg) {
    this._done = !0, this.#t(), this.onDone?.();
  }
}

const const_Wi2 = 200;

const const_Cn2 = 206;

function fn_sh(arg) {
  return typeof arg != "string" ? arg : fn_Ei(arg).buffer;
}

class Class_ih extends Class_Pi {
  #t = new WeakMap();
  _responseOrigin = null;
  constructor(arg) {
    super(arg, Class_rh, Class_nh);
    const {
      httpHeaders,
      url
    } = arg;
    this.url = url, this.isHttp = /https?:/.test(url.protocol), this.headers = fn_Ta(this.isHttp, httpHeaders);
  }
  _request(arg) {
    const xMLHttpRequest = new XMLHttpRequest(),
      value = {
        validateStatus: null,
        onHeadersReceived: arg.onHeadersReceived,
        onDone: arg.onDone,
        onError: arg.onError,
        onProgress: arg.onProgress
      };
    this.#t.set(xMLHttpRequest, value), xMLHttpRequest.open("GET", this.url), xMLHttpRequest.withCredentials = this._source.withCredentials;
    for (const [header, header2] of this.headers) xMLHttpRequest.setRequestHeader(header, header2);
    return this.isHttp && "begin" in arg && "end" in arg ? (xMLHttpRequest.setRequestHeader("Range", `bytes=${arg.begin}-${arg.end - 1}`), value.validateStatus = arg2 => arg2 === const_Cn2 || arg2 === const_Wi2) : value.validateStatus = arg2 => arg2 === const_Wi2, xMLHttpRequest.responseType = "arraybuffer", fn__t(arg.onError, "Expected `onError` callback to be provided."), xMLHttpRequest.onerror = () => arg.onError(xMLHttpRequest.status), xMLHttpRequest.onreadystatechange = this.#s.bind(this, xMLHttpRequest), xMLHttpRequest.onprogress = this.#e.bind(this, xMLHttpRequest), xMLHttpRequest.send(null), xMLHttpRequest;
  }
  #e(arg, arg2) {
    this.#t.get(arg)?.onProgress?.(arg2);
  }
  #s(arg, arg2) {
    const value = this.#t.get(arg);
    if (!value || (arg.readyState >= 2 && value.onHeadersReceived && (value.onHeadersReceived(), delete value.onHeadersReceived), arg.readyState !== 4) || !this.#t.has(arg)) return;
    if (this.#t.delete(arg), arg.status === 0 && this.isHttp) {
      value.onError(arg.status);
      return;
    }
    const status = arg.status || const_Wi2;
    if (!value.validateStatus(status)) {
      value.onError(arg.status);
      return;
    }
    const value2 = fn_sh(arg.response);
    if (status === const_Cn2) {
      const responseHeader = arg.getResponseHeader("Content-Range");
      /bytes \d+-\d+\/\d+/.test(responseHeader) ? value.onDone(value2) : (fn_z('Missing or invalid "Content-Range" header.'), value.onError(0));
    } else value2 ? value.onDone(value2) : value.onError(arg.status);
  }
  _abortRequest(arg) {
    this.#t.has(arg) && (this.#t.delete(arg), arg.abort());
  }
  getRangeReader(arg, arg2) {
    const rangeReader = super.getRangeReader(arg, arg2);
    return rangeReader && (rangeReader.onClosed = () => this._rangeReaders.delete(rangeReader)), rangeReader;
  }
}

class Class_rh extends Class_Ii {
  #t = fn_Ri.bind(this);
  _cachedChunks = [];
  _done = !1;
  _requests = [];
  _storedError = null;
  constructor(arg) {
    super(arg), this._fullRequestXhr = arg._request({
      onHeadersReceived: this.#e.bind(this),
      onDone: this.#s.bind(this),
      onError: this.#i.bind(this),
      onProgress: this.#r.bind(this)
    });
  }
  #e() {
    const _stream = this._stream,
      {
        disableRange,
        rangeChunkSize
      } = _stream._source,
      _fullRequestXhr = this._fullRequestXhr;
    _stream._responseOrigin = fn_Oi(_fullRequestXhr.responseURL);
    const allResponseHeaders = _fullRequestXhr.getAllResponseHeaders(),
      headers = new Headers(allResponseHeaders ? fn_Kc(allResponseHeaders.trimStart()).split(/[\r\n]+/).map(item => {
        const [value, ...value2] = item.split(": ");
        return [value, value2.join(": ")];
      }) : []),
      {
        contentLength,
        isRangeSupported
      } = fn_xa({
        responseHeaders: headers,
        isHttp: _stream.isHttp,
        rangeChunkSize,
        disableRange
      });
    this._contentLength = contentLength, this._isRangeSupported = isRangeSupported, this._filename = fn_Ca(headers), this._isRangeSupported && _stream._abortRequest(_fullRequestXhr), this._headersCapability.resolve();
  }
  #s(value) {
    this._requests.length > 0 ? this._requests.shift().resolve({
      value,
      done: !1
    }) : this._cachedChunks.push(value), this._done = !0, this._cachedChunks.length === 0 && this.#t();
  }
  #i(arg) {
    this._storedError = fn_Mi(arg, this._stream.url), this._headersCapability.reject(this._storedError);
    for (const _request of this._requests) _request.reject(this._storedError);
    this._requests.length = 0, this._cachedChunks.length = 0;
  }
  #r(arg) {
    this.onProgress?.({
      loaded: arg.loaded,
      total: arg.lengthComputable ? arg.total : this._contentLength
    });
  }
  async read() {
    if (await this._headersCapability.promise, this._storedError) throw this._storedError;
    if (this._cachedChunks.length > 0) return {
      value: this._cachedChunks.shift(),
      done: !1
    };
    if (this._done) return {
      value: void 0,
      done: !0
    };
    const value = Promise.withResolvers();
    return this._requests.push(value), value.promise;
  }
  cancel(arg) {
    this._done = !0, this._headersCapability.reject(arg), this.#t(), this._stream._abortRequest(this._fullRequestXhr), this._fullRequestXhr = null;
  }
}

class Class_nh extends Class_ki {
  #t = fn_Ri.bind(this);
  onClosed = null;
  _done = !1;
  _queuedChunk = null;
  _requests = [];
  _storedError = null;
  constructor(arg, begin, end) {
    super(arg, begin, end), this._requestXhr = arg._request({
      begin,
      end,
      onHeadersReceived: this.#e.bind(this),
      onDone: this.#s.bind(this),
      onError: this.#i.bind(this),
      onProgress: null
    });
  }
  #e() {
    const value = fn_Oi(this._requestXhr?.responseURL);
    try {
      fn_Pa2(value, this._stream._responseOrigin);
    } catch (_storedError) {
      this._storedError = _storedError, this.#i(0);
    }
  }
  #s(_queuedChunk) {
    this._requests.length > 0 ? this._requests.shift().resolve({
      value: _queuedChunk,
      done: !1
    }) : this._queuedChunk = _queuedChunk, this._done = !0, this.#t(), this.onClosed?.();
  }
  #i(arg) {
    this._storedError ??= fn_Mi(arg, this._stream.url);
    for (const _request of this._requests) _request.reject(this._storedError);
    this._requests.length = 0, this._queuedChunk = null;
  }
  async read() {
    if (this._storedError) throw this._storedError;
    if (this._queuedChunk !== null) {
      const _queuedChunk = this._queuedChunk;
      return this._queuedChunk = null, {
        value: _queuedChunk,
        done: !1
      };
    }
    if (this._done) return {
      value: void 0,
      done: !0
    };
    const value = Promise.withResolvers();
    return this._requests.push(value), value.promise;
  }
  cancel(arg) {
    this._done = !0, this.#t(), this._stream._abortRequest(this._requestXhr), this.onClosed?.();
  }
}

function fn_Oa2(arg, arg2 = null) {
  const builtinModule = process.getBuiltinModule("fs"),
    {
      Readable
    } = process.getBuiltinModule("stream"),
    readStream = builtinModule.createReadStream(arg, arg2);
  return Readable.toWeb(readStream);
}

class Class_ah extends Class_Pi {
  constructor(arg) {
    super(arg, Class_oh, Class_lh);
    const {
      url
    } = arg;
    fn__t(url.protocol === "file:", "PDFNodeStream only supports file:// URLs.");
  }
}

class Class_oh extends Class_Ii {
  _reader = null;
  constructor(arg) {
    super(arg);
    const {
      disableRange,
      disableStream,
      rangeChunkSize,
      url
    } = arg._source;
    this._isStreamingSupported = !disableStream, process.getBuiltinModule("fs/promises").lstat(url).then(result => {
      const value = fn_Oa2(url);
      this._reader = value.getReader();
      const {
        size
      } = result;
      this._contentLength = size, this._isRangeSupported = !disableRange && size > 2 * rangeChunkSize, !this._isStreamingSupported && this._isRangeSupported && this.cancel(new AbortException("Streaming is disabled.")), this._headersCapability.resolve();
    }).catch(error => {
      error.code === "ENOENT" && (error = fn_Mi(0, url)), this._headersCapability.reject(error);
    });
  }
  async read() {
    await this._headersCapability.promise;
    const {
      value,
      done
    } = await this._reader.read();
    return done ? {
      value,
      done
    } : (this._loaded += value.byteLength, this._callOnProgress(), {
      value: fn_Fi(value),
      done: !1
    });
  }
  cancel(arg) {
    this._reader?.cancel(arg).catch(() => {});
  }
}

class Class_lh extends Class_ki {
  _readCapability = Promise.withResolvers();
  _reader = null;
  constructor(arg, start, arg2) {
    super(arg, start, arg2);
    const {
      url
    } = arg._source;
    try {
      const value = fn_Oa2(url, {
        start,
        end: arg2 - 1
      });
      this._reader = value.getReader(), this._readCapability.resolve();
    } catch (error) {
      this._readCapability.reject(error);
    }
    this._readCapability.promise.catch(() => {});
  }
  async read() {
    await this._readCapability.promise;
    const {
      value,
      done
    } = await this._reader.read();
    return done ? {
      value,
      done
    } : {
      value: fn_Fi(value),
      done: !1
    };
  }
  cancel(arg) {
    this._reader?.cancel(arg).catch(() => {});
  }
}

function fn_ch(arg) {
  return fn_bs(arg) ? Class_qc : const_Yt ? Class_ah : Class_ih;
}

export class GlobalWorkerOptions {
  static #t = null;
  static #e = [];
  static #s = "";
  static #i = "";
  static get rendererPorts() {
    return this.#e;
  }
  static set rendererPorts(arg) {
    if (!Array.isArray(arg) || !arg.every(item => typeof Worker < "u" && item instanceof Worker)) throw new Error("Invalid `rendererPorts` type.");
    this.#e = arg;
  }
  static get rendererSrc() {
    return this.#s;
  }
  static set rendererSrc(arg) {
    if (typeof arg != "string") throw new Error("Invalid `rendererSrc` type.");
    this.#s = arg;
  }
  static get workerPort() {
    return this.#t;
  }
  static set workerPort(arg) {
    if (!(typeof Worker < "u" && arg instanceof Worker) && arg !== null) throw new Error("Invalid `workerPort` type.");
    this.#t = arg;
  }
  static get workerSrc() {
    return this.#i;
  }
  static set workerSrc(arg) {
    if (typeof arg != "string") throw new Error("Invalid `workerSrc` type.");
    this.#i = arg;
  }
}

class Class_hh {
  #t;
  #e;
  constructor({
    parsedData,
    rawData
  }) {
    this.#t = parsedData, this.#e = rawData;
  }
  getRaw() {
    return this.#e;
  }
  get(arg) {
    return this.#t.get(arg) ?? null;
  }
  [Symbol.iterator]() {
    return this.#t.entries();
  }
}

class Class_dh {
  static strings = ["fontFamily", "fontWeight", "italicAngle"];
}

class Class_uh {
  static strings = ["css", "loadedName", "baseFontName", "src"];
}

class Class_ts2 {
  static bools = ["black", "bold", "disableFontFace", "fontExtraProperties", "isInvalidPDFjsFont", "isType3Font", "italic", "missingFile", "remeasure", "vertical"];
  static strings = ["fallbackName", "loadedName"];
  static OFFSET_BBOX = Math.ceil(this.bools.length * 2 / 8);
  static OFFSET_FONT_MATRIX = this.OFFSET_BBOX + 1 + 8;
  static OFFSET_STRINGS = this.OFFSET_FONT_MATRIX + 1 + 48;
}

class Class_Re {
  static KIND = 0;
  static HAS_BBOX = 1;
  static HAS_BACKGROUND = 2;
  static SHADING_TYPE = 3;
  static N_COORD = 4;
  static N_COLOR = 8;
  static N_STOP = 12;
  static N_FIGURES = 16;
}

class Class_fh {
  static get decoder() {
    return shadow(this, "decoder", new TextDecoder());
  }
  static get encoder() {
    return shadow(this, "encoder", new TextEncoder());
  }
}

function fn_As(arg, arg2, arg3, arg4 = 0) {
  const {
    decoder
  } = Class_fh;
  for (let count = 0; count < arg3; count++) arg4 += arg2.getUint32(arg4) + 4;
  const uint32 = arg2.getUint32(arg4);
  return decoder.decode(new Uint8Array(arg, arg4 + 4, uint32));
}

class Class_ph {
  #t;
  #e;
  constructor(arg) {
    this.#t = arg, this.#e = new DataView(arg);
  }
  #s(arg) {
    return fn__t(arg < Class_dh.strings.length, "Invalid string index"), fn_As(this.#t, this.#e, arg);
  }
  get fontFamily() {
    return shadow(this, "fontFamily", this.#s(0));
  }
  get fontWeight() {
    return shadow(this, "fontWeight", this.#s(1));
  }
  get italicAngle() {
    return shadow(this, "italicAngle", this.#s(2));
  }
}

class Class_gh {
  #t;
  #e;
  constructor(arg) {
    this.#t = arg, this.#e = new DataView(arg);
  }
  #s(arg) {
    return fn__t(arg < Class_uh.strings.length, "Invalid string index"), fn_As(this.#t, this.#e, arg, 4);
  }
  get css() {
    return shadow(this, "css", this.#s(0));
  }
  get loadedName() {
    return shadow(this, "loadedName", this.#s(1));
  }
  get baseFontName() {
    return shadow(this, "baseFontName", this.#s(2));
  }
  get src() {
    return shadow(this, "src", this.#s(3));
  }
  get style() {
    let count = 0;
    count += 4 + this.#e.getUint32(count);
    const style = fn_As(this.#t, this.#e, 0, count),
      weight = fn_As(this.#t, this.#e, 1, count);
    return shadow(this, "style", {
      style,
      weight
    });
  }
}

class Class_mh {
  #t;
  #e;
  constructor(arg) {
    this.#t = arg, this.#e = new DataView(arg);
  }
  #s(arg) {
    fn__t(arg < Class_ts2.bools.length, "Invalid boolean index");
    const value = Math.floor(arg / 4),
      value2 = arg * 2 % 8,
      value3 = this.#e.getUint8(value) >> value2 & 3;
    return value3 === 0 ? void 0 : value3 === 2;
  }
  get black() {
    return shadow(this, "black", this.#s(0));
  }
  get bold() {
    return shadow(this, "bold", this.#s(1));
  }
  get disableFontFace() {
    return shadow(this, "disableFontFace", this.#s(2));
  }
  get fontExtraProperties() {
    return shadow(this, "fontExtraProperties", this.#s(3));
  }
  get isInvalidPDFjsFont() {
    return shadow(this, "isInvalidPDFjsFont", this.#s(4));
  }
  get isType3Font() {
    return shadow(this, "isType3Font", this.#s(5));
  }
  get italic() {
    return shadow(this, "italic", this.#s(6));
  }
  get missingFile() {
    return shadow(this, "missingFile", this.#s(7));
  }
  get remeasure() {
    return shadow(this, "remeasure", this.#s(8));
  }
  get vertical() {
    return shadow(this, "vertical", this.#s(9));
  }
  #i(arg, arg2, arg3, arg4) {
    const uint8 = this.#e.getUint8(arg++);
    if (uint8 === 0) return;
    fn__t(uint8 === arg2, "Invalid array length.");
    const array = new Array(uint8);
    for (let count = 0; count < uint8; count++) array[count] = this.#e[arg3](arg, !0), arg += arg4;
    return array;
  }
  get bbox() {
    return shadow(this, "bbox", this.#i(Class_ts2.OFFSET_BBOX, 4, "getInt16", 2));
  }
  get fontMatrix() {
    return shadow(this, "fontMatrix", this.#i(Class_ts2.OFFSET_FONT_MATRIX, 6, "getFloat64", 8));
  }
  #r(arg) {
    return fn__t(arg < Class_ts2.strings.length, "Invalid string index"), fn_As(this.#t, this.#e, arg, Class_ts2.OFFSET_STRINGS + 4);
  }
  get fallbackName() {
    return shadow(this, "fallbackName", this.#r(0));
  }
  get loadedName() {
    return shadow(this, "loadedName", this.#r(1));
  }
  #n(arg) {
    let OFFSET_STRINGS = Class_ts2.OFFSET_STRINGS;
    for (let count = 0; count <= arg; count++) OFFSET_STRINGS += 4 + this.#e.getUint32(OFFSET_STRINGS);
    const uint32 = this.#e.getUint32(OFFSET_STRINGS);
    return {
      offset: OFFSET_STRINGS,
      length: uint32
    };
  }
  get data() {
    const {
      offset,
      length
    } = this.#n(2);
    return length ? new Uint8Array(this.#t, offset + 4, length) : void 0;
  }
  clearData() {
    const {
      offset,
      length
    } = this.#n(2);
    length && (this.#e.setUint32(offset, 0), this.#t = new Uint8Array(this.#t, 0, offset + 4).slice().buffer, this.#e = new DataView(this.#t));
  }
  get cssFontInfo() {
    const {
      offset,
      length
    } = this.#n(1);
    let value = null;
    if (length) {
      const value2 = new Uint8Array(this.#t, offset + 4, length).slice();
      value = new Class_ph(value2.buffer);
    }
    return shadow(this, "cssFontInfo", value);
  }
  get systemFontInfo() {
    const {
      offset,
      length
    } = this.#n(0);
    let value = null;
    if (length) {
      const value2 = new Uint8Array(this.#t, offset + 4, length).slice();
      value = new Class_gh(value2.buffer);
    }
    return shadow(this, "systemFontInfo", value);
  }
}

class Class_vh {
  constructor(buffer) {
    this.buffer = buffer, this.view = new DataView(buffer), this.data = new Uint8Array(buffer);
  }
  getIR() {
    const view = this.view,
      value = this.data[Class_Re.KIND],
      value2 = !!this.data[Class_Re.HAS_BBOX],
      value3 = !!this.data[Class_Re.HAS_BACKGROUND],
      uint32 = view.getUint32(Class_Re.N_COORD, !0),
      uint2 = view.getUint32(Class_Re.N_COLOR, !0),
      uint3 = view.getUint32(Class_Re.N_STOP, !0);
    let count = 20;
    const float32Array3 = new Float32Array(this.buffer, count, uint32 * 2);
    count += uint32 * 8;
    const uint8Array = new Uint8Array(this.buffer, count, uint2 * 4);
    count += uint2 * 4;
    const list = [];
    for (let count2 = 0; count2 < uint3; ++count2) {
      const float32 = view.getFloat32(count, !0);
      count += 4;
      const uint4 = view.getUint32(count, !0);
      count += 4, list.push([float32, `#${uint4.toString(16).padStart(6, "0")}`]);
    }
    let value4 = null;
    if (value2) {
      value4 = [];
      for (let count2 = 0; count2 < 4; ++count2) value4.push(view.getFloat32(count, !0)), count += 4;
    }
    let uint8Array2 = null;
    if (value3 && (uint8Array2 = new Uint8Array(this.buffer, count, 3), count += 3), value === 1) return ["RadialAxial", "axial", value4, list, [float32Array3[0], float32Array3[1]], [float32Array3[2], float32Array3[3]], null, null];
    if (value === 2) return ["RadialAxial", "radial", value4, list, [float32Array3[0], float32Array3[1]], [float32Array3[3], float32Array3[4]], float32Array3[2], float32Array3[5]];
    if (value === 3) {
      const value5 = this.data[Class_Re.SHADING_TYPE];
      let value6 = null;
      if (float32Array3.length > 0) {
        value6 = const_ue.slice();
        for (let count2 = 0, length = float32Array3.length; count2 < length; count2 += 2) Util.pointBoundingBox(float32Array3[count2], float32Array3[count2 + 1], value6);
      }
      return ["Mesh", value5, float32Array3, uint8Array, uint32, value6, value4, uint8Array2];
    }
    throw new Error(`Unsupported pattern kind: ${value}`);
  }
}

class Class_yh {
  #t;
  constructor(arg) {
    this.#t = arg;
  }
  get path() {
    return FeatureTest.isFloat16ArraySupported ? new Float16Array(this.#t) : new Float32Array(this.#t);
  }
}

const const_De = Symbol("INITIAL_DATA");

const fn_zi2 = () => ({
  ...Promise.withResolvers(),
  data: const_De
});

class Class_Fr {
  #t = new Map();
  get(arg, arg2 = null, arg3 = null) {
    if (arg2) {
      const orInsertComputed = this.#t.getOrInsertComputed(arg, fn_zi2);
      return orInsertComputed.promise.then(() => arg2(orInsertComputed.data), arg3), null;
    }
    const value = this.#t.get(arg);
    if (!value || value.data === const_De) throw new Error(`Requesting object that isn't resolved yet ${arg}.`);
    return value.data;
  }
  has(arg) {
    const value = this.#t.get(arg);
    return !!value && value.data !== const_De;
  }
  delete(arg) {
    const value = this.#t.get(arg);
    return !value || value.data === const_De ? !1 : (this.#t.delete(arg), !0);
  }
  resolve(arg, data = null) {
    const orInsertComputed = this.#t.getOrInsertComputed(arg, fn_zi2);
    if (orInsertComputed.data !== const_De) throw new Error(`Object already resolved ${arg}.`);
    orInsertComputed.data = data, orInsertComputed.resolve();
  }
  reject(arg, arg2) {
    const orInsertComputed = this.#t.getOrInsertComputed(arg, fn_zi2);
    orInsertComputed.data === const_De && (orInsertComputed.promise.catch(() => {}), orInsertComputed.reject(arg2));
  }
  clear() {
    for (const {
      data
    } of this.#t.values()) data?.bitmap?.close();
    this.#t.clear();
  }
  *[Symbol.iterator]() {
    for (const [item, {
      data
    }] of this.#t) data !== const_De && (yield [item, data]);
  }
}

class Class_bh {
  constructor({
    messageHandler,
    commonObjs,
    fontLoader,
    pageCache,
    pdfBug = !1,
    shouldCreatePageObjs = !1
  }) {
    this.messageHandler = messageHandler, this.commonObjs = commonObjs, this.fontLoader = fontLoader, this.pageCache = pageCache, this.pdfBug = pdfBug, this.shouldCreatePageObjs = shouldCreatePageObjs;
  }
  resolveCommonObject(id, arg, arg2) {
    if (arg === "CopyLocalImage") {
      const {
        imageRef
      } = arg2;
      fn__t(imageRef, "The imageRef must be defined.");
      for (const item of this.pageCache.values()) {
        const objs = item.objs || item;
        for (const [, obj] of objs) {
          if (obj?.ref !== imageRef) continue;
          if (!obj.dataLen) return null;
          const value = structuredClone(obj);
          return this.commonObjs.resolve(id, value), obj.dataLen;
        }
      }
      return null;
    }
    switch (arg) {
      case "Font":
        if ("error" in arg2) {
          const error = arg2.error;
          fn_z(`Error during font loading: ${error}`), this.commonObjs.resolve(id, error);
          break;
        }
        const value = new Class_mh(arg2.buffer),
          value2 = this.pdfBug && globalThis.FontInspector?.enabled ? (arg3, arg4) => globalThis.FontInspector.fontAdded(arg3, arg4) : null,
          value3 = new Class_Xc2(value, value2, arg2.charProcOperatorList, arg2.extra);
        this.fontLoader.bind(value3).catch(() => this.messageHandler.sendWithPromise("FontFallback", {
          id
        }).catch(error => {
          fn_z(`FontFallback failed for "${id}": ${error}`);
        })).finally(() => {
          value3.fontExtraProperties || value3.clearData(), this.commonObjs.resolve(id, value3);
        });
        break;
      case "FontPath":
        this.commonObjs.resolve(id, new Class_yh(arg2));
        break;
      case "Image":
        this.commonObjs.resolve(id, arg2);
        break;
      case "Pattern":
        const value4 = new Class_vh(arg2);
        this.commonObjs.resolve(id, value4.getIR());
        break;
      default:
        throw new Error(`Got unknown common object type ${arg}`);
    }
    return null;
  }
  resolveObject(arg, arg2, arg3, arg4) {
    let value = this.pageCache.get(arg2);
    if (!value) {
      if (!this.shouldCreatePageObjs) return !1;
      value = new Class_Fr(), this.pageCache.set(arg2, value);
    }
    const objs = value.objs || value;
    if (objs.has(arg)) return !1;
    if (value._intentStates?.size === 0) return arg4?.bitmap?.close(), !1;
    switch (arg3) {
      case "Image":
      case "Pattern":
        return objs.resolve(arg, arg4), !0;
      default:
        throw new Error(`Got unknown object type ${arg3}`);
    }
  }
}

const const_Ne = Symbol("INTERNAL");

class Class_wh {
  #t = !1;
  #e = !1;
  #s = !1;
  #i = !0;
  constructor(arg, {
    name,
    intent,
    usage,
    rbGroups
  }) {
    this.#t = !!(arg & const_Vt.DISPLAY), this.#e = !!(arg & const_Vt.PRINT), this.name = name, this.intent = intent, this.usage = usage, this.rbGroups = rbGroups;
  }
  get visible() {
    if (this.#s) return this.#i;
    if (!this.#i) return !1;
    const {
      print,
      view
    } = this.usage;
    return this.#t ? view?.viewState !== "OFF" : this.#e ? print?.printState !== "OFF" : !0;
  }
  _setVisible(arg, arg2, arg3 = !1) {
    arg !== const_Ne && fn_nt("Internal method `_setVisible` called."), this.#s = arg3, this.#i = arg2;
  }
  get serializable() {
    return {
      userSet: this.#s,
      visible: this.#i
    };
  }
}

class Class_Rr {
  #t = null;
  #e = new Map();
  #s = null;
  #i = null;
  #r;
  creator = null;
  name = null;
  constructor(arg, renderingIntent = const_Vt.DISPLAY, arg2 = null) {
    if (this.#r = arg, this.renderingIntent = renderingIntent, arg !== null) {
      this.name = arg.name, this.creator = arg.creator, this.#i = arg.order;
      for (const group of arg.groups) this.#e.set(group.id, new Class_wh(renderingIntent, group));
      if (arg2) {
        arg2.size !== this.#e.size && fn_nt("Incorrect serialized groupState.");
        for (const [item, item2] of arg2) this.#e.get(item)._setVisible(const_Ne, item2.visible, item2.userSet);
      } else {
        if (arg.baseState === "OFF") for (const item of this.#e.values()) item._setVisible(const_Ne, !1);
        for (const item of arg.on) this.#e.get(item)._setVisible(const_Ne, !0);
        for (const item of arg.off) this.#e.get(item)._setVisible(const_Ne, !1);
      }
      this.#s = this.getHash();
    }
  }
  #n(arg) {
    const length = arg.length;
    if (length < 2) return !0;
    const value = arg[0];
    for (let count = 1; count < length; count++) {
      const value2 = arg[count];
      let visible;
      if (Array.isArray(value2)) visible = this.#n(value2);else if (this.#e.has(value2)) visible = this.#e.get(value2).visible;else return fn_z(`Optional content group not found: ${value2}`), !0;
      switch (value) {
        case "And":
          if (!visible) return !1;
          break;
        case "Or":
          if (visible) return !0;
          break;
        case "Not":
          return !visible;
        default:
          return !0;
      }
    }
    return value === "And";
  }
  isVisible(arg) {
    if (this.#e.size === 0) return !0;
    if (!arg) return fn_Si("Optional content group not defined."), !0;
    if (arg.type === "OCG") return this.#e.has(arg.id) ? this.#e.get(arg.id).visible : (fn_z(`Optional content group not found: ${arg.id}`), !0);
    if (arg.type === "OCMD") {
      if (arg.expression) return this.#n(arg.expression);
      if (!arg.policy || arg.policy === "AnyOn") {
        for (const id of arg.ids) {
          if (!this.#e.has(id)) return fn_z(`Optional content group not found: ${id}`), !0;
          if (this.#e.get(id).visible) return !0;
        }
        return !1;
      } else if (arg.policy === "AllOn") {
        for (const id of arg.ids) {
          if (!this.#e.has(id)) return fn_z(`Optional content group not found: ${id}`), !0;
          if (!this.#e.get(id).visible) return !1;
        }
        return !0;
      } else if (arg.policy === "AnyOff") {
        for (const id of arg.ids) {
          if (!this.#e.has(id)) return fn_z(`Optional content group not found: ${id}`), !0;
          if (!this.#e.get(id).visible) return !0;
        }
        return !1;
      } else if (arg.policy === "AllOff") {
        for (const id of arg.ids) {
          if (!this.#e.has(id)) return fn_z(`Optional content group not found: ${id}`), !0;
          if (this.#e.get(id).visible) return !1;
        }
        return !0;
      }
      return fn_z(`Unknown optional content policy ${arg.policy}.`), !0;
    }
    return fn_z(`Unknown group type ${arg.type}.`), !0;
  }
  setVisibility(arg, arg2 = !0, arg3 = !0) {
    const value = this.#e.get(arg);
    if (!value) {
      fn_z(`Optional content group not found: ${arg}`);
      return;
    }
    if (arg3 && arg2 && value.rbGroups.length) for (const rbGroup of value.rbGroups) for (const item of rbGroup) item !== arg && this.#e.get(item)?._setVisible(const_Ne, !1, !0);
    value._setVisible(const_Ne, !!arg2, !0), this.#t = null;
  }
  setOCGState({
    state,
    preserveRB
  }) {
    let value;
    for (const item of state) {
      switch (item) {
        case "ON":
        case "OFF":
        case "Toggle":
          value = item;
          continue;
      }
      const value2 = this.#e.get(item);
      if (value2) switch (value) {
        case "ON":
          this.setVisibility(item, !0, preserveRB);
          break;
        case "OFF":
          this.setVisibility(item, !1, preserveRB);
          break;
        case "Toggle":
          this.setVisibility(item, !value2.visible, preserveRB);
          break;
      }
    }
    this.#t = null;
  }
  get hasInitialVisibility() {
    return this.#s === null || this.getHash() === this.#s;
  }
  getOrder() {
    return this.#e.size ? this.#i ? this.#i.slice() : [...this.#e.keys()] : null;
  }
  getGroup(arg) {
    return this.#e.get(arg) || null;
  }
  getHash() {
    if (this.#t !== null) return this.#t;
    const value = new Class_sr();
    for (const [item, item2] of this.#e) value.update(`${item}:${item2.visible}`);
    return this.#t = value.hexdigest();
  }
  [Symbol.iterator]() {
    return this.#e.entries();
  }
  get serializable() {
    const map2 = new Map();
    for (const [item, item2] of this.#e) map2.set(item, item2.serializable);
    return {
      data: this.#r,
      renderingIntent: this.renderingIntent,
      groupState: map2
    };
  }
  static fromSerializable({
    data,
    renderingIntent,
    groupState
  }) {
    return new Class_Rr(data, renderingIntent, groupState);
  }
}

class Class__h {
  #t = null;
  #e = null;
  #s = 0;
  #i = 0;
  #r = null;
  #n = null;
  get pagesNumber() {
    return this.#s;
  }
  set pagesNumber(arg) {
    this.#s !== arg && (this.#s = this.#i = arg, this.#t = null, this.#e = null);
  }
  #a() {
    if (this.#t) return;
    const value = this.#s,
      value2 = this.#t = new Uint32Array(value);
    for (let count = 0; count < value; count++) value2[count] = count + 1;
    this.#e = new Int32Array(value2);
  }
  #o() {
    const map2 = new Map(),
      value = this.#t;
    for (let count = 0, value2 = this.#s; count < value2; count++) {
      const value3 = value[count],
        value4 = map2.get(value3);
      value4 ? value4.push(count + 1) : map2.set(value3, [count + 1]);
    }
    return map2;
  }
  movePages(arg, arg2, arg3) {
    this.#a();
    const value = this.#t,
      length = arg2.length,
      uint32Array = new Uint32Array(length);
    let count = 0;
    for (let count2 = 0; count2 < length; count2++) {
      const value5 = arg2[count2] - 1;
      uint32Array[count2] = value[value5], value5 < arg3 && count++;
    }
    const value2 = this.#s,
      value3 = value2 - length,
      int32Array = new Int32Array(value2),
      value4 = MathClamp(arg3 - count, 0, value3);
    for (let count2 = 0, count3 = 0; count2 < value2; count2++) arg.has(count2 + 1) || (value[count3] = value[count2], int32Array[count3++] = count2 + 1);
    value.copyWithin(value4 + length, value4, value3), value.set(uint32Array, value4), int32Array.copyWithin(value4 + length, value4, value3), int32Array.set(arg2, value4), this.#e = int32Array, value2 === this.#i && value.every((item, index) => item === index + 1) && (this.#t = null);
  }
  deletePages(arg) {
    this.#a();
    const value = this.#t,
      value2 = this.#o();
    this.#n = {
      pageNumberToId: value.slice(),
      pagesNumber: this.#s,
      prevPageNumbers: this.#e.slice()
    };
    const value3 = this.#s - arg.length;
    this.#s = value3;
    const value4 = this.#t = new Uint32Array(value3);
    this.#e = new Int32Array(value3);
    let count = 0,
      count2 = 0;
    for (const item of arg) {
      const value5 = item - 1;
      value5 !== count && (value4.set(value.subarray(count, value5), count2), count2 += value5 - count), count = value5 + 1;
    }
    count < value.length && value4.set(value.subarray(count), count2), this.#l(value2, new Set(arg));
  }
  cancelDelete() {
    this.#n && (this.#t = this.#n.pageNumberToId, this.#s = this.#n.pagesNumber, this.#e = this.#n.prevPageNumbers, this.#n = null);
  }
  cleanSavedData() {
    this.#n = null;
  }
  copyPages(pageNumbers) {
    this.#a(), this.#r = {
      pageNumbers,
      pageIds: pageNumbers.map(pageNumber => this.#t[pageNumber - 1])
    };
  }
  cancelCopy() {
    this.#r = null;
  }
  pastePages(arg) {
    this.#a();
    const value = this.#t,
      value2 = this.#o(),
      {
        pageNumbers,
        pageIds
      } = this.#r,
      value3 = this.#s + pageNumbers.length;
    this.#s = value3;
    const value4 = this.#t = new Uint32Array(value3);
    this.#e = new Int32Array(value3), value4.set(value.subarray(0, arg), 0), value4.set(pageIds, arg), value4.set(value.subarray(arg), arg + pageNumbers.length), this.#l(value2, null, arg, pageNumbers), this.#r = null;
  }
  #l(arg, arg2 = null, arg3 = -1, arg4 = null) {
    const value = this.#e,
      value2 = this.#t,
      value3 = arg3 + (arg4?.length ?? 0),
      map2 = new Map();
    for (let count = 0, value4 = this.#s; count < value4; count++) {
      if (count >= arg3 && count < value3) {
        value[count] = -arg4[count - arg3];
        continue;
      }
      const value5 = value2[count],
        value6 = arg.get(value5);
      let value7 = map2.get(value5) || 0;
      if (arg2 && value6) for (; value7 < value6.length && arg2.has(value6[value7]);) value7++;
      value[count] = value6?.[value7], map2.set(value5, value7 + 1);
    }
  }
  hasBeenAltered() {
    return this.#t !== null;
  }
  #c(arg = null) {
    if (!this.#t) return null;
    const value = new Int32Array(this.#s).fill(-1),
      map2 = new Map();
    if (arg) for (const item of arg) {
      const pageId = this.getPageId(item),
        value2 = map2.get(pageId) ?? 0;
      map2.set(pageId, value2 + 1), value[item - 1] = value2;
    } else for (let count = 0, value2 = this.#s; count < value2; count++) {
      const value3 = this.#t[count],
        value4 = map2.get(value3) ?? 0;
      map2.set(value3, value4 + 1), value[count] = value4;
    }
    return value;
  }
  getPageMappingForSaving(arg = null, copyLevels = this.#c()) {
    arg ??= this.#o();
    let count = 0;
    for (const item of arg.values()) count = Math.max(count, item.length);
    const array = new Array(count);
    for (let count2 = 0; count2 < count; count2++) array[count2] = {
      document: null,
      pageIndices: [],
      includePages: []
    };
    for (const [item, item2] of arg) for (let count2 = 0, length = item2.length; count2 < length; count2++) array[count2].includePages.push([item - 1, item2[count2] - 1]);
    for (const {
      includePages,
      pageIndices
    } of array) {
      includePages.sort((value, value2) => value[0] - value2[0]);
      for (let count2 = 0, length = includePages.length; count2 < length; count2++) pageIndices.push(includePages[count2][1]), includePages[count2] = includePages[count2][0];
    }
    return {
      pageInfos: array,
      copyLevels
    };
  }
  extractPages(arg) {
    arg = Array.from(arg).sort((value, value2) => value - value2);
    const map2 = new Map();
    for (let count = 0, length = arg.length; count < length; count++) {
      const pageId = this.getPageId(arg[count]);
      map2.getOrInsertComputed(pageId, makeArr).push(count + 1);
    }
    return this.getPageMappingForSaving(map2, this.#c(arg));
  }
  getPrevPageNumber(arg) {
    return this.#e?.[arg - 1] ?? 0;
  }
  getPageNumber(arg) {
    if (!this.#t) return arg;
    const value = this.#t;
    for (let count = 0, value2 = this.#s; count < value2; count++) if (value[count] === arg) return count + 1;
    return 0;
  }
  getPageId(arg) {
    return this.#t?.[arg - 1] ?? arg;
  }
  getMapping() {
    return this.#t?.subarray(0, this.pagesNumber);
  }
}

const const_Pn = 5e3;

function fn_nr({
  bitmap,
  annotationBitmaps
}) {
  if (bitmap?.close(), annotationBitmaps) for (const [,, annotationBitmap] of annotationBitmaps) annotationBitmap.close();
}

class Class_Ah2 {
  #t;
  #e = !1;
  #s;
  #i;
  #r = 0;
  #n;
  #a;
  #o;
  #l;
  #c;
  #u;
  #h;
  imageCoordinates = null;
  recordedBBoxes = null;
  constructor({
    rendererWorker,
    renderTasks,
    canvas,
    canvasFactory,
    annotationCanvasMap,
    operatorListState,
    initParams,
    onFrame,
    onError
  }) {
    this.#u = rendererWorker, this.#h = renderTasks, this.#s = canvas, this.#i = canvasFactory, this.#t = annotationCanvasMap, this.#c = operatorListState, this.#a = initParams, this.#n = initParams.renderTaskId, this.#l = onFrame, this.#o = onError;
  }
  async initialize(transparency, arg) {
    try {
      await this.#u.promise;
    } catch {
      return !1;
    }
    if (!this.#u.messageHandler || this.#e) return !1;
    try {
      await this.#u.sendWithPromise("InitializeGraphics", {
        ...this.#a,
        width: this.#s.width,
        height: this.#s.height,
        transparency,
        optionalContentConfig: arg.serializable
      });
    } catch (error) {
      return this.#e || fn_z(`Failed to initialize graphics in renderer worker: ${error.message}. Falling back to main-thread rendering.`), !1;
    }
    return this.#e || this.#h.set(this.#n, this), !0;
  }
  async executeOperatorList(arg, operatorListIdx, arg2) {
    const messageHandler = this.#u.messageHandler;
    if (!messageHandler) throw new Error("Renderer worker was destroyed during rendering.");
    const {
        lastChunk
      } = arg,
      operatorListLength = arg.argsArray.length,
      value = this.#c;
    if (value.sentLength < operatorListLength) {
      const sentLength = value.sentLength;
      messageHandler.send("AppendOperatorList", {
        pageProxyId: this.#a.pageProxyId,
        operatorListId: value.id,
        fnArray: arg.fnArray.slice(sentLength, operatorListLength),
        argsArray: arg.argsArray.slice(sentLength, operatorListLength)
      }), value.sentLength = operatorListLength;
    }
    let operationsFilterMask = null;
    if (arg2 && this.#r < operatorListLength) {
      const value3 = this.#r;
      operationsFilterMask = new Uint8Array(operatorListLength - value3);
      for (let value4 = value3; value4 < operatorListLength; value4++) operationsFilterMask[value4 - value3] = arg2(value4, arg) ? 1 : 0;
      this.#r = operatorListLength;
    }
    const value2 = await this.#u.sendWithPromise("ExecuteOperatorList", {
      renderTaskId: this.#n,
      operatorListIdx,
      operatorListLength,
      operationsFilterMask,
      lastChunk
    }).catch(error => {
      if (!this.#e) throw error;
      return {
        operatorListIdx,
        aborted: !0
      };
    });
    if (value2.aborted && !this.#e) throw new Error("Render task was aborted in the renderer worker.");
    if (lastChunk && value2.operatorListIdx === operatorListLength) {
      this.#h.delete(this.#n);
      const {
        recordedBBoxesBuffer,
        imageCoordinates
      } = value2;
      recordedBBoxesBuffer && (this.recordedBBoxes = Class_Ci.fromBuffer(recordedBBoxesBuffer)), this.imageCoordinates = imageCoordinates ?? null;
    }
    return value2.operatorListIdx;
  }
  cancel() {
    this.#e = !0, this.#h.delete(this.#n), this.#u.messageHandler?.send("CleanupRenderTask", {
      renderTaskId: this.#n
    });
  }
  drawFrame(arg) {
    try {
      arg.bitmap && this.#i.getNoAlphaContext(this.#s).drawImage(arg.bitmap, 0, 0), arg.annotationBitmaps && this.#f(arg.annotationBitmaps);
    } catch (error) {
      this.#o(error);
      return;
    } finally {
      fn_nr(arg);
    }
    this.#l();
  }
  #f(arg) {
    const value = this.#t,
      set2 = new Set();
    for (const [item, item2, item3] of arg) {
      const {
        canvas,
        context
      } = this.#i.create(item3.width, item3.height);
      if (context.drawImage(item3, 0, 0), !item2) {
        value.set(item, canvas);
        continue;
      }
      fn_Ea2(canvas, item2), set2.has(item) ? value.get(item).push(canvas) : (set2.add(item), value.set(item, [canvas]));
    }
  }
}

class Class_Be {
  #t = Promise.withResolvers();
  #e;
  #s;
  #i = null;
  #r = 0;
  #n = new WeakMap();
  #a = [];
  #o = new Set();
  #l = null;
  #c = null;
  #u = 0;
  #h = new Map();
  #f = null;
  #p = null;
  #m = null;
  static #d = 0;
  static #g = new WeakSet();
  destroyed = !1;
  constructor({
    port = null,
    verbosity = fn_oa(),
    enableHWA = !1,
    enableWebGPU = !1
  } = {}) {
    this.verbosity = verbosity, this.#e = enableHWA, this.#s = enableWebGPU, port ? this.#b(port) : this.#w();
  }
  static get isAvailable() {
    return (!!GlobalWorkerOptions.rendererSrc || GlobalWorkerOptions.rendererPorts.length > 0) && typeof Worker < "u" && FeatureTest.isOffscreenCanvasSupported && !!globalThis.document?.fonts;
  }
  get promise() {
    return this.#t.promise;
  }
  get messageHandler() {
    return this.#i;
  }
  get port() {
    return this.#l;
  }
  #v() {
    this.#i.on("RenderFrame", arg => {
      const value2 = this.#h.get(arg.renderTaskId);
      value2 ? value2.drawFrame(arg) : fn_nr(arg);
    }), this.#t.resolve(), this.#i.send("configure", {
      verbosity: this.verbosity,
      enableHWA: this.#e,
      enableWebGPU: this.#s
    });
    const value = this.#a;
    this.#a = null;
    for (const item of value) item();
  }
  #y(arg) {
    this.#a = null, this.#t.reject(arg);
  }
  #b(arg) {
    Class_Be.#g.add(arg), this.#l = arg;
    const value = Class_Be.#d++,
      sourceName = `main${value}`,
      targetName = `renderer${value}`;
    this.#c = {
      sourceName,
      targetName
    };
    const value2 = new Class_xe("main", "renderer", arg);
    value2.send("Connect", {
      sourceName: targetName,
      targetName: sourceName
    }), value2.destroy(), this.#A(arg, new Class_xe(sourceName, targetName, arg), !0);
  }
  #w() {
    try {
      const {
        rendererSrc
      } = GlobalWorkerOptions;
      if (!rendererSrc) throw new Error('No "GlobalWorkerOptions.rendererSrc" specified.');
      const worker = new Worker(fn_va(rendererSrc), {
        type: "module"
      });
      this.#A(worker, new Class_xe("main", "renderer", worker), !1);
    } catch (error) {
      this.#y(error);
    }
  }
  #A(arg, arg2, arg3) {
    let value = null;
    const fn = arg4 => {
      this.#f = null, clearTimeout(value), abortController.abort(), arg2.destroy(), arg3 ? this.#l = null : arg.terminate(), this.#y(new Error(`Renderer worker failed to initialize: "${arg4?.message ?? arg4}".`));
    };
    this.#f = fn;
    const abortController = new AbortController(),
      fn2 = (arg4, arg5) => {
        if (!this.#i) {
          fn(arg5);
          return;
        }
        arg4.preventDefault(), fn_z(`Renderer worker failed: "${arg5}". Falling back to main-thread rendering.`), this.destroy();
      };
    arg.addEventListener("error", event => fn2(event, event.error?.message ?? event.message), {
      signal: abortController.signal
    }), arg.addEventListener("messageerror", event => fn2(event, "Cannot deserialize a message."), {
      signal: abortController.signal
    }), arg3 && (value = setTimeout(() => fn("Connection timed out."), const_Pn)), arg2.on("ready", arg4 => {
      if (!(arg4?.testObj instanceof Uint8Array)) {
        fn("TypedArray transfer test failed.");
        return;
      }
      const value2 = "6.5.438";
      if (value2 !== arg4.workerVersion) {
        fn(`The API version "${value2}" does not match the Worker version "${arg4.workerVersion}".`);
        return;
      }
      this.#f = null, clearTimeout(value), this.#i = arg2, arg3 || (this.#p = arg), this.#m = abortController, this.#v();
    });
  }
  destroy() {
    this.destroyed = !0, this.#l && (this.#i && (this.#S(this.#l), this.#i.send("Disconnect", null)), Class_Be.#g.delete(this.#l), this.#l = null), this.#f?.("Worker was destroyed."), this.#m?.abort(), this.#m = null, this.#p?.terminate(), this.#p = null, this.#i?.destroy(), this.#i = null;
    for (const item of this.#o) item(new Error("Renderer worker was destroyed."));
    this.#o.clear();
  }
  #S(arg) {
    const {
        sourceName,
        targetName
      } = this.#c,
      abortController = new AbortController(),
      value = setTimeout(() => abortController.abort(), const_Pn);
    arg.addEventListener("message", ({
      data
    }) => {
      data?.targetName !== sourceName || data.sourceName !== targetName || (data.action === "RenderFrame" ? fn_nr(data.data) : data.action === "Disconnected" && (clearTimeout(value), abortController.abort()));
    }, {
      signal: abortController.signal
    });
  }
  static create({
    ports = [],
    ...arg
  } = {}) {
    const port = ports.find(port2 => !this.#g.has(port2)) ?? null;
    return !port && ports.length > 0 && fn_z("RendererWorker.create - no unused `rendererPorts` available, falling back to `rendererSrc`."), new Class_Be({
      ...arg,
      port
    });
  }
  sendWithPromise(arg, arg2) {
    const value = this.#i;
    if (!value) return Promise.reject(new Error("Renderer worker was destroyed."));
    const {
      promise,
      resolve,
      reject
    } = Promise.withResolvers();
    return this.#o.add(reject), value.sendWithPromise(arg, arg2).then(resolve, reject), promise.finally(() => {
      this.#o.delete(reject);
    });
  }
  #_(arg, arg2) {
    if (this.#a) {
      this.#a.push(() => this.#_(arg, arg2));
      return;
    }
    this.#i?.send(arg, arg2);
  }
  #E(arg, arg2, id, pageProxyId, arg3 = !1) {
    try {
      if (this.#a) {
        const value = arg3 ? structuredClone(arg2) : arg2;
        this.#a.push(() => this.#E(arg, value, id, pageProxyId));
        return;
      }
      this.#i?.send(arg, arg2);
    } catch (error) {
      fn_z(`RendererWorker - failed to send "${arg}": ${error}`), this.#_("objFailed", {
        id,
        pageProxyId,
        reason: error.message
      });
    }
  }
  sendCommonObj(arg, arg2, arg3) {
    this.#E("commonobj", [arg, arg2, arg3], arg, null, arg2 === "Font");
  }
  sendObj(arg, arg2, arg3, arg4) {
    this.#E("obj", [arg, arg2, arg3, arg4], arg, arg2);
  }
  cleanup(keepLoadedFonts) {
    this.#_("Cleanup", {
      keepLoadedFonts
    });
  }
  cleanupPage(pageProxyId) {
    this.#_("cleanupPage", {
      pageProxyId
    });
  }
  createRenderTask({
    pageProxyId,
    operatorList,
    params,
    pageColors,
    canvasFactory,
    annotationCanvasMap,
    onFrame,
    onError
  }) {
    const {
      canvas,
      canvasContext,
      background
    } = params;
    if (!this.#i && !this.#a || canvasContext || background && typeof background != "string" || pageColors || params.recordForDebugger) return null;
    const orInsertComputed = this.#n.getOrInsertComputed(operatorList, () => ({
      id: this.#r++,
      sentLength: 0
    }));
    return new Class_Ah2({
      rendererWorker: this,
      renderTasks: this.#h,
      canvas,
      canvasFactory,
      annotationCanvasMap,
      operatorListState: orInsertComputed,
      initParams: {
        pageProxyId,
        operatorListId: orInsertComputed.id,
        renderTaskId: this.#u++,
        hasAnnotationCanvasMap: !!annotationCanvasMap,
        recordOperations: params.recordOperations,
        recordImages: params.recordImages,
        partialFrames: params.partialFrames,
        transform: params.transform,
        viewport: params.viewport,
        background,
        pixelRatio: OutputScale.pixelRatio
      },
      onFrame,
      onError
    });
  }
}

const const_Sh = 1e5;

const const_Eh = 30;

export class TextLayer {
  #t = Promise.withResolvers();
  #e = null;
  #s = !1;
  #i = !!globalThis.FontInspector?.enabled;
  #r = null;
  #n = null;
  #a = null;
  #o = 0;
  #l = 0;
  #c = OutputScale.pixelRatio;
  #u = null;
  #h = null;
  #f = 0;
  #p = 0;
  #m = Object.create(null);
  #d = [];
  #g = null;
  #v = [];
  #y = null;
  static #b = new Map();
  static #w = new Map();
  static #A = new WeakMap();
  static #S = null;
  static #_ = new Set();
  constructor({
    textContentSource,
    images,
    container,
    viewport
  }) {
    if (textContentSource instanceof ReadableStream) this.#g = textContentSource;else if (typeof textContentSource == "object") this.#g = new ReadableStream({
      start(arg) {
        arg.enqueue(textContentSource), arg.close();
      }
    });else throw new Error('No "textContentSource" parameter specified.');
    this.#e = this.#h = container, this.#r = images, this.#p = viewport.scale * this.#c, this.#f = viewport.rotation, this.#a = {
      div: null,
      properties: null,
      ctx: null
    };
    const {
      pageWidth,
      pageHeight,
      pageX,
      pageY
    } = viewport.rawDims;
    this.#y = [1, 0, 0, -1, -pageX, pageY + pageHeight], this.#l = pageWidth, this.#o = pageHeight, TextLayer.#M(), container.style.setProperty("--min-font-size", TextLayer.#S), setLayerDimensions(container, viewport), this.#t.promise.finally(() => {
      TextLayer.#_.delete(this), this.#a = null, this.#m = null;
    }).catch(() => {});
  }
  static get fontFamilyMap() {
    const {
      isWindows,
      isFirefox
    } = FeatureTest.platform;
    return shadow(this, "fontFamilyMap", new Map([["sans-serif", `${isWindows && isFirefox ? "Calibri, " : ""}sans-serif`], ["monospace", `${isWindows && isFirefox ? "Lucida Console, " : ""}monospace`]]));
  }
  render() {
    this.#r && this.#e.append(this.#r.render());
    const fn = () => {
      this.#u.read().then(({
        value,
        done
      }) => {
        if (done) {
          this.#t.resolve();
          return;
        }
        this.#n ??= value.lang, Object.assign(this.#m, value.styles), this.#E(value.items), fn();
      }, this.#t.reject);
    };
    return this.#u = this.#g.getReader(), TextLayer.#_.add(this), fn(), this.#t.promise;
  }
  update({
    viewport
  }) {
    const value = viewport.scale * OutputScale.pixelRatio,
      rotation = viewport.rotation;
    rotation !== this.#f && (this.#f = rotation, setLayerDimensions(this.#h, {
      rotation
    })), value !== this.#p && (this.#p = value, this.#c = OutputScale.pixelRatio);
  }
  cancel() {
    const value = new AbortException("TextLayer task cancelled.");
    this.#u?.cancel(value).catch(() => {}), this.#u = null, this.#t.reject(value);
  }
  get textDivs() {
    return this.#v;
  }
  get textContentItemsStr() {
    return this.#d;
  }
  #E(arg) {
    if (this.#s) return;
    this.#a.ctx ??= TextLayer.#C(this.#n);
    const value = this.#v,
      value2 = this.#d;
    for (const item of arg) {
      if (value.length > const_Sh) {
        fn_z("Ignoring additional textDivs for performance reasons."), this.#s = !0;
        return;
      }
      if (item.str === void 0) {
        if (item.type === "beginMarkedContentProps" || item.type === "beginMarkedContent") {
          const value3 = this.#e;
          this.#e = document.createElement("span"), this.#e.classList.add("markedContent"), item.id && this.#e.setAttribute("id", item.id), item.tag === "Artifact" && (this.#e.ariaHidden = !0), value3.append(this.#e);
        } else item.type === "endMarkedContent" && (this.#e = this.#e.parentNode);
        continue;
      }
      value2.push(item.str), this.#O(item);
    }
  }
  #O(arg) {
    const element = document.createElement("span"),
      properties = {
        angle: 0,
        canvasWidth: 0,
        hasText: arg.str !== "",
        hasEOL: arg.hasEOL,
        fontSize: 0
      };
    this.#v.push(element);
    const value = Util.transform(this.#y, arg.transform);
    let value2 = Math.atan2(value[1], value[0]);
    const value3 = this.#m[arg.fontName];
    value3.vertical && (value2 += Math.PI / 2);
    let fontFamily = this.#i && value3.fontSubstitution || value3.fontFamily;
    fontFamily = TextLayer.fontFamilyMap.get(fontFamily) || fontFamily;
    const value4 = Math.hypot(value[2], value[3]),
      value5 = value4 * TextLayer.#D(fontFamily, value3, this.#n);
    let value6, value7;
    value2 === 0 ? (value6 = value[4], value7 = value[5] - value5) : (value6 = value[4] + value5 * Math.sin(value2), value7 = value[5] - value5 * Math.cos(value2));
    const style = element.style;
    style.left = `${(100 * value6 / this.#l).toFixed(2)}%`, style.top = `${(100 * value7 / this.#o).toFixed(2)}%`;
    const fontSize = Math.round(value4 * 100) / 100;
    style.setProperty("--font-height", `${fontSize}px`), style.fontFamily = fontFamily, properties.fontSize = fontSize, element.setAttribute("role", "presentation"), element.textContent = arg.str, element.dir = arg.dir, this.#i && (element.dataset.fontName = value3.fontSubstitutionLoadedName || arg.fontName), value2 !== 0 && (properties.angle = value2 * (180 / Math.PI));
    let value8 = !1;
    if (arg.str.length > 1) value8 = !0;else if (arg.str !== " " && arg.transform[0] !== arg.transform[3]) {
      const value9 = Math.abs(arg.transform[0]),
        value10 = Math.abs(arg.transform[3]);
      value9 !== value10 && Math.max(value9, value10) / Math.min(value9, value10) > 1.5 && (value8 = !0);
    }
    if (value8 && (properties.canvasWidth = value3.vertical ? arg.height : arg.width), this.#a.div = element, this.#a.properties = properties, this.#P(this.#a), properties.hasText && this.#e.append(element), properties.hasEOL) {
      const element2 = document.createElement("br");
      element2.setAttribute("role", "presentation"), this.#e.append(element2);
    }
  }
  #P(arg) {
    const {
        div,
        properties,
        ctx
      } = arg,
      {
        style
      } = div,
      {
        canvasWidth,
        fontSize
      } = properties;
    if (canvasWidth !== 0 && fontSize !== 0 && properties.hasText) {
      const {
          fontFamily
        } = style,
        value = this.#c,
        value2 = TextLayer.#R(fontSize * this.#p / value) * value;
      TextLayer.#I(ctx, value2, fontFamily);
      const {
        width
      } = ctx.measureText(div.textContent);
      width > 0 && style.setProperty("--scale-x", canvasWidth * value2 / (width * fontSize));
    }
    properties.angle !== 0 && style.setProperty("--rotate", `${properties.angle}deg`);
  }
  static cleanup() {
    if (!(this.#_.size > 0)) {
      this.#b.clear();
      for (const {
        canvas
      } of this.#w.values()) canvas.remove();
      this.#w.clear();
    }
  }
  static #C(lang = null) {
    let context = this.#w.get(lang ||= "");
    if (!context) {
      const element = document.createElement("canvas");
      element.style.cssText = "position:absolute;top:0;left:0;width:0;height:0;display:none;letter-spacing:normal;word-spacing:normal", element.lang = lang, document.body.append(element), context = element.getContext("2d", {
        alpha: !1,
        willReadFrequently: !0
      }), this.#w.set(lang, context), this.#A.set(context, {
        size: 0,
        family: ""
      });
    }
    return context;
  }
  static #R(arg) {
    arg = Math.fround(arg);
    const value = Math.fround(arg * ((1 << 17) + 1));
    return Math.fround(value - Math.fround(value - arg));
  }
  static #I(arg, size, family) {
    const value = this.#A.get(arg);
    size === value.size && family === value.family || (arg.font = `${size}px ${family}`, value.size = size, value.family = family);
  }
  static #M() {
    if (this.#S !== null) return;
    const element = document.createElement("div");
    element.style.opacity = 0, element.style.lineHeight = 1, element.style.fontSize = "1px", element.style.position = "absolute", element.textContent = "X", document.body.append(element), this.#S = element.getBoundingClientRect().height, element.remove();
  }
  static #D(arg, arg2, arg3) {
    const value = this.#b.get(arg);
    if (value) return value;
    const value2 = this.#C(arg3);
    this.#I(value2, const_Eh, arg);
    const value3 = value2.measureText(""),
      fontBoundingBoxAscent = value3.fontBoundingBoxAscent,
      value4 = Math.abs(value3.fontBoundingBoxDescent);
    let ascent = .8;
    return fontBoundingBoxAscent ? ascent = fontBoundingBoxAscent / (fontBoundingBoxAscent + value4) : (FeatureTest.platform.isFirefox && fn_z("Enable the `dom.textMetrics.fontBoundingBox.enabled` preference in `about:config` to improve TextLayer rendering."), arg2.ascent ? ascent = arg2.ascent : arg2.descent && (ascent = 1 + arg2.descent)), this.#b.set(arg, ascent), ascent;
  }
}

const const_Th = 100;

export function getDocument(arg = {}) {
  const value = new Class_Dr(),
    {
      docId
    } = value,
    url = arg.url ? fn_dc(arg.url) : null,
    data = arg.data ? fn_uc(arg.data) : null,
    httpHeaders = arg.httpHeaders || null,
    withCredentials = arg.withCredentials === !0,
    password = arg.password ?? null,
    pdfDataRangeTransport = arg.range instanceof PDFDataRangeTransport ? arg.range : null,
    rangeChunkSize = Number.isInteger(arg.rangeChunkSize) && arg.rangeChunkSize > 0 ? arg.rangeChunkSize : 2 ** 16;
  let _worker = arg.worker instanceof PDFWorker ? arg.worker : null;
  const verbosity = arg.verbosity,
    docBaseUrl = typeof arg.docBaseUrl == "string" && !isDataScheme(arg.docBaseUrl) ? arg.docBaseUrl : null,
    cMapUrl = fn_Bs2(arg.cMapUrl),
    cMapPacked = arg.cMapPacked !== !1,
    iccUrl = fn_Bs2(arg.iccUrl),
    standardFontDataUrl = fn_Bs2(arg.standardFontDataUrl),
    wasmUrl = fn_Bs2(arg.wasmUrl),
    ignoreErrors = arg.stopAtErrors !== !0,
    maxImageSize = Number.isInteger(arg.maxImageSize) && arg.maxImageSize > -1 ? arg.maxImageSize : -1,
    isOffscreenCanvasSupported = typeof arg.isOffscreenCanvasSupported == "boolean" ? arg.isOffscreenCanvasSupported : !const_Yt,
    isImageDecoderSupported = typeof arg.isImageDecoderSupported == "boolean" ? arg.isImageDecoderSupported : !const_Yt,
    canvasMaxAreaInBytes = Number.isInteger(arg.canvasMaxAreaInBytes) ? arg.canvasMaxAreaInBytes : -1,
    disableFontFace = typeof arg.disableFontFace == "boolean" ? arg.disableFontFace : const_Yt,
    fontExtraProperties = arg.fontExtraProperties === !0,
    enableXfa = arg.enableXfa === !0,
    ownerDocument = arg.ownerDocument || globalThis.document,
    disableRange = arg.disableRange === !0,
    disableStream = arg.disableStream === !0,
    disableAutoFetch = arg.disableAutoFetch === !0,
    pdfBug = arg.pdfBug === !0,
    CanvasFactory = arg.CanvasFactory || (const_Yt ? Class_Sc : Class_Gc),
    FilterFactory = arg.FilterFactory || (const_Yt ? Class_Ac2 : Class_Wc),
    BinaryDataFactory = arg.BinaryDataFactory || (const_Yt ? Class_Ec : Class_un),
    enableHWA = arg.enableHWA === !0,
    enableWebGPU = arg.enableWebGPU === !0;
  enableWebGPU && fn_ya();
  const useWasm = arg.useWasm !== !1,
    pagesMapper = arg.pagesMapper || new Class__h(),
    styleElement = null,
    useSystemFonts = typeof arg.useSystemFonts == "boolean" ? arg.useSystemFonts : !const_Yt && !disableFontFace,
    useWorkerFetch = typeof arg.useWorkerFetch == "boolean" ? arg.useWorkerFetch : !!(BinaryDataFactory === Class_un && cMapUrl && cMapPacked && standardFontDataUrl && wasmUrl && fn_bs(cMapUrl, document.baseURI) && fn_bs(standardFontDataUrl, document.baseURI) && fn_bs(wasmUrl, document.baseURI)),
    value2 = arg.disableWorkerRendering === !0 || !isOffscreenCanvasSupported || ownerDocument !== globalThis.document || !1 || !Class_Be.isAvailable;
  fn_Gl(verbosity);
  const value3 = {
    canvasFactory: new CanvasFactory({
      ownerDocument,
      enableHWA
    }),
    filterFactory: new FilterFactory({
      docId,
      ownerDocument
    }),
    binaryDataFactory: useWorkerFetch ? null : new BinaryDataFactory({
      cMapUrl,
      standardFontDataUrl,
      wasmUrl
    })
  };
  if (_worker || (_worker = PDFWorker.create({
    verbosity,
    port: GlobalWorkerOptions.workerPort
  }), value._worker = _worker), !value2) {
    const _rendererWorker = Class_Be.create({
      verbosity,
      enableHWA,
      enableWebGPU,
      ports: GlobalWorkerOptions.rendererPorts
    });
    _rendererWorker.promise.catch(error => {
      _rendererWorker.destroyed || (fn_z(`Renderer worker disabled: ${error.message}`), _rendererWorker.destroy());
    }), value._rendererWorker = _rendererWorker;
  }
  const value4 = {
      docId,
      apiVersion: "6.5.438",
      data,
      password,
      disableAutoFetch,
      rangeChunkSize,
      docBaseUrl,
      enableXfa,
      evaluatorOptions: {
        maxImageSize,
        disableFontFace,
        ignoreErrors,
        isOffscreenCanvasSupported,
        isImageDecoderSupported,
        canvasMaxAreaInBytes,
        fontExtraProperties,
        useSystemFonts,
        useWasm,
        useWorkerFetch,
        cMapUrl,
        cMapPacked,
        iccUrl,
        standardFontDataUrl,
        wasmUrl
      }
    },
    value5 = {
      ownerDocument,
      pdfBug,
      styleElement,
      rendererWorker: value._rendererWorker,
      enableWebGPU,
      loadingParams: {
        disableAutoFetch,
        enableXfa
      }
    };
  return _worker.promise.then(function () {
    if (_worker.destroyed) throw new Error("Worker was destroyed");
    const value6 = _worker.messageHandler.sendWithPromise("GetDocRequest", value4, data ? [data.buffer] : null);
    let value7;
    if (!data) if (pdfDataRangeTransport) value7 = new Class_Zc({
      pdfDataRangeTransport,
      disableRange,
      disableStream
    });else if (url) {
      const value8 = fn_ch(url);
      value7 = new value8({
        url,
        httpHeaders,
        withCredentials,
        rangeChunkSize,
        disableRange,
        disableStream
      });
    } else throw new Error("getDocument - expected either `data`, `range`, or `url` parameter.");
    return value6.then(result => {
      if (_worker.destroyed) throw new Error("Worker was destroyed");
      const value8 = new Class_xe(docId, result, _worker.port),
        _transport = new Class_Ph2(value8, value, value7, value5, value3, pagesMapper);
      if (value._transport = _transport, value.destroyed) throw new Error("Loading aborted");
      value8.send("Ready", null);
    });
  }).catch(value._capability.reject).finally(value._setupCapability.resolve), value;
}

class Class_Dr {
  static #t = 0;
  _capability = Promise.withResolvers();
  _setupCapability = Promise.withResolvers();
  _transport = null;
  _worker = null;
  _rendererWorker = null;
  docId = `d${Class_Dr.#t++}`;
  destroyed = !1;
  onPassword = null;
  onProgress = null;
  get promise() {
    return this._capability.promise;
  }
  async destroy() {
    this.destroyed = !0, this._capability.promise.catch(() => {});
    try {
      this._worker?.port && (this._worker._pendingDestroy = !0), await this._setupCapability.promise, await this._transport?.destroy();
    } catch (error) {
      throw this._worker?.port && delete this._worker._pendingDestroy, error;
    } finally {
      this._rendererWorker?.destroy(), this._rendererWorker = null;
    }
    this._transport = null, this._worker?.destroy(), this._worker = null;
  }
  async getData() {
    return this._transport.getData();
  }
}

export class PDFDataRangeTransport {
  #t = Promise.withResolvers();
  #e = null;
  constructor(length, initialData, progressiveDone = !1, contentDispositionFilename = null) {
    this.length = length, this.initialData = initialData, this.progressiveDone = progressiveDone, this.contentDispositionFilename = contentDispositionFilename;
  }
  onDataRange(begin, chunk) {
    this.#e({
      type: "range",
      begin,
      chunk
    });
  }
  onDataProgressiveRead(chunk) {
    this.#t.promise.then(() => {
      this.#e({
        type: "progressiveRead",
        chunk
      });
    });
  }
  onDataProgressiveDone() {
    this.#t.promise.then(() => {
      this.#e({
        type: "progressiveDone"
      });
    });
  }
  transportReady(arg) {
    this.#e = arg, this.#t.resolve();
  }
  requestDataRange(arg, arg2) {
    fn_nt("Abstract method PDFDataRangeTransport.requestDataRange");
  }
  abort() {}
}

class Class_Ch {
  constructor(_pdfInfo, _transport) {
    this._pdfInfo = _pdfInfo, this._transport = _transport;
  }
  get pagesMapper() {
    return this._transport.pagesMapper;
  }
  get annotationStorage() {
    return this._transport.annotationStorage;
  }
  get canvasFactory() {
    return this._transport.canvasFactory;
  }
  get filterFactory() {
    return this._transport.filterFactory;
  }
  get numPages() {
    return this._pdfInfo.numPages;
  }
  get fingerprints() {
    return this._pdfInfo.fingerprints;
  }
  get isPureXfa() {
    return shadow(this, "isPureXfa", !!this._transport._htmlForXfa);
  }
  get allXfaHtml() {
    return this._transport._htmlForXfa;
  }
  getPage(arg) {
    return this._transport.getPage(arg);
  }
  getPageIndex(arg) {
    return this._transport.getPageIndex(arg);
  }
  getDestinations() {
    return this._transport.getDestinations();
  }
  getDestination(arg) {
    return this._transport.getDestination(arg);
  }
  getPageLabels() {
    return this._transport.getPageLabels();
  }
  getPageLayout() {
    return this._transport.getPageLayout();
  }
  getPageMode() {
    return this._transport.getPageMode();
  }
  getViewerPreferences() {
    return this._transport.getViewerPreferences();
  }
  getOpenAction() {
    return this._transport.getOpenAction();
  }
  getAttachments() {
    return this._transport.getAttachments();
  }
  getAttachmentContent(arg) {
    return this._transport.getAttachmentContent(arg);
  }
  getAnnotationsByType(arg, arg2) {
    return this._transport.getAnnotationsByType(arg, arg2);
  }
  getJSActions() {
    return this._transport.getDocJSActions();
  }
  getOutline() {
    return this._transport.getOutline();
  }
  getOptionalContentConfig({
    intent = "display"
  } = {}) {
    const {
      renderingIntent
    } = this._transport.getRenderingIntent(intent);
    return this._transport.getOptionalContentConfig(renderingIntent);
  }
  getPermissions() {
    return this._transport.getPermissions();
  }
  getMetadata() {
    return this._transport.getMetadata();
  }
  getMarkInfo() {
    return this._transport.getMarkInfo();
  }
  getData() {
    return this._transport.getData();
  }
  saveDocument(arg) {
    return this._transport.saveDocument(arg);
  }
  extractPages(arg, arg2 = null) {
    return this._transport.extractPages(arg, arg2);
  }
  getDownloadInfo() {
    return this._transport.downloadInfoCapability.promise;
  }
  cleanup(arg = !1) {
    return this._transport.startCleanup(arg || this.isPureXfa);
  }
  cachedPageNumber(arg) {
    return this._transport.cachedPageNumber(arg);
  }
  get loadingParams() {
    return this._transport.loadingParams;
  }
  get loadingTask() {
    return this._transport.loadingTask;
  }
  getFieldObjects() {
    return this._transport.getFieldObjects();
  }
  getSignatures() {
    return this._transport.getSignatures();
  }
  getSignatureData(arg) {
    return this._transport.getSignatureData(arg);
  }
  hasJSActions() {
    return this._transport.hasJSActions();
  }
  getCalculationOrderIds() {
    return this._transport.getCalculationOrderIds();
  }
}

class Class_ei {
  #t = !1;
  #e = null;
  static #s = 0;
  constructor(_pageIndex, _pageInfo, _transport, arg, _pdfBug = !1) {
    this._pageIndex = _pageIndex, this._id = Class_ei.#s++, this._pageInfo = _pageInfo, this._transport = _transport, this._stats = _pdfBug ? new Class_hn() : null, this._pdfBug = _pdfBug, this.commonObjs = _transport.commonObjs, this.objs = new Class_Fr(), this._intentStates = new Map(), this.destroyed = !1, this.recordedBBoxes = null, this.#e = arg, this.imageCoordinates = null;
  }
  clone(arg) {
    const value = new Class_ei(arg, this._pageInfo, this._transport, this.#e, this._pdfBug);
    return value.clonedFromIndex = this.clonedFromIndex ?? this._pageIndex, this._transport.updatePage(value), value;
  }
  get pageNumber() {
    return this._pageIndex + 1;
  }
  set pageNumber(arg) {
    this._pageIndex = arg - 1, this._transport.updatePage(this);
  }
  get rotate() {
    return this._pageInfo.rotate;
  }
  get ref() {
    return this._pageInfo.ref;
  }
  get userUnit() {
    return this._pageInfo.userUnit;
  }
  get view() {
    return this._pageInfo.view;
  }
  getViewport({
    scale,
    rotation = this.rotate,
    offsetX = 0,
    offsetY = 0,
    dontFlip = !1
  } = {}) {
    return new Class_Fs({
      viewBox: this.view,
      userUnit: this.userUnit,
      scale,
      rotation,
      offsetX,
      offsetY,
      dontFlip
    });
  }
  getAnnotations({
    intent = "display"
  } = {}) {
    const {
      renderingIntent
    } = this._transport.getRenderingIntent(intent);
    return this._transport.getAnnotations(this._pageIndex, renderingIntent);
  }
  getJSActions() {
    return this._transport.getPageJSActions(this._pageIndex);
  }
  get filterFactory() {
    return this._transport.filterFactory;
  }
  get isPureXfa() {
    return shadow(this, "isPureXfa", !!this._transport._htmlForXfa);
  }
  async getXfa() {
    return this._transport._htmlForXfa?.children[this._pageIndex] || null;
  }
  render({
    canvasContext,
    canvas = canvasContext.canvas,
    viewport,
    intent = "display",
    annotationMode = AnnotationMode.ENABLE,
    transform = null,
    background = null,
    optionalContentConfigPromise = null,
    annotationCanvasMap = null,
    pageColors = null,
    printAnnotationStorage = null,
    isEditing = !1,
    recordImages = !1,
    recordOperations = !1,
    partialFrames = !1,
    operationsFilter = null
  }) {
    this._stats?.time("Overall");
    const renderingIntent = this._transport.getRenderingIntent(intent, annotationMode, printAnnotationStorage, isEditing),
      {
        renderingIntent: renderingIntent2,
        cacheKey
      } = renderingIntent;
    this.#t = !1, optionalContentConfigPromise ||= this._transport.getOptionalContentConfig(renderingIntent2);
    const orInsertComputed = this._intentStates.getOrInsertComputed(cacheKey, makeObj);
    orInsertComputed.streamReaderCancelTimeout && (clearTimeout(orInsertComputed.streamReaderCancelTimeout), orInsertComputed.streamReaderCancelTimeout = null);
    const value = !!(renderingIntent2 & const_Vt.PRINT);
    orInsertComputed.displayReadyCapability || (orInsertComputed.displayReadyCapability = Promise.withResolvers(), orInsertComputed.operatorList = {
      fnArray: [],
      argsArray: [],
      lastChunk: !1,
      separateAnnots: null
    }, this._stats?.time("Page Request"), this._pumpOperatorList(renderingIntent));
    const recordForDebugger = !!(this._pdfBug && globalThis.StepperManager?.enabled),
      recordOperations2 = !!canvas && !this.recordedBBoxes && (recordOperations || recordForDebugger),
      recordImages2 = !!canvas && !this.imageCoordinates && recordImages,
      callback = arg => {
        if (orInsertComputed.renderTasks.delete(value2), recordOperations2) {
          const {
            recordedBBoxes
          } = value2;
          recordedBBoxes && (value2.stepper?.setOperatorBBoxes(recordedBBoxes, value2.debugMetadata), recordOperations && (this.recordedBBoxes = recordedBBoxes));
        }
        recordImages2 && !arg && (this.imageCoordinates = value2.imageCoordinates), value && (this.#t = !0), this.#i(), arg ? (value2.capability.reject(arg), this._abortOperatorList({
          intentState: orInsertComputed,
          reason: arg instanceof Error ? arg : new Error(arg)
        })) : value2.capability.resolve(), this._stats && (this._stats.timeEnd("Rendering"), this._stats.timeEnd("Overall"), globalThis.Stats?.enabled && globalThis.Stats.add(this.pageNumber, this._stats));
      },
      value2 = new Class_rs({
        callback,
        params: {
          canvas,
          canvasContext,
          viewport,
          transform,
          background,
          recordOperations: recordOperations2,
          recordImages: recordImages2,
          partialFrames,
          recordForDebugger
        },
        objs: this.objs,
        commonObjs: this.commonObjs,
        annotationCanvasMap,
        operatorList: orInsertComputed.operatorList,
        pageIndex: this._pageIndex,
        pageProxyId: this._id,
        canvasFactory: this._transport.canvasFactory,
        filterFactory: this._transport.filterFactory,
        useRequestAnimationFrame: !value,
        pdfBug: this._pdfBug,
        pageColors,
        operationsFilter,
        rendererWorker: this._transport.rendererWorker,
        waitForGPU: () => this._transport.waitForGPU()
      });
    (orInsertComputed.renderTasks ||= new Set()).add(value2);
    const task = value2.task;
    return Promise.all([orInsertComputed.displayReadyCapability.promise, optionalContentConfigPromise]).then(async ([transparency, optionalContentConfig]) => {
      if (this.destroyed) {
        callback();
        return;
      }
      if (this._stats?.time("Rendering"), !(optionalContentConfig.renderingIntent & renderingIntent2)) throw new Error("Must use the same `intent`-argument when calling the `PDFPageProxy.render` and `PDFDocumentProxy.getOptionalContentConfig` methods.");
      await value2.initializeGraphics({
        transparency,
        optionalContentConfig
      }), value2.operatorListChanged();
    }).catch(callback), task;
  }
  getOperatorList({
    intent = "display",
    annotationMode = AnnotationMode.ENABLE,
    printAnnotationStorage = null,
    isEditing = !1
  } = {}) {
    function operatorListChanged() {
      orInsertComputed.operatorList.lastChunk && (orInsertComputed.opListReadCapability.resolve(orInsertComputed.operatorList), orInsertComputed.renderTasks.delete(value));
    }
    const renderingIntent = this._transport.getRenderingIntent(intent, annotationMode, printAnnotationStorage, isEditing, !0),
      orInsertComputed = this._intentStates.getOrInsertComputed(renderingIntent.cacheKey, makeObj);
    let value;
    return orInsertComputed.opListReadCapability || (value = Object.create(null), value.operatorListChanged = operatorListChanged, orInsertComputed.opListReadCapability = Promise.withResolvers(), (orInsertComputed.renderTasks ||= new Set()).add(value), orInsertComputed.operatorList = {
      fnArray: [],
      argsArray: [],
      lastChunk: !1,
      separateAnnots: null
    }, this._stats?.time("Page Request"), this._pumpOperatorList(renderingIntent)), orInsertComputed.opListReadCapability.promise;
  }
  streamTextContent({
    includeMarkedContent = !1,
    disableNormalization = !1
  } = {}) {
    return this._transport.messageHandler.sendWithStream("GetTextContent", {
      pageId: this.#e.getPageId(this._pageIndex + 1) - 1,
      pageIndex: this._pageIndex,
      includeMarkedContent: includeMarkedContent === !0,
      disableNormalization: disableNormalization === !0
    }, {
      highWaterMark: 100,
      size: arg => arg.items.length
    });
  }
  async getTextContent(arg = {}) {
    if (this._transport._htmlForXfa) return this.getXfa().then(result => Class_Ss.textContent(result));
    const reader = this.streamTextContent(arg).getReader(),
      value = {
        items: [],
        styles: Object.create(null),
        lang: null
      };
    for (;;) {
      const {
        value: value2,
        done
      } = await reader.read();
      if (done) break;
      value.lang ??= value2.lang, Object.assign(value.styles, value2.styles), value.items.push(...value2.items);
    }
    return value;
  }
  getStructTree() {
    return this._transport.getStructTree(this._pageIndex);
  }
  _destroy() {
    this.destroyed = !0;
    const list = [];
    for (const intentState of this._intentStates.values()) if (this._abortOperatorList({
      intentState,
      reason: new Error("Page was destroyed."),
      force: !0
    }), !intentState.opListReadCapability) for (const renderTask of intentState.renderTasks) list.push(renderTask.completed), renderTask.cancel();
    return this.objs.clear(), this._transport.cleanupPage(this._id), this.#t = !1, Promise.all(list);
  }
  cleanup(arg = !1) {
    this.#t = !0;
    const value = this.#i();
    return arg && value && (this._stats &&= new Class_hn()), value;
  }
  #i() {
    if (!this.#t || this.destroyed) return !1;
    for (const {
      renderTasks,
      operatorList
    } of this._intentStates.values()) if (renderTasks.size > 0 || !operatorList.lastChunk) return !1;
    return this._intentStates.clear(), this.objs.clear(), this._transport.cleanupPage(this._id), this.#t = !1, !0;
  }
  _startRenderPage(arg, arg2) {
    const value = this._intentStates.get(arg2);
    value && (this._stats?.timeEnd("Page Request"), value.displayReadyCapability?.resolve(arg));
  }
  _renderPageChunk(arg, arg2) {
    for (let count = 0, length = arg.length; count < length; count++) arg2.operatorList.fnArray.push(arg.fnArray[count]), arg2.operatorList.argsArray.push(arg.argsArray[count]);
    arg2.operatorList.lastChunk = arg.lastChunk, arg2.operatorList.separateAnnots = arg.separateAnnots;
    for (const renderTask of arg2.renderTasks) renderTask.operatorListChanged();
    arg.lastChunk && this.#i();
  }
  _pumpOperatorList({
    renderingIntent,
    cacheKey,
    annotationStorageSerializable,
    modifiedIds
  }) {
    const {
        map: map2,
        transfer
      } = annotationStorageSerializable,
      reader = this._transport.messageHandler.sendWithStream("GetOperatorList", {
        pageId: this.#e.getPageId(this._pageIndex + 1) - 1,
        pageIndex: this._pageIndex,
        pageProxyId: this._id,
        intent: renderingIntent,
        cacheKey,
        annotationStorage: map2,
        modifiedIds
      }, void 0, transfer).getReader(),
      value = this._intentStates.get(cacheKey);
    value.streamReader = reader;
    const fn = () => {
      reader.read().then(({
        value: value2,
        done
      }) => {
        if (done) {
          value.streamReader = null;
          return;
        }
        this._transport.destroyed || (this._renderPageChunk(value2, value), fn());
      }, result => {
        if (value.streamReader = null, !this._transport.destroyed) {
          if (value.operatorList) {
            value.operatorList.lastChunk = !0;
            for (const renderTask of value.renderTasks) renderTask.operatorListChanged();
            this.#i();
          }
          if (value.displayReadyCapability) value.displayReadyCapability.reject(result);else if (value.opListReadCapability) value.opListReadCapability.reject(result);else throw result;
        }
      });
    };
    fn();
  }
  _abortOperatorList({
    intentState,
    reason,
    force = !1
  }) {
    if (intentState.streamReader) {
      if (intentState.streamReaderCancelTimeout && (clearTimeout(intentState.streamReaderCancelTimeout), intentState.streamReaderCancelTimeout = null), !force) {
        if (intentState.renderTasks.size > 0) return;
        if (reason instanceof RenderingCancelledException) {
          let extraDelay = const_Th;
          reason.extraDelay > 0 && reason.extraDelay < 1e3 && (extraDelay += reason.extraDelay), intentState.streamReaderCancelTimeout = setTimeout(() => {
            intentState.streamReaderCancelTimeout = null, this._abortOperatorList({
              intentState,
              reason,
              force: !0
            });
          }, extraDelay);
          return;
        }
      }
      if (intentState.streamReader.cancel(new AbortException(reason.message)).catch(() => {}), intentState.streamReader = null, !this._transport.destroyed) {
        for (const [_intentState, _intentState2] of this._intentStates) if (_intentState2 === intentState) {
          this._intentStates.delete(_intentState);
          break;
        }
        this.cleanup();
      }
    }
  }
  get stats() {
    return this._stats;
  }
}

var const_Te;

var const_ne2;

var const_be;

var const_je;

var const_ii;

var const_He;

var const_Se2;

var const_Wt2;

var const_Ys;

var const_Fa;

var const_Ra2;

var const_Ks2;

var const_ns;

var const_qs;

export const PDFWorker = class value {
  constructor({
    name = null,
    port = null,
    verbosity = fn_oa()
  } = {}) {
    if (fn_le(this, const_Wt2), fn_le(this, const_Te, Promise.withResolvers()), fn_le(this, const_ne2, null), fn_le(this, const_be, null), fn_le(this, const_je, null), this.name = name, this.destroyed = !1, this.verbosity = verbosity, port) {
      if (fn_mt(value, const_Se2).has(port)) throw new Error("Cannot use more than one PDFWorker per port.");
      fn_mt(value, const_Se2).set(port, this), fn_ge(this, const_Wt2, const_Fa).call(this, port);
    } else fn_ge(this, const_Wt2, const_Ra2).call(this);
  }
  get promise() {
    return fn_mt(this, const_Te).promise;
  }
  get port() {
    return fn_mt(this, const_be);
  }
  get messageHandler() {
    return fn_mt(this, const_ne2);
  }
  destroy() {
    this.destroyed = !0, fn_mt(this, const_je)?.terminate(), fn_Ht(this, const_je, null), fn_mt(value, const_Se2).delete(fn_mt(this, const_be)), fn_Ht(this, const_be, null), fn_mt(this, const_ne2)?.destroy(), fn_Ht(this, const_ne2, null);
  }
  static create(arg) {
    const value2 = fn_mt(this, const_Se2).get(arg?.port);
    if (value2) {
      if (value2._pendingDestroy) throw new Error("PDFWorker.create - the worker is being destroyed.\nPlease remember to await `PDFDocumentLoadingTask.destroy()`-calls.");
      return value2;
    }
    return new value(arg);
  }
  static get workerSrc() {
    if (GlobalWorkerOptions.workerSrc) return GlobalWorkerOptions.workerSrc;
    throw new Error('No "GlobalWorkerOptions.workerSrc" specified.');
  }
  static get _setupFakeWorkerGlobal() {
    return shadow(this, "_setupFakeWorkerGlobal", (async () => fn_mt(this, const_ns, const_qs) ? fn_mt(this, const_ns, const_qs) : (await import(this.workerSrc)).WorkerMessageHandler)());
  }
};

const_Te = new WeakMap(), const_ne2 = new WeakMap(), const_be = new WeakMap(), const_je = new WeakMap(), const_ii = new WeakMap(), const_He = new WeakMap(), const_Se2 = new WeakMap(), const_Wt2 = new WeakSet(), const_Ys = function () {
  fn_mt(this, const_Te).resolve(), fn_mt(this, const_ne2).send("configure", {
    verbosity: this.verbosity
  });
}, const_Fa = function (arg) {
  fn_Ht(this, const_be, arg), fn_Ht(this, const_ne2, new Class_xe("main", "worker", arg)), fn_mt(this, const_ne2).on("ready", () => {}), fn_ge(this, const_Wt2, const_Ys).call(this);
}, const_Ra2 = function () {
  if (fn_mt(PDFWorker, const_He) || fn_mt(PDFWorker, const_ns, const_qs)) {
    fn_ge(this, const_Wt2, const_Ks2).call(this);
    return;
  }
  const {
    workerSrc
  } = PDFWorker;
  try {
    const worker = new Worker(fn_va(workerSrc), {
        type: "module"
      }),
      value = new Class_xe("main", "worker", worker),
      fn = () => {
        abortController.abort(), value.destroy(), worker.terminate(), this.destroyed ? fn_mt(this, const_Te).reject(new Error("Worker was destroyed")) : fn_ge(this, const_Wt2, const_Ks2).call(this);
      },
      abortController = new AbortController();
    worker.addEventListener("error", () => {
      fn_mt(this, const_je) || fn();
    }, {
      signal: abortController.signal
    }), value.on("ready", arg => {
      if (abortController.abort(), this.destroyed || !(arg instanceof Uint8Array)) {
        fn();
        return;
      }
      fn_Ht(this, const_ne2, value), fn_Ht(this, const_be, worker), fn_Ht(this, const_je, worker), fn_ge(this, const_Wt2, const_Ys).call(this);
    });
  } catch {
    fn_Si("The worker has been disabled."), fn_ge(this, const_Wt2, const_Ks2).call(this);
  }
}, const_Ks2 = function () {
  fn_mt(PDFWorker, const_He) || (fn_z("Setting up fake worker."), fn_Ht(PDFWorker, const_He, !0)), PDFWorker._setupFakeWorkerGlobal.then(result => {
    if (this.destroyed) {
      fn_mt(this, const_Te).reject(new Error("Worker was destroyed"));
      return;
    }
    const value = new Class_mc();
    fn_Ht(this, const_be, value);
    const value2 = `fake${fn_tn(PDFWorker, const_ii)._++}`,
      value3 = new Class_xe(value2 + "_worker", value2, value);
    result.setup(value3, value), fn_Ht(this, const_ne2, new Class_xe(value2, value2 + "_worker", value)), fn_ge(this, const_Wt2, const_Ys).call(this);
  }).catch(error => {
    fn_mt(this, const_Te).reject(new Error(`Setting up fake worker failed: "${error.message}".`));
  });
}, const_ns = new WeakSet(), const_qs = function () {
  try {
    return globalThis.pdfjsWorker?.WorkerMessageHandler || null;
  } catch {
    return null;
  }
}, fn_le(PDFWorker, const_ns), fn_le(PDFWorker, const_ii, 0), fn_le(PDFWorker, const_He, !1), fn_le(PDFWorker, const_Se2, new WeakMap()), const_Yt && (fn_Ht(PDFWorker, const_He, !0), GlobalWorkerOptions.workerSrc ||= "./pdf.worker.mjs");

class Class_Ph2 {
  downloadInfoCapability = Promise.withResolvers();
  #t = null;
  #e = !1;
  #s = new Map();
  #i = null;
  #r = new Map();
  #n = new Map();
  #a = new Map();
  #o = null;
  #l = null;
  constructor(messageHandler, loadingTask, arg, _params, arg2, pagesMapper) {
    this.messageHandler = messageHandler, this.loadingTask = loadingTask, this.#i = arg, this.commonObjs = new Class_Fr(), this.fontLoader = new Class_Vc({
      ownerDocument: _params.ownerDocument,
      styleElement: _params.styleElement
    }), this.rendererWorker = _params.rendererWorker, this.loadingParams = _params.loadingParams, this._params = _params, this.canvasFactory = arg2.canvasFactory, this.filterFactory = arg2.filterFactory, this.binaryDataFactory = arg2.binaryDataFactory, this.pagesMapper = pagesMapper, this.destroyed = !1, this.destroyCapability = null, this.setupMessageHandler();
  }
  updatePage(arg) {
    this.#r.set(arg._id, arg), this.#n.set(arg._pageIndex, Promise.resolve(arg));
  }
  #c(arg, arg2 = null) {
    return this.#s.getOrInsertComputed(arg, () => this.messageHandler.sendWithPromise(arg, arg2));
  }
  #u({
    loaded,
    total
  }) {
    this.loadingTask.onProgress?.({
      loaded,
      total,
      percent: total ? MathClamp(Math.round(loaded / total * 100), 0, 100) : NaN
    });
  }
  get annotationStorage() {
    return shadow(this, "annotationStorage", new Class_Or());
  }
  getRenderingIntent(arg, arg2 = AnnotationMode.ENABLE, arg3 = null, arg4 = !1, arg5 = !1) {
    let DISPLAY = const_Vt.DISPLAY,
      annotationStorageSerializable = const_Es2;
    switch (arg) {
      case "any":
        DISPLAY = const_Vt.ANY;
        break;
      case "display":
        break;
      case "print":
        DISPLAY = const_Vt.PRINT;
        break;
      default:
        fn_z(`getRenderingIntent - invalid intent: ${arg}`);
    }
    const value = DISPLAY & const_Vt.PRINT && arg3 instanceof Class_ma ? arg3 : this.annotationStorage;
    switch (arg2) {
      case AnnotationMode.DISABLE:
        DISPLAY += const_Vt.ANNOTATIONS_DISABLE;
        break;
      case AnnotationMode.ENABLE:
        break;
      case AnnotationMode.ENABLE_FORMS:
        DISPLAY += const_Vt.ANNOTATIONS_FORMS;
        break;
      case AnnotationMode.ENABLE_STORAGE:
        DISPLAY += const_Vt.ANNOTATIONS_STORAGE, annotationStorageSerializable = value.serializable;
        break;
      default:
        fn_z(`getRenderingIntent - invalid annotationMode: ${arg2}`);
    }
    arg4 && (DISPLAY += const_Vt.IS_EDITING), arg5 && (DISPLAY += const_Vt.OPLIST);
    const {
        ids,
        hash
      } = value.modifiedIds,
      list = [DISPLAY, annotationStorageSerializable.hash, hash];
    return {
      renderingIntent: DISPLAY,
      cacheKey: list.join("_"),
      annotationStorageSerializable,
      modifiedIds: ids
    };
  }
  destroy() {
    if (this.destroyCapability) return this.destroyCapability.promise;
    this.destroyed = !0, this.destroyCapability = Promise.withResolvers(), this.#o?.reject(new Error("Worker was destroyed during onPassword callback"));
    const list = [];
    for (const item of this.#r.values()) list.push(item._destroy());
    this.#r.clear(), this.#n.clear(), this.#a.clear(), Object.hasOwn(this, "annotationStorage") && this.annotationStorage.resetModified();
    const value = this.messageHandler.sendWithPromise("Terminate", null);
    return list.push(value), Promise.all(list).then(() => {
      this.commonObjs.clear(), this.fontLoader.clear(), this.#s.clear(), this.filterFactory.destroy(), TextLayer.cleanup(), this.#i?.cancelAllRequests(new AbortException("Worker was terminated.")), this.messageHandler?.destroy(), this.messageHandler = null, this.rendererWorker = null, this.destroyCapability.resolve();
    }, this.destroyCapability.reject), this.destroyCapability.promise;
  }
  setupMessageHandler() {
    const {
      messageHandler,
      loadingTask
    } = this;
    messageHandler.on("GetReader", (arg, arg2) => {
      fn__t(this.#i, "GetReader - no `BasePDFStream` instance available."), this.#t = this.#i.getFullReader(), this.#t.onProgress = arg3 => this.#u(arg3), arg2.onPull = () => {
        this.#t.read().then(function ({
          value: value2,
          done
        }) {
          if (done) {
            arg2.close();
            return;
          }
          fn__t(value2 instanceof ArrayBuffer, "GetReader - expected an ArrayBuffer."), arg2.enqueue(new Uint8Array(value2), 1, [value2]);
        }).catch(error => {
          arg2.error(error);
        });
      }, arg2.onCancel = arg3 => {
        this.#t.cancel(arg3), arg2.ready.catch(error => {
          if (!this.destroyed) throw error;
        });
      };
    }), messageHandler.on("ReaderHeadersReady", async arg => {
      await this.#t.headersReady;
      const {
        isStreamingSupported,
        isRangeSupported,
        contentLength
      } = this.#t;
      return isStreamingSupported && isRangeSupported && (this.#t.onProgress = null), {
        isStreamingSupported,
        isRangeSupported,
        contentLength
      };
    }), messageHandler.on("GetRangeReader", (arg, arg2) => {
      fn__t(this.#i, "GetRangeReader - no `BasePDFStream` instance available.");
      const rangeReader = this.#i.getRangeReader(arg.begin, arg.end);
      if (!rangeReader) {
        arg2.close();
        return;
      }
      arg2.onPull = () => {
        rangeReader.read().then(function ({
          value: value2,
          done
        }) {
          if (done) {
            arg2.close();
            return;
          }
          fn__t(value2 instanceof ArrayBuffer, "GetRangeReader - expected an ArrayBuffer."), arg2.enqueue(new Uint8Array(value2), 1, [value2]);
        }).catch(error => {
          arg2.error(error);
        });
      }, arg2.onCancel = arg3 => {
        rangeReader.cancel(arg3), arg2.ready.catch(error => {
          if (!this.destroyed) throw error;
        });
      };
    }), messageHandler.on("GetDoc", ({
      pdfInfo
    }) => {
      this.pagesMapper.pagesNumber = pdfInfo.numPages, this._numPages = pdfInfo.numPages, this._htmlForXfa = pdfInfo.htmlForXfa, delete pdfInfo.htmlForXfa, loadingTask._capability.resolve(new Class_Ch(pdfInfo, this));
    }), messageHandler.on("DocException", arg => {
      loadingTask._capability.reject(fn_St(arg));
    }), messageHandler.on("PasswordRequest", arg => {
      this.#o = Promise.withResolvers();
      try {
        if (!loadingTask.onPassword) throw fn_St(arg);
        const fn = password => {
          password instanceof Error ? this.#o.reject(password) : this.#o.resolve({
            password
          });
        };
        loadingTask.onPassword(fn, arg.code);
      } catch (error) {
        this.#o.reject(error);
      }
      return this.#o.promise;
    }), messageHandler.on("DataLoaded", arg => {
      this.#u({
        loaded: arg.length,
        total: arg.length
      }), this.downloadInfoCapability.resolve(arg);
    }), messageHandler.on("StartRenderPage", arg => {
      this.destroyed || this.#r.get(arg.pageProxyId)._startRenderPage(arg.transparency, arg.cacheKey);
    });
    const value = new Class_bh({
      messageHandler,
      commonObjs: this.commonObjs,
      fontLoader: this.fontLoader,
      pageCache: this.#r,
      pdfBug: this._params.pdfBug
    });
    this.rendererWorker?.promise.then(() => {
      this.rendererWorker?.messageHandler?.on("FontFallback", arg => this.destroyed ? null : messageHandler.sendWithPromise("FontFallback", arg));
    }, () => {}), messageHandler.on("commonobj", ([arg, arg2, arg3]) => {
      if (this.destroyed) return null;
      const {
        rendererWorker
      } = this;
      if (arg2 === "CopyLocalImage") {
        if (this.commonObjs.has(arg)) return null;
        const value2 = value.resolveCommonObject(arg, arg2, arg3);
        return value2 && rendererWorker?.sendCommonObj(arg, "Image", this.commonObjs.get(arg)), value2;
      }
      return rendererWorker?.sendCommonObj(arg, arg2, arg3), this.commonObjs.has(arg) || (value.resolveCommonObject(arg, arg2, arg3), arg2 === "Pattern" && this.commonObjs.get(arg)[0] === "Mesh" && (this.#e = !0)), null;
    }), messageHandler.on("obj", ([arg, arg2, arg3, arg4]) => {
      this.destroyed || (arg3 === "Pattern" && arg4[0] === "Mesh" && (this.#e = !0), value.resolveObject(arg, arg2, arg3, arg4) && this.rendererWorker?.sendObj(arg, arg2, arg3, arg4));
    }), messageHandler.on("DocProgress", arg => {
      this.destroyed || this.#u(arg);
    }), messageHandler.on("FetchBinaryData", async arg => {
      if (this.destroyed) throw new Error("Worker was destroyed.");
      if (!this.binaryDataFactory) throw new Error("`BinaryDataFactory` not initialized, see the `useWorkerFetch` parameter.");
      return this.binaryDataFactory.fetch(arg);
    });
  }
  getData() {
    return this.messageHandler.sendWithPromise("GetData", null);
  }
  saveDocument(arg = null) {
    this.annotationStorage.size <= 0 && fn_z("saveDocument called while `annotationStorage` is empty, please use the getData-method instead.");
    const {
      map: map2,
      transfer
    } = this.annotationStorage.serializable;
    return this.messageHandler.sendWithPromise("SaveDocument", {
      isPureXfa: !!this._htmlForXfa,
      numPages: this._numPages,
      annotationStorage: map2,
      supportsPrintToPDF: this.#l !== null,
      filename: this.#t?.filename ?? null
    }, transfer).finally(() => {
      this.#l = null, this.annotationStorage.resetModified();
    });
  }
  extractPages(pageInfos, arg = null) {
    const value = {
      pageInfos
    };
    let transfer;
    const ImageBitmap = globalThis.ImageBitmap;
    if (typeof ImageBitmap == "function") {
      const value2 = Array.isArray(pageInfos) ? pageInfos : [pageInfos];
      for (const item of value2) item?.image instanceof ImageBitmap && (transfer ||= []).push(item.image);
    }
    if (this.annotationStorage.size > 0) {
      const serializable = this.annotationStorage.serializable;
      let {
        map: map2
      } = serializable;
      serializable.transfer?.length && (transfer ? transfer.push(...serializable.transfer) : transfer = serializable.transfer);
      const mapping = this.pagesMapper.getMapping();
      if (mapping) {
        const map3 = new Map();
        for (const [item, item2] of map2) {
          if (item2?.pageIndex !== void 0 && item2.pageIndex >= 0 && item2.pageIndex < mapping.length) {
            const copyLevel = arg?.[item2.pageIndex] ?? 0,
              pageIndex = mapping[item2.pageIndex] - 1;
            if (pageIndex !== item2.pageIndex || copyLevel !== 0) {
              map3.set(item, {
                ...item2,
                pageIndex,
                copyLevel
              });
              continue;
            }
          }
          map3.set(item, item2);
        }
        map2 = map3;
      }
      value.annotationStorage = map2;
    }
    return this.messageHandler.sendWithPromise("ExtractPages", value, transfer).finally(() => {
      this.annotationStorage.resetModified();
    });
  }
  waitForGPU() {
    return this._params.enableWebGPU && this.#e && !fn_ba() ? fn_ya() : null;
  }
  getPage(arg) {
    if (!Number.isInteger(arg) || arg <= 0 || arg > this.pagesMapper.pagesNumber) return Promise.reject(new Error("Invalid page request."));
    const value = arg - 1,
      pageIndex = this.pagesMapper.getPageId(arg) - 1,
      value2 = this.#n.get(value);
    if (value2) return value2;
    const value3 = this.messageHandler.sendWithPromise("GetPage", {
      pageIndex
    }).then(result => {
      if (this.destroyed) throw new Error("Transport destroyed");
      result.refStr && this.#a.set(result.refStr, pageIndex);
      const value4 = new Class_ei(value, result, this, this.pagesMapper, this._params.pdfBug);
      return this.#r.set(value4._id, value4), value4;
    });
    return this.#n.set(value, value3), value3;
  }
  async getPageIndex(arg) {
    if (!fn_ir(arg)) throw new Error("Invalid pageIndex request.");
    const value = await this.messageHandler.sendWithPromise("GetPageIndex", {
        num: arg.num,
        gen: arg.gen
      }),
      pageNumber = this.pagesMapper.getPageNumber(value + 1);
    if (pageNumber === 0) throw new Error("GetPageIndex: page has been removed.");
    return pageNumber - 1;
  }
  getAnnotations(arg, intent) {
    return this.messageHandler.sendWithPromise("GetAnnotations", {
      pageIndex: this.pagesMapper.getPageId(arg + 1) - 1,
      intent
    });
  }
  getFieldObjects() {
    return this.#c("GetFieldObjects");
  }
  getSignatures() {
    return this.#c("GetSignatures");
  }
  getSignatureData(arg) {
    return this.messageHandler.sendWithPromise("GetSignatureData", arg);
  }
  hasJSActions() {
    return this.#c("HasJSActions");
  }
  getCalculationOrderIds() {
    return this.messageHandler.sendWithPromise("GetCalculationOrderIds", null);
  }
  getDestinations() {
    return this.messageHandler.sendWithPromise("GetDestinations", null);
  }
  getDestination(id) {
    return typeof id != "string" ? Promise.reject(new Error("Invalid destination request.")) : this.messageHandler.sendWithPromise("GetDestination", {
      id
    });
  }
  getPageLabels() {
    return this.messageHandler.sendWithPromise("GetPageLabels", null);
  }
  getPageLayout() {
    return this.messageHandler.sendWithPromise("GetPageLayout", null);
  }
  getPageMode() {
    return this.messageHandler.sendWithPromise("GetPageMode", null);
  }
  getViewerPreferences() {
    return this.messageHandler.sendWithPromise("GetViewerPreferences", null);
  }
  getOpenAction() {
    return this.messageHandler.sendWithPromise("GetOpenAction", null);
  }
  getAttachments() {
    return this.messageHandler.sendWithPromise("GetAttachments", null);
  }
  getAttachmentContent(arg) {
    return this.messageHandler.sendWithPromise("GetAttachmentContent", arg);
  }
  getAnnotationsByType(types, pageIndexesToSkip) {
    return this.messageHandler.sendWithPromise("GetAnnotationsByType", {
      types,
      pageIndexesToSkip
    });
  }
  getDocJSActions() {
    return this.#c("GetDocJSActions");
  }
  getPageJSActions(arg) {
    return this.messageHandler.sendWithPromise("GetPageJSActions", {
      pageIndex: this.pagesMapper.getPageId(arg + 1) - 1
    });
  }
  getStructTree(arg) {
    return this.messageHandler.sendWithPromise("GetStructTree", {
      pageIndex: this.pagesMapper.getPageId(arg + 1) - 1
    });
  }
  getOutline() {
    return this.messageHandler.sendWithPromise("GetOutline", null);
  }
  getOptionalContentConfig(arg) {
    const value = "GetOptionalContentConfig";
    return this.#s.getOrInsertComputed(value, () => this.messageHandler.sendWithPromise(value, null).catch(error => (fn_z(`${value}: "${error}".`), null))).then(result => new Class_Rr(result, arg));
  }
  getPermissions() {
    return this.messageHandler.sendWithPromise("GetPermissions", null);
  }
  getMetadata() {
    const value = "GetMetadata";
    return this.#s.getOrInsertComputed(value, () => this.messageHandler.sendWithPromise(value, null).then(result => ({
      info: result[0],
      metadata: result[1] ? new Class_hh(result[1]) : null,
      contentDispositionFilename: this.#t?.filename ?? null,
      contentLength: this.#t?.contentLength ?? null,
      hasStructTree: result[2]
    })));
  }
  getMarkInfo() {
    return this.messageHandler.sendWithPromise("GetMarkInfo", null);
  }
  async startCleanup(arg = !1) {
    if (!this.destroyed) {
      await this.messageHandler.sendWithPromise("Cleanup", null);
      for (const item of this.#r.values()) if (!item.cleanup()) throw new Error(`startCleanup: Page ${item.pageNumber} is currently rendering.`);
      this.commonObjs.clear(), arg || this.fontLoader.clear(), this.rendererWorker?.cleanup(arg), this.#s.clear(), this.filterFactory.destroy(!0), TextLayer.cleanup();
    }
  }
  cleanupPage(pageProxyId) {
    this.destroyed || this.messageHandler.send("CleanupPage", {
      pageProxyId
    }), this.rendererWorker?.cleanupPage(pageProxyId);
  }
  cachedPageNumber(arg) {
    if (!fn_ir(arg)) return null;
    const value = arg.gen === 0 ? `${arg.num}R` : `${arg.num}R${arg.gen}`,
      value2 = this.#a.get(value);
    if (value2 >= 0) {
      const pageNumber = this.pagesMapper.getPageNumber(value2 + 1);
      if (pageNumber !== 0) return pageNumber;
    }
    return null;
  }
}

class Class_Ih2 {
  _internalRenderTask = null;
  onContinue = null;
  onError = null;
  onFrame = null;
  constructor(_internalRenderTask) {
    this._internalRenderTask = _internalRenderTask;
  }
  get promise() {
    return this._internalRenderTask.capability.promise;
  }
  cancel(arg = 0) {
    this._internalRenderTask.cancel(null, arg);
  }
  get separateAnnots() {
    const {
      separateAnnots
    } = this._internalRenderTask.operatorList;
    if (!separateAnnots) return !1;
    const {
      annotationCanvasMap
    } = this._internalRenderTask;
    return separateAnnots.form || separateAnnots.canvas && annotationCanvasMap?.size > 0;
  }
  get imageCoordinates() {
    return this._internalRenderTask.imageCoordinates || null;
  }
  get isWorkerRendering() {
    return this._internalRenderTask.isWorkerRendering;
  }
}

class Class_rs {
  #t = null;
  #e = null;
  #s = null;
  #i = null;
  #r = null;
  static #n = new WeakSet();
  constructor({
    callback,
    params,
    objs,
    commonObjs,
    annotationCanvasMap,
    operatorList,
    pageIndex,
    pageProxyId,
    canvasFactory,
    filterFactory,
    useRequestAnimationFrame = !1,
    pdfBug = !1,
    pageColors = null,
    operationsFilter = null,
    rendererWorker = null,
    waitForGPU = null
  }) {
    this.callback = callback, this.params = params, this.objs = objs, this.commonObjs = commonObjs, this.annotationCanvasMap = annotationCanvasMap, this.operatorListIdx = null, this.operatorList = operatorList, this._pageIndex = pageIndex, this.canvasFactory = canvasFactory, this.filterFactory = filterFactory, this._pdfBug = pdfBug, this.pageColors = pageColors, this.running = !1, this.graphicsReadyCallback = null, this.graphicsReady = !1, this._useRequestAnimationFrame = useRequestAnimationFrame === !0 && typeof window < "u", this.cancelled = !1, this.capability = Promise.withResolvers(), this.task = new Class_Ih2(this), this._cancelBound = this.cancel.bind(this), this._continueBound = this._continue.bind(this), this._scheduleNextBound = this._scheduleNext.bind(this), this._nextBound = this._next.bind(this), this._canvas = params.canvas, this._canvasContext = params.canvas ? null : params.canvasContext, this._operationsFilter = operationsFilter, this.#r = waitForGPU, this.#i = rendererWorker?.createRenderTask({
      pageProxyId,
      operatorList,
      params,
      pageColors,
      canvasFactory,
      annotationCanvasMap,
      onFrame: () => this.task.onFrame?.(),
      onError: arg => this.cancel(arg)
    }) ?? null;
  }
  get completed() {
    return this.capability.promise.catch(() => {});
  }
  get isWorkerRendering() {
    return !!this.#i;
  }
  get imageCoordinates() {
    return this.#i ? this.#i.imageCoordinates : this.#e?.take();
  }
  get recordedBBoxes() {
    return this.#i ? this.#i.recordedBBoxes : this.#t?.take();
  }
  get debugMetadata() {
    return this.#t?.takeDebugMetadata() ?? null;
  }
  async initializeGraphics({
    transparency = !1,
    optionalContentConfig
  }) {
    if (!this.cancelled) {
      if (this._canvas) {
        if (Class_rs.#n.has(this._canvas)) throw new Error("Cannot use the same canvas during multiple render() operations. Use different canvas or ensure previous operations were cancelled or completed.");
        Class_rs.#n.add(this._canvas);
      }
      if (this._pdfBug && globalThis.StepperManager?.enabled && (this.stepper = globalThis.StepperManager.create(this._pageIndex), this.stepper.init(this.operatorList), this.stepper.nextBreakPoint = this.stepper.getNextBreakPoint()), this.#i) {
        const value = await this.#i.initialize(transparency, optionalContentConfig);
        if (this.cancelled) return;
        value || (this.#i = null);
      }
      if (!this.#i) {
        const {
            viewport,
            transform,
            background,
            recordOperations,
            recordImages,
            recordForDebugger
          } = this.params,
          _canvasContext = this._canvasContext || this.canvasFactory.getNoAlphaContext(this._canvas),
          {
            dependencyTracker,
            imagesTracker
          } = fn_Pc(this._canvas, this.operatorList.fnArray.length, {
            recordOperations,
            recordImages,
            recordDebugMetadata: recordForDebugger
          });
        this.#t = dependencyTracker, this.#e = imagesTracker, this.gfx = new Class_Ce(_canvasContext, this.commonObjs, this.objs, this.canvasFactory, this.filterFactory, {
          optionalContentConfig
        }, this.annotationCanvasMap, this.pageColors, dependencyTracker, imagesTracker), this.gfx.beginDrawing({
          transform,
          viewport,
          transparency,
          background
        });
      }
      this.operatorListIdx = 0, this.graphicsReady = !0, this.graphicsReadyCallback?.();
    }
  }
  cancel(arg = null, arg2 = 0) {
    this.running = !1, this.cancelled = !0, this.#i?.cancel(), this.gfx?.endDrawing(), this.#s && (window.cancelAnimationFrame(this.#s), this.#s = null), Class_rs.#n.delete(this._canvas), arg ||= new RenderingCancelledException(`Rendering cancelled, page ${this._pageIndex + 1}`, arg2), this.callback(arg), this.task.onError?.(arg);
  }
  operatorListChanged() {
    if (!this.graphicsReady) {
      this.graphicsReadyCallback ||= this._continueBound;
      return;
    }
    this.#t?.growOperationsCount(this.operatorList.fnArray.length), this.stepper?.updateOperatorList(this.operatorList), !this.running && this._continue();
  }
  _continue() {
    this.running = !0, !this.cancelled && (this.task.onContinue ? this.task.onContinue(this._scheduleNextBound) : this._scheduleNext());
  }
  _scheduleNext() {
    this._useRequestAnimationFrame ? this.#s = window.requestAnimationFrame(() => {
      this.#s = null, this._nextBound().catch(this._cancelBound);
    }) : Promise.resolve().then(this._nextBound).catch(this._cancelBound);
  }
  async _next() {
    if (this.cancelled) return;
    if (!this.#i) {
      const value = this.#r?.();
      if (value && (await value, this.cancelled)) return;
    }
    const {
        operatorList
      } = this,
      {
        lastChunk
      } = operatorList;
    if (this.#i) {
      if (this.operatorListIdx = await this.#i.executeOperatorList(operatorList, this.operatorListIdx, this._operationsFilter), this.cancelled) return;
      if (this.operatorListIdx !== operatorList.argsArray.length || lastChunk !== operatorList.lastChunk) {
        this._continue();
        return;
      }
    } else this.operatorListIdx = this.gfx.executeOperatorList(operatorList, this.operatorListIdx, this._continueBound, null, this.stepper, this._operationsFilter);
    this.operatorListIdx === operatorList.argsArray.length && (this.running = !1, lastChunk && (this.gfx?.endDrawing(), Class_rs.#n.delete(this._canvas), this.callback()));
  }
}

export const version2 = "6.5.438";

export const build = "0a4153349";

const_Al2();

export class ColorPicker {
  #t = null;
  #e = null;
  #s;
  #i = null;
  #r = !1;
  #n = !1;
  #a = null;
  #o;
  #l = null;
  #c = null;
  static #u = null;
  static get _keyboardManager() {
    return shadow(this, "_keyboardManager", new Class_Kt([[["Escape"], ColorPicker.prototype._hideDropdownFromKeyboard], [["Space"], ColorPicker.prototype._colorSelectFromKeyboard], [["ArrowDown", "ArrowRight"], ColorPicker.prototype._moveToNext], [["ArrowUp", "ArrowLeft"], ColorPicker.prototype._moveToPrevious], [["Home"], ColorPicker.prototype._moveToBeginning], [["End"], ColorPicker.prototype._moveToEnd]]));
  }
  constructor({
    editor = null,
    uiManager = null
  }) {
    editor ? (this.#n = !1, this.#a = editor) : this.#n = !0, this.#c = editor?._uiManager || uiManager, this.#o = this.#c._eventBus, this.#s = editor?.color?.toUpperCase() || this.#c?.highlightColors.values().next().value || "#FFFF98", ColorPicker.#u ||= Object.freeze({
      blue: "pdfjs-editor-colorpicker-blue",
      green: "pdfjs-editor-colorpicker-green",
      pink: "pdfjs-editor-colorpicker-pink",
      red: "pdfjs-editor-colorpicker-red",
      yellow: "pdfjs-editor-colorpicker-yellow"
    });
  }
  renderButton() {
    const value = this.#t = document.createElement("button");
    value.className = "colorPicker", value.tabIndex = "0", value.setAttribute("data-l10n-id", "pdfjs-editor-colorpicker-button"), value.ariaHasPopup = "true", this.#a && (value.ariaControls = `${this.#a.id}_colorpicker_dropdown`);
    const signal = this.#c._signal;
    value.addEventListener("click", this.#m.bind(this), {
      signal
    }), value.addEventListener("keydown", this.#p.bind(this), {
      signal
    });
    const value2 = this.#e = document.createElement("span");
    return value2.className = "swatch", value2.ariaHidden = "true", value2.style.backgroundColor = this.#s, value.append(value2), value;
  }
  renderMainDropdown() {
    const value = this.#i = this.#h();
    return value.ariaOrientation = "horizontal", value.ariaLabelledBy = "highlightColorPickerLabel", value;
  }
  #h() {
    const element = document.createElement("div"),
      signal = this.#c._signal;
    element.addEventListener("contextmenu", noContextMenu, {
      signal
    }), element.className = "dropdown", element.role = "listbox", element.ariaMultiSelectable = "false", element.ariaOrientation = "vertical", element.setAttribute("data-l10n-id", "pdfjs-editor-colorpicker-dropdown"), this.#a && (element.id = `${this.#a.id}_colorpicker_dropdown`);
    for (const [title, backgroundColor] of this.#c.highlightColors) {
      const element2 = document.createElement("button");
      element2.tabIndex = "0", element2.role = "option", element2.setAttribute("data-color", backgroundColor), element2.title = title, element2.setAttribute("data-l10n-id", ColorPicker.#u[title]);
      const element3 = document.createElement("span");
      element2.append(element3), element3.className = "swatch", element3.style.backgroundColor = backgroundColor, element2.ariaSelected = backgroundColor === this.#s, element2.addEventListener("click", this.#f.bind(this, backgroundColor), {
        signal
      }), element.append(element2);
    }
    return element.addEventListener("keydown", this.#p.bind(this), {
      signal
    }), element;
  }
  #f(value, arg) {
    arg.stopPropagation(), this.#o.dispatch("switchannotationeditorparams", {
      source: this,
      type: AnnotationEditorParamsType.HIGHLIGHT_COLOR,
      value
    }), this.update(value);
  }
  _colorSelectFromKeyboard(arg) {
    if (arg.target === this.#t) {
      this.#m(arg);
      return;
    }
    const attribute = arg.target.getAttribute("data-color");
    attribute && this.#f(attribute, arg);
  }
  _moveToNext(arg) {
    if (!this.#g) {
      this.#m(arg);
      return;
    }
    if (arg.target === this.#t) {
      this.#i.firstElementChild?.focus();
      return;
    }
    arg.target.nextSibling?.focus();
  }
  _moveToPrevious(arg) {
    if (arg.target === this.#i?.firstElementChild || arg.target === this.#t) {
      this.#g && this._hideDropdownFromKeyboard();
      return;
    }
    this.#g || this.#m(arg), arg.target.previousSibling?.focus();
  }
  _moveToBeginning(arg) {
    if (!this.#g) {
      this.#m(arg);
      return;
    }
    this.#i.firstElementChild?.focus();
  }
  _moveToEnd(arg) {
    if (!this.#g) {
      this.#m(arg);
      return;
    }
    this.#i.lastElementChild?.focus();
  }
  #p(arg) {
    ColorPicker._keyboardManager.exec(this, arg);
  }
  #m(arg) {
    if (this.#g) {
      this.hideDropdown();
      return;
    }
    if (this.#r = arg.detail === 0, this.#l || (this.#l = new AbortController(), window.addEventListener("pointerdown", this.#d.bind(this), {
      signal: this.#c.combinedSignal(this.#l)
    })), this.#t.ariaExpanded = "true", this.#i) {
      this.#i.classList.remove("hidden");
      return;
    }
    const value = this.#i = this.#h();
    this.#t.append(value);
  }
  #d(arg) {
    this.#i?.contains(arg.target) || this.hideDropdown();
  }
  hideDropdown() {
    this.#i?.classList.add("hidden"), this.#t.ariaExpanded = "false", this.#l?.abort(), this.#l = null;
  }
  get #g() {
    return this.#i && !this.#i.classList.contains("hidden");
  }
  _hideDropdownFromKeyboard() {
    if (!this.#n) {
      if (!this.#g) {
        this.#a?.unselect();
        return;
      }
      this.hideDropdown(), this.#t.focus({
        preventScroll: !0,
        focusVisible: this.#r
      });
    }
  }
  update(backgroundColor) {
    if (this.#e && (this.#e.style.backgroundColor = backgroundColor), !this.#i) return;
    const value = this.#c.highlightColors.values();
    for (const item of this.#i.children) item.ariaSelected = value.next().value === backgroundColor.toUpperCase();
  }
  destroy() {
    this.#t?.remove(), this.#t = null, this.#e = null, this.#i?.remove(), this.#i = null;
  }
}

class Class_Cs {
  #t = null;
  #e = !1;
  #s = null;
  #i = null;
  static #r = null;
  constructor(arg) {
    this.#s = arg, this.#i = arg._uiManager, Class_Cs.#r ||= Object.freeze({
      freetext: "pdfjs-editor-color-picker-free-text-input",
      ink: "pdfjs-editor-color-picker-ink-input"
    });
  }
  renderButton() {
    if (this.#t) return this.#t;
    const {
        editorType,
        colorType,
        colorAndOpacityType,
        opacityType,
        color,
        opacity
      } = this.#s,
      value = this.#e = FeatureTest.isAlphaColorInputSupported && opacityType !== void 0,
      value2 = this.#t = document.createElement("input");
    if (value2.type = "color", value) {
      value2.setAttribute("alpha", "");
      const value3 = Util.hexNums[Math.round((opacity ?? 1) * 255)];
      value2.value = (color || "#000000") + value3;
    } else value2.value = color || "#000000";
    return value2.className = "basicColorPicker", value2.tabIndex = 0, value2.setAttribute("data-l10n-id", Class_Cs.#r[editorType]), value2.addEventListener("input", () => {
      if (value) {
        const rGBA = getRGBA(value2.value);
        if (!rGBA) return;
        const [value3, value4, value5, opacity2] = rGBA,
          hexColor = Util.makeHexColor(value3, value4, value5);
        colorAndOpacityType !== void 0 ? this.#i.updateParams(colorAndOpacityType, {
          color: hexColor,
          opacity: opacity2
        }) : (this.#i.updateParams(colorType, hexColor), this.#i.updateParams(opacityType, opacity2));
      } else this.#i.updateParams(colorType, value2.value);
    }, {
      signal: this.#i._signal
    }), value2;
  }
  update(value) {
    if (this.#t) if (this.#e) {
      const value2 = Util.hexNums[Math.round(this.#s.opacity * 255)];
      this.#t.value = value + value2;
    } else this.#t.value = value;
  }
  updateOpacity(arg) {
    if (!this.#t || !this.#e) return;
    const value = Util.hexNums[Math.round(arg * 255)];
    this.#t.value = this.#s.color + value;
  }
  destroy() {
    this.#t?.remove(), this.#t = null;
  }
  hideDropdown() {}
}

const_ul();

function fn_In(arg) {
  return Math.floor(MathClamp(arg, 0, 1) * 255).toString(16).padStart(2, "0");
}

function fn_vs(arg) {
  return MathClamp(arg, 0, 1) * 255;
}

class Class_kn {
  static CMYK_G([arg, arg2, arg3, arg4]) {
    return ["G", 1 - Math.min(1, .3 * arg + .59 * arg3 + .11 * arg2 + arg4)];
  }
  static G_CMYK([arg]) {
    return ["CMYK", 0, 0, 0, 1 - arg];
  }
  static G_RGB([arg]) {
    return ["RGB", arg, arg, arg];
  }
  static G_rgb([arg]) {
    return arg = fn_vs(arg), [arg, arg, arg];
  }
  static G_HTML([arg]) {
    const value = fn_In(arg);
    return `#${value}${value}${value}`;
  }
  static RGB_G([arg, arg2, arg3]) {
    return ["G", .3 * arg + .59 * arg2 + .11 * arg3];
  }
  static RGB_rgb(arg) {
    return arg.map(fn_vs);
  }
  static RGB_HTML(arg) {
    return `#${arg.map(fn_In).join("")}`;
  }
  static T_HTML() {
    return "#00000000";
  }
  static T_rgb() {
    return [null];
  }
  static CMYK_RGB([arg, arg2, arg3, arg4]) {
    return ["RGB", 1 - Math.min(1, arg + arg4), 1 - Math.min(1, arg3 + arg4), 1 - Math.min(1, arg2 + arg4)];
  }
  static CMYK_rgb([arg, arg2, arg3, arg4]) {
    return [fn_vs(1 - Math.min(1, arg + arg4)), fn_vs(1 - Math.min(1, arg3 + arg4)), fn_vs(1 - Math.min(1, arg2 + arg4))];
  }
  static CMYK_HTML(arg) {
    const value = this.CMYK_RGB(arg).slice(1);
    return this.RGB_HTML(value);
  }
  static RGB_CMYK([arg, arg2, arg3]) {
    const value = 1 - arg,
      value2 = 1 - arg2,
      value3 = 1 - arg3,
      value4 = Math.min(value, value2, value3);
    return ["CMYK", value, value2, value3, value4];
  }
}

class Class_Mh2 {
  create(arg, arg2, arg3 = !1) {
    if (arg <= 0 || arg2 <= 0) throw new Error("Invalid SVG dimensions");
    const value = this._createSVG("svg:svg");
    return value.setAttribute("version", "1.1"), arg3 || (value.setAttribute("width", `${arg}px`), value.setAttribute("height", `${arg2}px`)), value.setAttribute("preserveAspectRatio", "none"), value.setAttribute("viewBox", `0 0 ${arg} ${arg2}`), value;
  }
  createElement(arg) {
    if (typeof arg != "string") throw new Error("Invalid SVG element type");
    return this._createSVG(arg);
  }
  _createSVG(arg) {
    fn_nt("Abstract method `_createSVG` called.");
  }
}

export class DOMSVGFactory extends Class_Mh2 {
  _createSVG(arg) {
    return document.createElementNS(httpWwwW3Org2000SvgKey, arg);
  }
}

const const_Fh = 9;

const weakSet = new WeakSet();

const const_Rh = new Date().getTimezoneOffset() * 60 * 1e3;

class Class_Vi {
  static create(arg) {
    switch (arg.data.annotationType) {
      case AnnotationType.LINK:
        return new Class_Lr(arg);
      case AnnotationType.TEXT:
        return new Class_Nh2(arg);
      case AnnotationType.WIDGET:
        switch (arg.data.fieldType) {
          case "Tx":
            return new Class_Lh2(arg);
          case "Btn":
            return arg.data.radioButton ? new Class_jh(arg) : arg.data.checkBox ? new Class_Uh2(arg) : new Class_Hh2(arg);
          case "Ch":
            return new Class_Sh(arg);
          case "Sig":
            return new Class_Bh2(arg);
        }
        return new Class_Je(arg);
      case AnnotationType.POPUP:
        return new Class_ar(arg);
      case AnnotationType.FREETEXT:
        return new Class_Da(arg);
      case AnnotationType.LINE:
        return new Class_Wh2(arg);
      case AnnotationType.SQUARE:
        return new Class_zh(arg);
      case AnnotationType.CIRCLE:
        return new Class_Vh2(arg);
      case AnnotationType.POLYLINE:
        return new Class_Na(arg);
      case AnnotationType.CARET:
        return new Class_Yh2(arg);
      case AnnotationType.INK:
        return new Class_Br(arg);
      case AnnotationType.POLYGON:
        return new Class_Xh(arg);
      case AnnotationType.HIGHLIGHT:
        return new Class_La(arg);
      case AnnotationType.UNDERLINE:
        return new Class_Kh(arg);
      case AnnotationType.SQUIGGLY:
        return new Class_qh(arg);
      case AnnotationType.STRIKEOUT:
        return new Class_Jh2(arg);
      case AnnotationType.STAMP:
        return new Class_Ba(arg);
      case AnnotationType.FILEATTACHMENT:
        return new Class_Qh2(arg);
      case AnnotationType.RICHMEDIA:
      case AnnotationType.SCREEN:
      case AnnotationType.SOUND:
        return new Class_Ua(arg);
      default:
        return new Class_lt(arg);
    }
  }
}

class Class_lt {
  #t = null;
  #e = !1;
  #s = null;
  constructor(arg, {
    isRenderable = !1,
    ignoreBorder = !1,
    createQuadrilaterals = !1
  } = {}) {
    this.isRenderable = isRenderable, this.data = arg.data, this.layer = arg.layer, this.linkService = arg.linkService, this.downloadManager = arg.downloadManager, this.imageResourcesPath = arg.imageResourcesPath, this.renderForms = arg.renderForms, this.annotationStorage = arg.annotationStorage, this.enableComment = arg.enableComment, this.enableAnnotationEditing = arg.enableAnnotationEditing !== !1, this.enableScripting = arg.enableScripting, this.hasJSActions = arg.hasJSActions, this._fieldObjects = arg.fieldObjects, this.parent = arg.parent, this.hasOwnCommentButton = !1, isRenderable && (this.contentElement = this.container = this._createContainer(ignoreBorder)), createQuadrilaterals && this._createQuadrilaterals();
  }
  static _hasPopupData({
    contentsObj,
    richText
  }) {
    return !!(contentsObj?.str || richText?.str);
  }
  static get _svgFactory() {
    return shadow(this, "_svgFactory", new DOMSVGFactory());
  }
  get _isEditable() {
    return this.enableAnnotationEditing && this.data.isEditable;
  }
  get hasPopupData() {
    return Class_lt._hasPopupData(this.data) || this.enableComment && !!this.commentText;
  }
  get commentData() {
    const {
        data
      } = this,
      value = this.annotationStorage?.getEditor(data.id);
    return value ? value.getData() : data;
  }
  get hasCommentButton() {
    return this.enableComment && this.hasPopupElement;
  }
  get commentButtonPosition() {
    const value = this.annotationStorage?.getEditor(this.data.id);
    if (value) return value.commentButtonPositionInPage;
    const {
      quadPoints,
      inkLists,
      rect
    } = this.data;
    let value2 = -1 / 0,
      value3 = -1 / 0;
    if (quadPoints?.length >= 8) {
      for (let count = 0; count < quadPoints.length; count += 8) quadPoints[count + 1] > value3 ? (value3 = quadPoints[count + 1], value2 = quadPoints[count + 2]) : quadPoints[count + 1] === value3 && (value2 = Math.max(value2, quadPoints[count + 2]));
      return [value2, value3];
    }
    if (inkLists?.length >= 1) {
      for (const inkList of inkLists) for (let count = 0, length = inkList.length; count < length; count += 2) inkList[count + 1] > value3 ? (value3 = inkList[count + 1], value2 = inkList[count]) : inkList[count + 1] === value3 && (value2 = Math.max(value2, inkList[count]));
      if (value2 !== 1 / 0) return [value2, value3];
    }
    return rect ? [rect[2], rect[3]] : null;
  }
  _normalizePoint(arg) {
    const {
      page: {
        view
      },
      viewport: {
        rawDims: {
          pageWidth,
          pageHeight,
          pageX,
          pageY
        }
      }
    } = this.parent;
    return arg[1] = view[3] - arg[1] + view[1], arg[0] = 100 * (arg[0] - pageX) / pageWidth, arg[1] = 100 * (arg[1] - pageY) / pageHeight, arg;
  }
  get commentText() {
    const {
      data
    } = this;
    return this.annotationStorage.getRawValue(`${pdfjsInternalEditorText}${data.id}`)?.popup?.contents || data.contentsObj?.str || "";
  }
  set commentText(arg) {
    const {
        data
      } = this,
      popup = {
        deleted: !arg,
        contents: arg || ""
      };
    this.annotationStorage.updateEditor(data.id, {
      popup
    }) || this.annotationStorage.setValue(`${pdfjsInternalEditorText}${data.id}`, {
      id: data.id,
      annotationType: data.annotationType,
      page: this.parent.page,
      popup,
      popupRef: data.popupRef,
      modificationDate: new Date()
    }), arg || this.removePopup();
  }
  removePopup() {
    (this.#s?.popup || this.popup)?.remove(), this.#s = this.popup = null;
  }
  updateEdited(arg) {
    if (!this.container) return;
    arg.rect && (this.#t ||= {
      rect: this.data.rect.slice(0)
    });
    const {
      rect,
      popup
    } = arg;
    rect && this.#i(rect);
    let popup2 = this.#s?.popup || this.popup;
    !popup2 && popup?.text && (this._createPopup(popup), popup2 = this.#s.popup), popup2 && (popup2.updateEdited(arg), popup?.deleted && (popup2.remove(), this.#s = null, this.popup = null));
  }
  resetEdited() {
    this.#t && (this.#i(this.#t.rect), this.#s?.popup.resetEdited(), this.#t = null);
  }
  #i(arg) {
    const {
      container: {
        style
      },
      data: {
        rect,
        rotation
      },
      parent: {
        viewport: {
          rawDims: {
            pageWidth,
            pageHeight,
            pageX,
            pageY
          }
        }
      }
    } = this;
    rect?.splice(0, 4, ...arg), style.left = `${100 * (arg[0] - pageX) / pageWidth}%`, style.top = `${100 * (pageHeight - arg[3] + pageY) / pageHeight}%`, rotation === 0 ? (style.width = `${100 * (arg[2] - arg[0]) / pageWidth}%`, style.height = `${100 * (arg[3] - arg[1]) / pageHeight}%`) : this.setRotation(rotation);
  }
  _createContainer(arg) {
    const {
        data,
        parent: {
          page,
          viewport
        }
      } = this,
      element = document.createElement("section");
    element.setAttribute("data-annotation-id", data.id), !(this instanceof Class_Je) && !(this instanceof Class_Lr) && !(this instanceof Class_Ua) && (element.tabIndex = 0);
    const {
      style
    } = element;
    if (style.zIndex = this.parent.zIndex, this.parent.zIndex += 2, data.alternativeText && (element.title = data.alternativeText), data.noRotate && element.classList.add("norotate"), !data.rect || this instanceof Class_ar) {
      const {
        rotation: rotation2
      } = data;
      return !data.hasOwnCanvas && rotation2 !== 0 && this.setRotation(rotation2, element), element;
    }
    const {
      width,
      height
    } = this;
    if (!arg && data.borderStyle.width > 0) {
      style.borderWidth = `${data.borderStyle.width}px`;
      const horizontalCornerRadius = data.borderStyle.horizontalCornerRadius,
        verticalCornerRadius = data.borderStyle.verticalCornerRadius;
      if (horizontalCornerRadius > 0 || verticalCornerRadius > 0) {
        const borderRadius = `calc(${horizontalCornerRadius}px * var(--total-scale-factor)) / calc(${verticalCornerRadius}px * var(--total-scale-factor))`;
        style.borderRadius = borderRadius;
      }
      switch (data.borderStyle.style) {
        case const_es.SOLID:
          style.borderStyle = "solid";
          break;
        case const_es.DASHED:
          style.borderStyle = "dashed";
          break;
        case const_es.BEVELED:
          fn_z("Unimplemented border style: beveled");
          break;
        case const_es.INSET:
          fn_z("Unimplemented border style: inset");
          break;
        case const_es.UNDERLINE:
          style.borderBottomStyle = "solid";
          break;
      }
      const borderColor = data.borderColor || null;
      borderColor ? (this.#e = !0, style.borderColor = Util.makeHexColor(...borderColor)) : style.borderWidth = 0;
    }
    const value = Util.normalizeRect([data.rect[0], page.view[3] - data.rect[1] + page.view[1], data.rect[2], page.view[3] - data.rect[3] + page.view[1]]),
      {
        pageWidth,
        pageHeight,
        pageX,
        pageY
      } = viewport.rawDims;
    style.left = `${100 * (value[0] - pageX) / pageWidth}%`, style.top = `${100 * (value[1] - pageY) / pageHeight}%`;
    const {
      rotation
    } = data;
    return data.hasOwnCanvas || rotation === 0 ? (style.width = `${100 * width / pageWidth}%`, style.height = `${100 * height / pageHeight}%`) : this.setRotation(rotation, element), element;
  }
  setRotation(arg, arg2 = this.container) {
    if (!this.data.rect) return;
    const {
      pageWidth,
      pageHeight
    } = this.parent.viewport.rawDims;
    let {
      width,
      height
    } = this;
    arg % 180 !== 0 && ([width, height] = [height, width]), arg2.style.width = `${100 * width / pageWidth}%`, arg2.style.height = `${100 * height / pageHeight}%`, arg2.setAttribute("data-main-rotation", (360 - arg) % 360);
  }
  get _commonActions() {
    const fn = (arg, arg2, arg3) => {
      const value = arg3.detail[arg],
        value2 = value[0],
        value3 = value.slice(1);
      arg3.target.style[arg2] = Class_kn[`${value2}_HTML`](value3), this.annotationStorage.setValue(this.data.id, {
        [arg2]: Class_kn[`${value2}_rgb`](value3)
      });
    };
    return shadow(this, "_commonActions", {
      display: arg => {
        const {
            display
          } = arg.detail,
          noView = display % 2 === 1;
        this.container.style.visibility = noView ? "hidden" : "visible", this.annotationStorage.setValue(this.data.id, {
          noView,
          noPrint: display === 1 || display === 2
        });
      },
      print: arg => {
        this.annotationStorage.setValue(this.data.id, {
          noPrint: !arg.detail.print
        });
      },
      hidden: arg => {
        const {
          hidden
        } = arg.detail;
        this.container.style.visibility = hidden ? "hidden" : "visible", this.annotationStorage.setValue(this.data.id, {
          noPrint: hidden,
          noView: hidden
        });
      },
      focus: arg => {
        setTimeout(() => arg.target.focus({
          preventScroll: !1
        }), 0);
      },
      userName: arg => {
        arg.target.title = arg.detail.userName;
      },
      readonly: arg => {
        arg.target.disabled = arg.detail.readonly;
      },
      required: arg => {
        this._setRequired(arg.target, arg.detail.required);
      },
      bgColor: arg => {
        fn("bgColor", "backgroundColor", arg);
      },
      fillColor: arg => {
        fn("fillColor", "backgroundColor", arg);
      },
      fgColor: arg => {
        fn("fgColor", "color", arg);
      },
      textColor: arg => {
        fn("textColor", "color", arg);
      },
      borderColor: arg => {
        fn("borderColor", "borderColor", arg);
      },
      strokeColor: arg => {
        fn("strokeColor", "borderColor", arg);
      },
      rotation: arg => {
        const rotation = arg.detail.rotation;
        this.setRotation(rotation), this.annotationStorage.setValue(this.data.id, {
          rotation
        });
      }
    });
  }
  _dispatchEventFromSandbox(arg, arg2) {
    const _commonActions = this._commonActions;
    for (const item of Object.keys(arg2.detail)) (arg[item] || _commonActions[item])?.(arg2);
  }
  _setDefaultPropertiesFromJS(target) {
    if (!this.enableScripting) return;
    const rawValue = this.annotationStorage.getRawValue(this.data.id);
    if (!rawValue) return;
    const _commonActions = this._commonActions;
    for (const [item, item2] of Object.entries(rawValue)) {
      const value = _commonActions[item];
      if (value) {
        const value2 = {
          detail: {
            [item]: item2
          },
          target
        };
        value(value2), delete rawValue[item];
      }
    }
  }
  _createQuadrilaterals() {
    if (!this.container) return;
    const {
      quadPoints
    } = this.data;
    if (!quadPoints) return;
    const [value, value2, value3, value4] = this.data.rect.map(Math.fround);
    if (quadPoints.length === 8) {
      const [value9, value10, value11, value12] = quadPoints.subarray(2, 6);
      if (value3 === value9 && value4 === value10 && value === value11 && value2 === value12) return;
    }
    const {
      style
    } = this.container;
    let value5;
    if (this.#e) {
      const {
        borderColor,
        borderWidth
      } = style;
      style.borderWidth = 0, value5 = ["url('data:image/svg+xml;utf8,", `<svg xmlns="${httpWwwW3Org2000SvgKey}" preserveAspectRatio="none" viewBox="0 0 1 1">`, `<g fill="transparent" stroke="${borderColor}" stroke-width="${borderWidth}">`], this.container.classList.add("hasBorder");
    }
    const value6 = value3 - value,
      value7 = value4 - value2,
      _svgFactory = Class_lt._svgFactory,
      element = _svgFactory.createElement("svg");
    element.classList.add("quadrilateralsContainer"), element.setAttribute("width", 0), element.setAttribute("height", 0), element.role = "none";
    const element2 = _svgFactory.createElement("defs");
    element.append(element2);
    const element3 = _svgFactory.createElement("clipPath"),
      value8 = `clippath_${this.data.id}`;
    element3.setAttribute("id", value8), element3.setAttribute("clipPathUnits", "objectBoundingBox"), element2.append(element3);
    for (let count = 2, length = quadPoints.length; count < length; count += 8) {
      const value9 = quadPoints[count],
        value10 = quadPoints[count + 1],
        value11 = quadPoints[count + 2],
        value12 = quadPoints[count + 3],
        element4 = _svgFactory.createElement("rect"),
        value13 = (value11 - value) / value6,
        value14 = (value4 - value10) / value7,
        value15 = (value9 - value11) / value6,
        value16 = (value10 - value12) / value7;
      element4.setAttribute("x", value13), element4.setAttribute("y", value14), element4.setAttribute("width", value15), element4.setAttribute("height", value16), element3.append(element4), value5?.push(`<rect vector-effect="non-scaling-stroke" x="${value13}" y="${value14}" width="${value15}" height="${value16}"/>`);
    }
    this.#e && (value5.push("</g></svg>')"), style.backgroundImage = value5.join("")), this.container.append(element), this.container.style.clipPath = `url(#${value8})`;
  }
  _createPopup(arg = null) {
    const {
      data
    } = this;
    let contentsObj, modificationDate;
    arg ? (contentsObj = {
      str: arg.text
    }, modificationDate = arg.date) : (contentsObj = data.contentsObj, modificationDate = data.modificationDate), this.#s = new Class_ar({
      data: {
        color: data.color,
        titleObj: data.titleObj,
        modificationDate,
        contentsObj,
        richText: data.richText,
        parentRect: data.rect,
        borderStyle: 0,
        id: `popup_${data.id}`,
        rotation: data.rotation,
        noRotate: !0
      },
      linkService: this.linkService,
      parent: this.parent,
      elements: [this]
    });
  }
  get hasPopupElement() {
    return !!(this.#s || this.popup || this.data.popupRef);
  }
  get extraPopupElement() {
    return this.#s;
  }
  render() {
    fn_nt("Abstract method `AnnotationElement.render` called");
  }
  _getElementsByName(arg, arg2 = null) {
    const list = [];
    if (this._fieldObjects) {
      const value = this._fieldObjects.get(arg) || [];
      for (const {
        page,
        id,
        exportValues
      } of value) {
        if (page === -1 || id === arg2) continue;
        const exportValue = typeof exportValues == "string" ? exportValues : null,
          element = document.querySelector(`[data-element-id="${id}"]`);
        if (element && !weakSet.has(element)) {
          fn_z(`_getElementsByName - element not allowed: ${id}`);
          continue;
        }
        list.push({
          id,
          exportValue,
          domElement: element
        });
      }
      return list;
    }
    for (const domElement of document.getElementsByName(arg)) {
      const {
          exportValue
        } = domElement,
        attribute = domElement.getAttribute("data-element-id");
      attribute === arg2 || !weakSet.has(domElement) || list.push({
        id: attribute,
        exportValue,
        domElement
      });
    }
    return list;
  }
  show() {
    this.container && (this.container.hidden = !1), this.popup?.maybeShow();
  }
  hide() {
    this.container && (this.container.hidden = !0), this.popup?.forceHide();
  }
  getElementsToTriggerPopup() {
    return this.container;
  }
  addHighlightArea() {
    const elementsToTriggerPopup = this.getElementsToTriggerPopup();
    if (Array.isArray(elementsToTriggerPopup)) for (const item of elementsToTriggerPopup) item.classList.add("highlightArea");else elementsToTriggerPopup.classList.add("highlightArea");
  }
  _editOnDoubleClick() {
    if (!this._isEditable) return;
    const {
      annotationEditorType,
      data: {
        id: editId
      }
    } = this;
    this.container.addEventListener("dblclick", () => {
      this.linkService.eventBus?.dispatch("switchannotationeditormode", {
        source: this,
        mode: annotationEditorType,
        editId,
        mustEnterInEditMode: !0
      });
    });
  }
  updateOC(arg) {
    !this.data.oc || !arg || (arg.isVisible(this.data.oc) ? this.show() : this.hide());
  }
  get width() {
    return this.data.rect[2] - this.data.rect[0];
  }
  get height() {
    return this.data.rect[3] - this.data.rect[1];
  }
  _setBackgroundColor(arg) {
    const backgroundColor = this.data.backgroundColor || null;
    arg.style.backgroundColor = backgroundColor === null ? "transparent" : Util.makeHexColor(...backgroundColor);
  }
}

class Class_Dh2 extends Class_lt {
  constructor(arg) {
    super(arg, {
      isRenderable: !0,
      ignoreBorder: !0
    }), this.editor = arg.editor;
  }
  render() {
    return this.container.className = "editorAnnotation", this.container;
  }
  createOrUpdatePopup() {
    const {
      editor
    } = this;
    editor.hasComment && this._createPopup(editor.comment);
  }
  get hasCommentButton() {
    return this.enableComment && this.editor.hasComment;
  }
  get commentButtonPosition() {
    return this.editor.commentButtonPositionInPage;
  }
  get commentText() {
    return this.editor.comment.text;
  }
  set commentText(comment) {
    this.editor.comment = comment, comment || this.removePopup();
  }
  get commentData() {
    return this.editor.getData();
  }
  remove() {
    this.parent.removeAnnotation(this.data.id), this.container.remove(), this.container = null, this.removePopup();
  }
}

class Class_Lr extends Class_lt {
  constructor(arg, arg2 = null) {
    super(arg, {
      isRenderable: !0,
      ignoreBorder: !!arg2?.ignoreBorder,
      createQuadrilaterals: !0
    }), this.isTooltipOnly = arg.data.isTooltipOnly;
  }
  render() {
    const {
        data,
        linkService
      } = this,
      element = document.createElement("a");
    element.setAttribute("data-element-id", data.id);
    let value = !1;
    return data.url ? (linkService.addLinkAttributes(element, data.url, data.newWindow), value = !0) : data.action ? (this._bindNamedAction(element, data.action, data.overlaidText), value = !0) : data.attachment ? (this.#e(element, data.attachmentId, data.attachment, data.overlaidText, data.attachmentDest), value = !0) : data.setOCGState ? (this.#s(element, data.setOCGState, data.overlaidText), value = !0) : data.dest ? (this._bindLink(element, data.dest, data.overlaidText), value = !0) : (data.actions && (data.actions.has("Action") || data.actions.has("Mouse Up") || data.actions.has("Mouse Down")) && this.enableScripting && this.hasJSActions && (this._bindJSAction(element, data), value = !0), data.resetForm ? (this._bindResetFormAction(element, data.resetForm), value = !0) : this.isTooltipOnly && !value && (this._bindLink(element, ""), value = !0)), this.container.classList.add("linkAnnotation"), value && (this.contentElement = element, this.container.append(element)), this.container;
  }
  #t() {
    this.container.setAttribute("data-internal-link", "");
  }
  _bindLink(arg, arg2, title = "") {
    arg.href = this.linkService.getDestinationHash(arg2), arg.onclick = () => (arg2 && this.linkService.goToDestination(arg2), !1), (arg2 || arg2 === "") && this.#t(), title && (arg.title = title);
  }
  _bindNamedAction(arg, arg2, title = "") {
    arg.href = this.linkService.getAnchorUrl(""), arg.onclick = () => (this.linkService.executeNamedAction(arg2), !1), title && (arg.title = title), this.#t();
  }
  #e(arg, arg2, arg3, title = "", arg4 = null) {
    arg.href = this.linkService.getAnchorUrl(""), arg3.description ? arg.title = arg3.description : title && (arg.title = title);
    const fn = async () => {
      const attachmentContent = await this.linkService.getAttachmentContent(arg2);
      attachmentContent && this.downloadManager?.openOrDownloadData(attachmentContent, arg3.filename, arg4);
    };
    arg.onclick = () => (fn(), !1), this.#t();
  }
  #s(arg, arg2, title = "") {
    arg.href = this.linkService.getAnchorUrl(""), arg.onclick = () => (this.linkService.executeSetOCGState(arg2), !1), title && (arg.title = title), this.#t();
  }
  _bindJSAction(arg, {
    actions,
    id,
    overlaidText
  }) {
    arg.href = this.linkService.getAnchorUrl("");
    const map2 = new Map([["Action", "onclick"], ["Mouse Up", "onmouseup"], ["Mouse Down", "onmousedown"]]);
    for (const name of actions.keys()) {
      const value = map2.get(name);
      value && (arg[value] = () => (this.linkService.eventBus?.dispatch("dispatcheventinsandbox", {
        source: this,
        detail: {
          id,
          name
        }
      }), !1));
    }
    overlaidText && (arg.title = overlaidText), arg.onclick ||= () => !1, this.#t();
  }
  _bindResetFormAction(arg, arg2) {
    const onclick = arg.onclick;
    if (onclick || (arg.href = this.linkService.getAnchorUrl("")), this.#t(), !this._fieldObjects) {
      fn_z('_bindResetFormAction - "resetForm" action not supported, ensure that the `fieldObjects` parameter is provided.'), onclick || (arg.onclick = () => !1);
      return;
    }
    arg.onclick = () => {
      onclick?.();
      const {
          fields,
          refs,
          include
        } = arg2,
        list = [];
      if (fields.length !== 0 || refs.length !== 0) {
        const set2 = new Set(refs);
        for (const field of fields) {
          const value = this._fieldObjects.get(field) || [];
          for (const {
            id
          } of value) set2.add(id);
        }
        const map2 = new Map();
        for (const item of this._fieldObjects.values()) for (const {
          id,
          kidIds
        } of item) kidIds && map2.set(id, kidIds);
        for (const item of set2) for (const item2 of map2.get(item) || []) set2.add(item2);
        for (const item of this._fieldObjects.values()) for (const item2 of item) set2.has(item2.id) === include && list.push(item2);
      } else for (const item of this._fieldObjects.values()) list.push(...item);
      const annotationStorage = this.annotationStorage,
        ids = [];
      for (const item of list) {
        const {
          id
        } = item;
        switch (ids.push(id), item.type) {
          case "text":
            {
              const defaultValue = item.defaultValue || "";
              annotationStorage.setValue(id, {
                value: defaultValue
              });
              break;
            }
          case "checkbox":
          case "radiobutton":
            {
              const value = item.defaultValue === item.exportValues;
              annotationStorage.setValue(id, {
                value
              });
              break;
            }
          case "combobox":
          case "listbox":
            {
              const defaultValue = item.defaultValue || "";
              annotationStorage.setValue(id, {
                value: defaultValue
              });
              break;
            }
          default:
            continue;
        }
        const element = document.querySelector(`[data-element-id="${id}"]`);
        if (element) {
          if (!weakSet.has(element)) {
            fn_z(`_bindResetFormAction - element not allowed: ${id}`);
            continue;
          }
        } else continue;
        element.dispatchEvent(new Event("resetform"));
      }
      return this.enableScripting && this.linkService.eventBus?.dispatch("dispatcheventinsandbox", {
        source: this,
        detail: {
          id: "app",
          ids,
          name: "ResetForm"
        }
      }), !1;
    };
  }
}

class Class_Nh2 extends Class_lt {
  constructor(arg) {
    super(arg, {
      isRenderable: !0
    });
  }
  render() {
    this.container.classList.add("textAnnotation");
    const element = document.createElement("img");
    return element.src = this.imageResourcesPath + "annotation-" + this.data.name.toLowerCase() + ".svg", element.setAttribute("data-l10n-id", "pdfjs-text-annotation-type"), element.setAttribute("data-l10n-args", JSON.stringify({
      type: this.data.name
    })), !this.data.popupRef && this.hasPopupData && (this.hasOwnCommentButton = !0, this._createPopup()), this.container.append(element), this.container;
  }
}

class Class_Je extends Class_lt {
  render() {
    return this.container;
  }
  _getKeyModifier(arg) {
    return FeatureTest.platform.isMac ? arg.metaKey : arg.ctrlKey;
  }
  _setEventListener(arg, arg2, arg3, name, arg4) {
    arg3.includes("mouse") ? arg.addEventListener(arg3, event => {
      this.linkService.eventBus?.dispatch("dispatcheventinsandbox", {
        source: this,
        detail: {
          id: this.data.id,
          name,
          value: arg4(event),
          shift: event.shiftKey,
          modifier: this._getKeyModifier(event)
        }
      });
    }) : arg.addEventListener(arg3, event => {
      if (arg3 === "blur") {
        if (!arg2.focused || !event.relatedTarget) return;
        arg2.focused = !1;
      } else if (arg3 === "focus") {
        if (arg2.focused) return;
        arg2.focused = !0;
      }
      arg4 && this.linkService.eventBus?.dispatch("dispatcheventinsandbox", {
        source: this,
        detail: {
          id: this.data.id,
          name,
          value: arg4(event)
        }
      });
    });
  }
  _setEventListeners(arg, arg2, arg3, arg4) {
    const {
      actions
    } = this.data;
    for (const [item, item2] of arg3) (item2 === "Action" || actions?.has(item2)) && ((item2 === "Focus" || item2 === "Blur") && (arg2 ||= {
      focused: !1
    }), this._setEventListener(arg, arg2, item, item2, arg4), item2 === "Focus" && !actions?.has("Blur") ? this._setEventListener(arg, arg2, "blur", "Blur", null) : item2 === "Blur" && !actions?.has("Focus") && this._setEventListener(arg, arg2, "focus", "Focus", null));
  }
  _setTextStyle(arg) {
    const list = ["left", "center", "right"],
      {
        fontColor
      } = this.data.defaultAppearanceData,
      fontSize = this.data.defaultAppearanceData.fontSize || const_Fh,
      style = arg.style;
    let value;
    const count = 2,
      fn = arg2 => Math.round(10 * arg2) / 10;
    if (this.data.multiLine) {
      const value2 = Math.abs(this.data.rect[3] - this.data.rect[1] - count),
        value3 = Math.round(value2 / (1.35 * fontSize)) || 1,
        value4 = value2 / value3;
      value = Math.min(fontSize, fn(value4 / 1.35));
    } else {
      const value2 = Math.abs(this.data.rect[3] - this.data.rect[1] - count);
      value = Math.min(fontSize, fn(value2 / 1.35));
    }
    style.fontSize = `calc(${value}px * var(--total-scale-factor))`, style.color = Util.makeHexColor(...fontColor), this.data.textAlignment !== null && !this.data.comb && (style.textAlign = list[this.data.textAlignment]);
  }
  _setRequired(arg, arg2) {
    arg2 ? arg.setAttribute("required", !0) : arg.removeAttribute("required"), arg.setAttribute("aria-required", arg2);
  }
}

class Class_Lh2 extends Class_Je {
  constructor(arg) {
    const isRenderable = arg.renderForms || arg.data.hasOwnCanvas || !arg.data.hasAppearance && !!arg.data.fieldValue;
    super(arg, {
      isRenderable
    });
  }
  setPropertyOnSiblings(arg, arg2, arg3, arg4) {
    const annotationStorage = this.annotationStorage;
    for (const item of this._getElementsByName(arg.name, arg.id)) item.domElement && (item.domElement[arg2] = arg3), annotationStorage.setValue(item.id, {
      [arg4]: arg3
    });
  }
  render() {
    const annotationStorage = this.annotationStorage,
      id = this.data.id;
    this.container.classList.add("textWidgetAnnotation");
    let element = null;
    if (this.renderForms) {
      const value = annotationStorage.getValue(id, {
        value: this.data.fieldValue
      });
      let userValue = value.value || "";
      const charLimit = annotationStorage.getValue(id, {
        charLimit: this.data.maxLen
      }).charLimit;
      charLimit && userValue.length > charLimit && (userValue = userValue.slice(0, charLimit));
      let formattedValue = value.formattedValue || this.data.textContent?.join(`
`) || null;
      formattedValue && this.data.comb && (formattedValue = formattedValue.replaceAll(/\s+/g, ""));
      const value2 = {
        userValue,
        formattedValue,
        lastCommittedValue: null,
        commitKey: 1,
        focused: !1
      };
      this.data.multiLine ? (element = document.createElement("textarea"), element.textContent = formattedValue ?? userValue, this.data.doNotScroll && (element.style.overflowY = "hidden")) : (element = document.createElement("input"), element.type = this.data.password ? "password" : "text", element.setAttribute("value", formattedValue ?? userValue), this.data.doNotScroll && (element.style.overflowX = "hidden")), this.data.hasOwnCanvas && (this.container.classList.add("hasOwnCanvas"), annotationStorage.has(id) && this.container.classList.add("sandboxModified")), weakSet.add(element), this.contentElement = element, element.setAttribute("data-element-id", id), element.disabled = this.data.readOnly, element.name = this.data.fieldName, element.tabIndex = 0;
      const {
          datetimeFormat,
          datetimeType,
          timeStep
        } = this.data,
        value3 = !!datetimeType && this.enableScripting;
      datetimeFormat && (element.title = datetimeFormat), this._setRequired(element, this.data.required), charLimit && (element.maxLength = charLimit), element.addEventListener("input", event => {
        annotationStorage.setValue(id, {
          value: event.target.value
        }), this.setPropertyOnSiblings(element, "value", event.target.value, "value"), value2.formattedValue = null;
      }), element.addEventListener("resetform", event => {
        const defaultFieldValue = this.data.defaultFieldValue ?? "";
        element.value = value2.userValue = defaultFieldValue, value2.formattedValue = null;
      });
      let fn = arg => {
        const {
          formattedValue: formattedValue2
        } = value2;
        formattedValue2 != null && (arg.target.value = formattedValue2), arg.target.scrollLeft = 0;
      };
      if (this.enableScripting && this.hasJSActions) {
        element.addEventListener("focus", event => {
          if (value2.focused) return;
          const {
            target
          } = event;
          if (value3 && (target.type = datetimeType, timeStep && (target.step = timeStep)), value2.userValue) {
            const userValue2 = value2.userValue;
            if (value3) {
              if (datetimeType === "time") {
                const date = new Date(userValue2),
                  list = [date.getHours(), date.getMinutes(), date.getSeconds()];
                target.value = list.map(item => item.toString().padStart(2, "0")).join(":");
              } else target.value = new Date(userValue2 - const_Rh).toISOString().split(datetimeType === "date" ? "T" : ".", 1)[0];
            } else target.value = userValue2;
          }
          value2.lastCommittedValue = target.value, value2.commitKey = 1, this.data.actions?.has("Focus") || (value2.focused = !0);
        }), element.addEventListener("updatefromsandbox", event => {
          this.container.classList.add("sandboxModified");
          const value5 = {
            value(arg) {
              value2.userValue = arg.detail.value ?? "", value3 || annotationStorage.setValue(id, {
                value: value2.userValue.toString()
              }), arg.target.value = value2.userValue;
            },
            formattedValue(arg) {
              const {
                formattedValue: formattedValue2
              } = arg.detail;
              value2.formattedValue = formattedValue2, formattedValue2 != null && arg.target !== document.activeElement && (arg.target.value = formattedValue2);
              const value6 = {
                formattedValue: formattedValue2
              };
              value3 && (value6.value = formattedValue2), annotationStorage.setValue(id, value6);
            },
            selRange(arg) {
              arg.target.setSelectionRange(...arg.detail.selRange);
            },
            charLimit: arg => {
              const {
                  charLimit: charLimit2
                } = arg.detail,
                {
                  target
                } = arg;
              if (charLimit2 === 0) {
                target.removeAttribute("maxLength");
                return;
              }
              target.setAttribute("maxLength", charLimit2);
              let userValue2 = value2.userValue;
              !userValue2 || userValue2.length <= charLimit2 || (userValue2 = userValue2.slice(0, charLimit2), target.value = value2.userValue = userValue2, annotationStorage.setValue(id, {
                value: userValue2
              }), this.linkService.eventBus?.dispatch("dispatcheventinsandbox", {
                source: this,
                detail: {
                  id,
                  name: "Keystroke",
                  value: userValue2,
                  willCommit: !0,
                  commitKey: 1,
                  selStart: target.selectionStart,
                  selEnd: target.selectionEnd
                }
              }));
            }
          };
          this._dispatchEventFromSandbox(value5, event);
        }), element.addEventListener("keydown", event => {
          value2.commitKey = 1;
          let commitKey = -1;
          if (event.key === "Escape" ? commitKey = 0 : event.key === "Enter" && !this.data.multiLine ? commitKey = 2 : event.key === "Tab" && (value2.commitKey = 3), commitKey === -1) return;
          const {
            value: lastCommittedValue
          } = event.target;
          value2.lastCommittedValue !== lastCommittedValue && (value2.lastCommittedValue = lastCommittedValue, value2.userValue = lastCommittedValue, this.linkService.eventBus?.dispatch("dispatcheventinsandbox", {
            source: this,
            detail: {
              id,
              name: "Keystroke",
              value: lastCommittedValue,
              willCommit: !0,
              commitKey,
              selStart: event.target.selectionStart,
              selEnd: event.target.selectionEnd
            }
          }));
        });
        const value4 = fn;
        fn = null, element.addEventListener("blur", event => {
          if (!value2.focused || !event.relatedTarget) return;
          this.data.actions?.has("Blur") || (value2.focused = !1);
          const {
            target
          } = event;
          let {
            value: userValue2
          } = target;
          if (value3) {
            if (userValue2 && datetimeType === "time") {
              const value5 = userValue2.split(":").map(item => parseInt(item, 10));
              userValue2 = new Date(2e3, 0, 1, value5[0], value5[1], value5[2] || 0).valueOf(), target.step = "";
            } else userValue2.includes("T") || (userValue2 = `${userValue2}T00:00`), userValue2 = new Date(userValue2).valueOf();
            target.type = "text";
          }
          value2.userValue = userValue2, value2.lastCommittedValue !== userValue2 && this.linkService.eventBus?.dispatch("dispatcheventinsandbox", {
            source: this,
            detail: {
              id,
              name: "Keystroke",
              value: userValue2,
              willCommit: !0,
              commitKey: value2.commitKey,
              selStart: event.target.selectionStart,
              selEnd: event.target.selectionEnd
            }
          }), value4(event);
        }), this.data.actions?.has("Keystroke") && element.addEventListener("beforeinput", event => {
          value2.lastCommittedValue = null;
          const {
              data,
              target
            } = event,
            {
              value: value5,
              selectionStart,
              selectionEnd
            } = target;
          let selStart = selectionStart,
            selEnd = selectionEnd;
          switch (event.inputType) {
            case "deleteWordBackward":
              {
                const value6 = /\w/;
                for (; selStart > 0 && !value6.test(value5[selStart - 1]);) selStart--;
                for (; selStart > 0 && value6.test(value5[selStart - 1]);) selStart--;
                break;
              }
            case "deleteWordForward":
              {
                const value6 = value5.substring(selectionStart).match(/^\W*\w*/);
                value6 && (selEnd += value6[0].length);
                break;
              }
            case "deleteContentBackward":
              selectionStart === selectionEnd && (selStart -= 1);
              break;
            case "deleteContentForward":
              selectionStart === selectionEnd && (selEnd += 1);
              break;
          }
          event.preventDefault(), this.linkService.eventBus?.dispatch("dispatcheventinsandbox", {
            source: this,
            detail: {
              id,
              name: "Keystroke",
              value: value5,
              change: data || "",
              willCommit: !1,
              selStart,
              selEnd
            }
          });
        }), this._setEventListeners(element, value2, [["focus", "Focus"], ["blur", "Blur"], ["mousedown", "Mouse Down"], ["mouseenter", "Mouse Enter"], ["mouseleave", "Mouse Exit"], ["mouseup", "Mouse Up"]], arg => arg.target.value);
      }
      if (fn && element.addEventListener("blur", fn), this.data.comb) {
        const value4 = (this.data.rect[2] - this.data.rect[0]) / charLimit;
        element.classList.add("comb"), element.style.setProperty("--comb-width", `calc(${value4}px * var(--total-scale-factor))`);
        const textAlignment = this.data.textAlignment;
        if (textAlignment === 1 || textAlignment === 2) {
          const fn2 = () => {
            const value5 = charLimit - element.value.length;
            element.style.setProperty("--comb-offset", `${textAlignment === 1 ? value5 >> 1 : value5}`);
          };
          fn2();
          for (const item of ["input", "blur", "resetform", "updatefromsandbox"]) element.addEventListener(item, fn2);
        }
      }
    } else element = document.createElement("div"), element.textContent = this.data.fieldValue, element.style.verticalAlign = "middle", element.style.display = "table-cell", this.data.hasOwnCanvas && (element.hidden = !0);
    return this._setTextStyle(element), this._setBackgroundColor(element), this._setDefaultPropertiesFromJS(element), this.container.append(element), this.container;
  }
}

class Class_Bh2 extends Class_Je {
  constructor(arg) {
    super(arg, {
      isRenderable: !!arg.data.hasOwnCanvas
    });
  }
}

class Class_Uh2 extends Class_Je {
  constructor(arg) {
    super(arg, {
      isRenderable: arg.renderForms
    });
  }
  render() {
    const annotationStorage = this.annotationStorage,
      data = this.data,
      id = data.id;
    let value = annotationStorage.getValue(id, {
      value: data.exportValue === data.fieldValue
    }).value;
    typeof value == "string" && (value = value !== "Off", annotationStorage.setValue(id, {
      value
    })), this.container.classList.add("buttonWidgetAnnotation", "checkBox");
    const element = document.createElement("input");
    return weakSet.add(element), element.setAttribute("data-element-id", id), element.disabled = data.readOnly, this._setRequired(element, this.data.required), element.type = "checkbox", element.name = data.fieldName, value && element.setAttribute("checked", !0), element.setAttribute("exportValue", data.exportValue), element.tabIndex = 0, element.addEventListener("change", event => {
      const {
        name,
        checked
      } = event.target;
      for (const item of this._getElementsByName(name, id)) {
        const checked2 = checked && item.exportValue === data.exportValue;
        item.domElement && (item.domElement.checked = checked2), annotationStorage.setValue(item.id, {
          value: checked2
        });
      }
      annotationStorage.setValue(id, {
        value: checked
      });
    }), element.addEventListener("resetform", event => {
      const defaultFieldValue = data.defaultFieldValue || "Off";
      event.target.checked = defaultFieldValue === data.exportValue;
    }), this.enableScripting && this.hasJSActions && (element.addEventListener("updatefromsandbox", event => {
      const value2 = {
        value(arg) {
          arg.target.checked = arg.detail.value !== "Off", annotationStorage.setValue(id, {
            value: arg.target.checked
          });
        }
      };
      this._dispatchEventFromSandbox(value2, event);
    }), this._setEventListeners(element, null, [["change", "Validate"], ["change", "Action"], ["focus", "Focus"], ["blur", "Blur"], ["mousedown", "Mouse Down"], ["mouseenter", "Mouse Enter"], ["mouseleave", "Mouse Exit"], ["mouseup", "Mouse Up"]], arg => arg.target.checked)), this._setDefaultPropertiesFromJS(element), this.container.append(element), this.container;
  }
}

class Class_jh extends Class_Je {
  constructor(arg) {
    super(arg, {
      isRenderable: arg.renderForms
    });
  }
  render() {
    this.container.classList.add("buttonWidgetAnnotation", "radioButton");
    const annotationStorage = this.annotationStorage,
      data = this.data,
      id = data.id;
    let value = annotationStorage.getValue(id, {
      value: data.buttonValue !== null && data.fieldValue === data.buttonValue
    }).value;
    if (typeof value == "string" && (value = value !== data.buttonValue, annotationStorage.setValue(id, {
      value
    })), value) for (const item of this._getElementsByName(data.fieldName, id)) annotationStorage.setValue(item.id, {
      value: !1
    });
    const element = document.createElement("input");
    if (weakSet.add(element), element.setAttribute("data-element-id", id), element.disabled = data.readOnly, this._setRequired(element, this.data.required), element.type = "radio", element.name = data.fieldName, value && element.setAttribute("checked", !0), element.tabIndex = 0, element.addEventListener("change", event => {
      const {
        name,
        checked
      } = event.target;
      for (const item of this._getElementsByName(name, id)) annotationStorage.setValue(item.id, {
        value: !1
      });
      annotationStorage.setValue(id, {
        value: checked
      });
    }), element.addEventListener("resetform", event => {
      const defaultFieldValue = data.defaultFieldValue;
      event.target.checked = defaultFieldValue != null && defaultFieldValue === data.buttonValue;
    }), this.enableScripting && this.hasJSActions) {
      const buttonValue = data.buttonValue;
      element.addEventListener("updatefromsandbox", event => {
        const value2 = {
          value: arg => {
            const value3 = buttonValue === arg.detail.value;
            for (const item of this._getElementsByName(arg.target.name)) {
              const checked = value3 && item.id === id;
              item.domElement && (item.domElement.checked = checked), annotationStorage.setValue(item.id, {
                value: checked
              });
            }
          }
        };
        this._dispatchEventFromSandbox(value2, event);
      }), this._setEventListeners(element, null, [["change", "Validate"], ["change", "Action"], ["focus", "Focus"], ["blur", "Blur"], ["mousedown", "Mouse Down"], ["mouseenter", "Mouse Enter"], ["mouseleave", "Mouse Exit"], ["mouseup", "Mouse Up"]], arg => arg.target.checked);
    }
    return this._setDefaultPropertiesFromJS(element), this.container.append(element), this.container;
  }
}

class Class_Hh2 extends Class_Lr {
  constructor(arg) {
    super(arg, {
      ignoreBorder: arg.data.hasAppearance
    });
  }
  render() {
    const value = super.render();
    value.classList.add("buttonWidgetAnnotation", "pushButton");
    const lastChild = value.lastChild;
    return this.enableScripting && this.hasJSActions && lastChild && (this._setDefaultPropertiesFromJS(lastChild), lastChild.addEventListener("updatefromsandbox", event => {
      this._dispatchEventFromSandbox({}, event);
    })), value;
  }
}

class Class_Sh extends Class_Je {
  constructor(arg) {
    super(arg, {
      isRenderable: arg.renderForms
    });
  }
  render() {
    this.container.classList.add("choiceWidgetAnnotation");
    const annotationStorage = this.annotationStorage,
      id = this.data.id,
      value = annotationStorage.getValue(id, {
        value: this.data.fieldValue
      }),
      element = document.createElement("select");
    weakSet.add(element), element.setAttribute("data-element-id", id), element.disabled = this.data.readOnly, this._setRequired(element, this.data.required), element.name = this.data.fieldName, element.tabIndex = 0;
    let combo = this.data.combo && this.data.options.length > 0;
    this.data.combo || (element.size = this.data.options.length, this.data.multiSelect && (element.multiple = !0)), element.addEventListener("resetform", event => {
      const defaultFieldValue = this.data.defaultFieldValue;
      for (const option of element.options) option.selected = option.value === defaultFieldValue;
    });
    const fn = (arg, arg2) => {
      const textContent = arg2.replaceAll(" ", "\xA0");
      arg.textContent = textContent, textContent !== arg2 && arg.setAttribute("display-value", arg2);
    };
    for (const option of this.data.options) {
      const element2 = document.createElement("option");
      fn(element2, option.displayValue), element2.value = option.exportValue, value.value.includes(option.exportValue) && (element2.setAttribute("selected", !0), combo = !1), element.append(element2);
    }
    let value2 = null;
    if (combo) {
      const element2 = document.createElement("option");
      element2.value = " ", element2.setAttribute("hidden", !0), element2.setAttribute("selected", !0), element.prepend(element2), value2 = () => {
        element2.remove(), element.removeEventListener("input", value2), value2 = null;
      }, element.addEventListener("input", value2);
    }
    const fn2 = arg => {
      const value4 = arg ? "value" : "textContent",
        {
          options,
          multiple
        } = element;
      return multiple ? Array.prototype.filter.call(options, arg2 => arg2.selected).map(item => item[value4]) : options.selectedIndex === -1 ? null : options[options.selectedIndex][value4];
    };
    let value3 = fn2(!1);
    const fn3 = arg => {
      const options = arg.target.options;
      return Array.prototype.map.call(options, exportValue => ({
        displayValue: exportValue.getAttribute("display-value") || exportValue.textContent,
        exportValue: exportValue.value
      }));
    };
    return this.enableScripting && this.hasJSActions ? (element.addEventListener("updatefromsandbox", event => {
      const value4 = {
        value(arg) {
          value2?.();
          const detail = arg.detail.value,
            set2 = new Set(Array.isArray(detail) ? detail : [detail]);
          for (const option of element.options) option.selected = set2.has(option.value);
          annotationStorage.setValue(id, {
            value: fn2(!0)
          }), value3 = fn2(!1);
        },
        multipleSelection(arg) {
          element.multiple = !0;
        },
        remove(arg) {
          const options = element.options,
            remove = arg.detail.remove;
          options[remove].selected = !1, element.remove(remove), options.length > 0 && Array.prototype.findIndex.call(options, arg2 => arg2.selected) === -1 && (options[0].selected = !0), annotationStorage.setValue(id, {
            value: fn2(!0),
            items: fn3(arg)
          }), value3 = fn2(!1);
        },
        clear(arg) {
          for (; element.length !== 0;) element.remove(0);
          annotationStorage.setValue(id, {
            value: null,
            items: []
          }), value3 = fn2(!1);
        },
        insert(arg) {
          const {
              index,
              displayValue,
              exportValue
            } = arg.detail.insert,
            value5 = element.children[index],
            element2 = document.createElement("option");
          fn(element2, displayValue), element2.value = exportValue, value5 ? value5.before(element2) : element.append(element2), annotationStorage.setValue(id, {
            value: fn2(!0),
            items: fn3(arg)
          }), value3 = fn2(!1);
        },
        items(arg) {
          const {
            items
          } = arg.detail;
          for (; element.length !== 0;) element.remove(0);
          for (const item of items) {
            const {
                displayValue,
                exportValue
              } = item,
              element2 = document.createElement("option");
            fn(element2, displayValue), element2.value = exportValue, element.append(element2);
          }
          element.options.length > 0 && (element.options[0].selected = !0), annotationStorage.setValue(id, {
            value: fn2(!0),
            items: fn3(arg)
          }), value3 = fn2(!1);
        },
        indices(arg) {
          const set2 = new Set(arg.detail.indices);
          for (const option of arg.target.options) option.selected = set2.has(option.index);
          annotationStorage.setValue(id, {
            value: fn2(!0)
          }), value3 = fn2(!1);
        },
        editable(arg) {
          arg.target.disabled = !arg.detail.editable;
        }
      };
      this._dispatchEventFromSandbox(value4, event);
    }), element.addEventListener("input", event => {
      const changeEx = fn2(!0),
        change = fn2(!1);
      annotationStorage.setValue(id, {
        value: changeEx
      }), event.preventDefault(), this.linkService.eventBus?.dispatch("dispatcheventinsandbox", {
        source: this,
        detail: {
          id,
          name: "Keystroke",
          value: value3,
          change,
          changeEx,
          willCommit: !1,
          commitKey: 1,
          keyDown: !1
        }
      });
    }), this._setEventListeners(element, null, [["focus", "Focus"], ["blur", "Blur"], ["mousedown", "Mouse Down"], ["mouseenter", "Mouse Enter"], ["mouseleave", "Mouse Exit"], ["mouseup", "Mouse Up"], ["input", "Action"], ["input", "Validate"]], arg => arg.target.value)) : element.addEventListener("input", function (event) {
      annotationStorage.setValue(id, {
        value: fn2(!0)
      });
    }), this.data.combo && this._setTextStyle(element), this._setBackgroundColor(element), this._setDefaultPropertiesFromJS(element), this.container.append(element), this.container;
  }
}

class Class_ar extends Class_lt {
  constructor(arg) {
    const {
        data,
        elements,
        parent
      } = arg,
      value = !!parent._commentManager;
    if (super(arg, {
      isRenderable: !value && Class_lt._hasPopupData(data)
    }), this.elements = elements, value && Class_lt._hasPopupData(data)) {
      const popup = this.popup = this.#t();
      for (const element of elements) element.popup = popup;
    } else this.popup = null;
  }
  #t() {
    return new Class_Gh2({
      container: this.container,
      color: this.data.color,
      titleObj: this.data.titleObj,
      modificationDate: this.data.modificationDate || this.data.creationDate,
      contentsObj: this.data.contentsObj,
      richText: this.data.richText,
      rect: this.data.rect,
      parentRect: this.data.parentRect || null,
      parent: this.parent,
      elements: this.elements,
      open: this.data.open,
      commentManager: this.parent._commentManager
    });
  }
  render() {
    const {
      container
    } = this;
    container.classList.add("popupAnnotation"), container.role = "comment";
    const popup = this.popup = this.#t(),
      list = [];
    for (const element of this.elements) element.popup = popup, element.container.ariaHasPopup = "dialog", list.push(element.data.id), element.addHighlightArea();
    return this.container.setAttribute("aria-controls", list.map(item => `${pdfjsInternalIdText}${item}`).join(",")), this.container;
  }
}

class Class_Gh2 {
  #t = null;
  #e = this.#z.bind(this);
  #s = this.#T.bind(this);
  #i = this.#x.bind(this);
  #r = this.#$.bind(this);
  #n = null;
  #a = null;
  #o = null;
  #l = null;
  #c = null;
  #u = null;
  #h = null;
  #f = !1;
  #p = null;
  #m = null;
  #d = null;
  #g = null;
  #v = null;
  #y = null;
  #b = null;
  #w = null;
  #A = null;
  #S = null;
  #_ = !1;
  #E = null;
  #O = null;
  constructor({
    container,
    color,
    elements,
    titleObj,
    modificationDate,
    contentsObj,
    richText,
    parent,
    rect,
    parentRect,
    open,
    commentManager = null
  }) {
    this.#a = container, this.#A = titleObj, this.#o = contentsObj, this.#w = richText, this.#u = parent, this.#n = color, this.#b = rect, this.#h = parentRect, this.#c = elements, this.#t = commentManager, this.#E = elements[0], this.#l = PDFDateString.toDateObject(modificationDate), this.trigger = elements.flatMap(element => element.getElementsToTriggerPopup()), commentManager || (this.#P(), this.#a.hidden = !0, open && this.#$());
  }
  #P() {
    if (this.#m) return;
    this.#m = new AbortController();
    const {
      signal
    } = this.#m;
    for (const item of this.trigger) item.addEventListener("click", this.#r, {
      signal
    }), item.addEventListener("pointerenter", this.#i, {
      signal
    }), item.addEventListener("pointerleave", this.#s, {
      signal
    }), item.classList.add("popupTriggerArea");
    for (const item of this.#c) item.container?.addEventListener("keydown", this.#e, {
      signal
    });
  }
  #C() {
    const value = this.#c.find(item => item.hasCommentButton);
    value && (this.#v = value._normalizePoint(value.commentButtonPosition));
  }
  renderCommentButton() {
    if (this.#g) {
      this.#g.parentNode || this.#E.container.after(this.#g);
      return;
    }
    if (this.#v || this.#C(), !this.#v) return;
    const {
        signal
      } = this.#m = new AbortController(),
      hasOwnCommentButton = this.#E.hasOwnCommentButton,
      fn = () => {
        this.#t.toggleCommentPopup(this, !0, void 0, !hasOwnCommentButton);
      },
      fn2 = () => {
        this.#t.toggleCommentPopup(this, !1, !0, !hasOwnCommentButton);
      },
      fn3 = () => {
        this.#t.toggleCommentPopup(this, !1, !1);
      };
    if (hasOwnCommentButton) {
      this.#g = this.#E.container;
      for (const item of this.trigger) item.ariaHasPopup = "dialog", item.ariaControls = "commentPopup", item.addEventListener("keydown", this.#e, {
        signal
      }), item.addEventListener("click", fn, {
        signal
      }), item.addEventListener("pointerenter", fn2, {
        signal
      }), item.addEventListener("pointerleave", fn3, {
        signal
      }), item.classList.add("popupTriggerArea");
    } else {
      const value = this.#g = document.createElement("button");
      value.className = "annotationCommentButton";
      const container = this.#E.container;
      value.style.zIndex = parseInt(container.style.zIndex, 10) + 1, value.tabIndex = 0, value.ariaHasPopup = "dialog", value.ariaControls = "commentPopup", value.setAttribute("data-l10n-id", "pdfjs-show-comment-button"), this.#I(), this.#R(), value.addEventListener("keydown", this.#e, {
        signal
      }), value.addEventListener("click", fn, {
        signal
      }), value.addEventListener("pointerenter", fn2, {
        signal
      }), value.addEventListener("pointerleave", fn3, {
        signal
      }), container.after(value);
    }
  }
  #R() {
    if (this.#E.extraPopupElement && !this.#E.editor) return;
    this.#g || this.renderCommentButton();
    const [value, value2] = this.#v,
      {
        style
      } = this.#g;
    style.left = `calc(${value}%)`, style.top = `calc(${value2}% - var(--comment-button-dim))`;
  }
  #I() {
    this.#E.extraPopupElement || (this.#g || this.renderCommentButton(), this.#g.style.backgroundColor = this.commentButtonColor || "");
  }
  get commentButtonColor() {
    const {
      color,
      opacity
    } = this.#E.commentData;
    return color ? this.#u._commentManager.makeCommentColor(color, opacity) : null;
  }
  focusCommentButton() {
    setTimeout(() => {
      this.#g?.focus();
    }, 0);
  }
  getData() {
    const {
      richText,
      color,
      opacity,
      creationDate,
      modificationDate
    } = this.#E.commentData;
    return {
      contentsObj: {
        str: this.comment
      },
      richText,
      color,
      opacity,
      creationDate,
      modificationDate
    };
  }
  get elementBeforePopup() {
    return this.#g;
  }
  get comment() {
    return this.#O ||= this.#E.commentText, this.#O;
  }
  set comment(arg) {
    arg !== this.comment && (this.#E.commentText = this.#O = arg);
  }
  focus() {
    this.#E.container?.focus();
  }
  get parentBoundingClientRect() {
    return this.#E.layer.getBoundingClientRect();
  }
  setCommentButtonStates({
    selected,
    hasPopup
  }) {
    this.#g && (this.#g.classList.toggle("selected", selected), this.#g.ariaExpanded = hasPopup);
  }
  setSelectedCommentButton(arg) {
    this.#g.classList.toggle("selected", arg);
  }
  get commentPopupPosition() {
    if (this.#y) return this.#y;
    const {
        x: value,
        y: value2,
        height
      } = this.#g.getBoundingClientRect(),
      {
        x: value3,
        y: value4,
        width,
        height: height2
      } = this.#E.layer.getBoundingClientRect();
    return [(value - value3) / width, (value2 + height - value4) / height2];
  }
  set commentPopupPosition(arg) {
    this.#y = arg;
  }
  hasDefaultPopupPosition() {
    return this.#y === null;
  }
  get commentButtonPosition() {
    return this.#v;
  }
  get commentButtonWidth() {
    return this.#g.getBoundingClientRect().width / this.parentBoundingClientRect.width;
  }
  editComment(arg) {
    const [value, value2] = this.#y || this.commentButtonPosition.map(item => item / 100),
      parentBoundingClientRect = this.parentBoundingClientRect,
      {
        x: value3,
        y: value4,
        width,
        height
      } = parentBoundingClientRect;
    this.#t.showDialog(null, this, value3 + value * width, value4 + value2 * height, {
      ...arg,
      parentDimensions: parentBoundingClientRect
    });
  }
  render() {
    if (this.#p) return;
    const value = this.#p = document.createElement("div");
    if (value.className = "popup", this.#n) {
      const value2 = value.style.outlineColor = Util.makeHexColor(...this.#n);
      value.style.backgroundColor = `color-mix(in srgb, ${value2} 30%, white)`;
    }
    const element = document.createElement("span");
    if (element.className = "header", this.#A?.str) {
      const element2 = document.createElement("span");
      element2.className = "title", element.append(element2), {
        dir: element2.dir,
        str: element2.textContent
      } = this.#A;
    }
    if (value.append(element), this.#l) {
      const element2 = document.createElement("time");
      element2.className = "popupDate", element2.setAttribute("data-l10n-id", "pdfjs-annotation-date-time-string"), element2.setAttribute("data-l10n-args", JSON.stringify({
        dateObj: this.#l.valueOf()
      })), element2.dateTime = this.#l.toISOString(), element.append(element2);
    }
    renderRichText({
      html: this.#M || this.#o.str,
      dir: this.#o?.dir,
      className: "popupContent"
    }, value), this.#a.append(value);
  }
  get #M() {
    const value = this.#w,
      value2 = this.#o;
    return value?.str && (!value2?.str || value2.str === value.str) && this.#w.html || null;
  }
  get #D() {
    return this.#M?.attributes?.style?.fontSize || 0;
  }
  get #F() {
    return this.#M?.attributes?.style?.color || null;
  }
  #B(str) {
    const children = [],
      value = {
        str,
        html: {
          name: "div",
          attributes: {
            dir: "auto"
          },
          children: [{
            name: "p",
            children
          }]
        }
      },
      attributes = {
        style: {
          color: this.#F,
          fontSize: this.#D ? `calc(${this.#D}px * var(--total-scale-factor))` : ""
        }
      };
    for (const value2 of str.split(`
`)) children.push({
      name: "span",
      value: value2,
      attributes
    });
    return value;
  }
  #z(arg) {
    arg.altKey || arg.shiftKey || arg.ctrlKey || arg.metaKey || (arg.key === "Enter" || arg.key === "Escape" && this.#f) && this.#$();
  }
  updateEdited({
    rect,
    popup,
    deleted
  }) {
    if (this.#t) {
      deleted ? (this.remove(), this.#O = null) : popup && (popup.deleted ? this.remove() : (this.#I(), this.#O = popup.text)), rect && (this.#v = null, this.#C(), this.#R());
      return;
    }
    if (deleted || popup?.deleted) {
      this.remove();
      return;
    }
    this.#P(), this.#S ||= {
      contentsObj: this.#o,
      richText: this.#w
    }, rect && (this.#d = null), popup && popup.text && (this.#w = this.#B(popup.text), this.#l = PDFDateString.toDateObject(popup.date), this.#o = null), this.#p?.remove(), this.#p = null;
  }
  resetEdited() {
    this.#S && ({
      contentsObj: this.#o,
      richText: this.#w
    } = this.#S, this.#S = null, this.#p?.remove(), this.#p = null, this.#d = null);
  }
  remove() {
    if (this.#m?.abort(), this.#m = null, this.#p?.remove(), this.#p = null, this.#_ = !1, this.#f = !1, this.#g?.remove(), this.#g = null, this.trigger) for (const item of this.trigger) item.classList.remove("popupTriggerArea");
  }
  #U() {
    if (this.#d !== null) return;
    const {
      page: {
        view
      },
      viewport: {
        rawDims: {
          pageWidth,
          pageHeight,
          pageX,
          pageY
        }
      }
    } = this.#u;
    let value = !!this.#h,
      rect = value ? this.#h : this.#b;
    for (const item of this.#c) if (!rect || Util.intersect(item.data.rect, rect) !== null) {
      rect = item.data.rect, value = !0;
      break;
    }
    const value2 = Util.normalizeRect([rect[0], view[3] - rect[1] + view[1], rect[2], view[3] - rect[3] + view[1]]),
      value3 = value ? rect[2] - rect[0] + 5 : 0,
      value4 = value2[0] + value3,
      value5 = value2[1];
    this.#d = [100 * (value4 - pageX) / pageWidth, 100 * (value5 - pageY) / pageHeight];
    const {
      style
    } = this.#a;
    style.left = `${this.#d[0]}%`, style.top = `${this.#d[1]}%`;
  }
  #$() {
    if (this.#t) {
      this.#t.toggleCommentPopup(this, !1);
      return;
    }
    this.#f = !this.#f, this.#f ? (this.#x(), this.#a.addEventListener("click", this.#r), this.#a.addEventListener("keydown", this.#e)) : (this.#T(), this.#a.removeEventListener("click", this.#r), this.#a.removeEventListener("keydown", this.#e));
  }
  #x() {
    this.#p || this.render(), this.isVisible ? this.#f && this.#a.classList.add("focused") : (this.#U(), this.#a.hidden = !1, this.#a.style.zIndex = parseInt(this.#a.style.zIndex, 10) + 1e3);
  }
  #T() {
    this.#a.classList.remove("focused"), !(this.#f || !this.isVisible) && (this.#a.hidden = !0, this.#a.style.zIndex = parseInt(this.#a.style.zIndex, 10) - 1e3);
  }
  forceHide() {
    this.#_ = this.isVisible, this.#_ && (this.#a.hidden = !0);
  }
  maybeShow() {
    this.#t || (this.#P(), this.#_ && (this.#p || this.#x(), this.#_ = !1, this.#a.hidden = !1));
  }
  get isVisible() {
    return !this.#t && this.#a.hidden === !1;
  }
}

class Class_Da extends Class_lt {
  constructor(arg) {
    super(arg, {
      isRenderable: !0,
      ignoreBorder: !0
    }), this.textContent = arg.data.textContent, this.textPosition = arg.data.textPosition, this.annotationEditorType = AnnotationEditorType.FREETEXT;
  }
  render() {
    if (this.container.classList.add("freeTextAnnotation"), this.textContent) {
      const value = this.contentElement = document.createElement("div");
      value.classList.add("annotationTextContent"), value.setAttribute("role", "comment");
      for (const textContent of this.textContent) {
        const element = document.createElement("span");
        element.textContent = textContent, value.append(element);
      }
      this.container.append(value);
    }
    return !this.data.popupRef && this.hasPopupData && (this.hasOwnCommentButton = !0, this._createPopup()), this._editOnDoubleClick(), this.container;
  }
}

class Class_Wh2 extends Class_lt {
  #t = null;
  constructor(arg) {
    super(arg, {
      isRenderable: !0,
      ignoreBorder: !0
    });
  }
  render() {
    this.container.classList.add("lineAnnotation");
    const {
        data,
        width,
        height
      } = this,
      _svgFactory = Class_lt._svgFactory,
      value = _svgFactory.create(width, height, !0),
      value2 = this.#t = _svgFactory.createElement("svg:line");
    return value2.setAttribute("x1", data.rect[2] - data.lineCoordinates[0]), value2.setAttribute("y1", data.rect[3] - data.lineCoordinates[1]), value2.setAttribute("x2", data.rect[2] - data.lineCoordinates[2]), value2.setAttribute("y2", data.rect[3] - data.lineCoordinates[3]), value2.setAttribute("stroke-width", data.borderStyle.width || 1), value2.setAttribute("stroke", "transparent"), value2.setAttribute("fill", "transparent"), value.append(value2), this.container.append(value), !data.popupRef && this.hasPopupData && (this.hasOwnCommentButton = !0, this._createPopup()), this.container;
  }
  getElementsToTriggerPopup() {
    return this.#t;
  }
  addHighlightArea() {
    this.container.classList.add("highlightArea");
  }
}

class Class_zh extends Class_lt {
  #t = null;
  constructor(arg) {
    super(arg, {
      isRenderable: !0,
      ignoreBorder: !0
    });
  }
  render() {
    this.container.classList.add("squareAnnotation");
    const {
        data,
        width,
        height
      } = this,
      _svgFactory = Class_lt._svgFactory,
      value = _svgFactory.create(width, height, !0),
      width2 = data.borderStyle.width,
      value2 = this.#t = _svgFactory.createElement("svg:rect");
    return value2.setAttribute("x", width2 / 2), value2.setAttribute("y", width2 / 2), value2.setAttribute("width", width - width2), value2.setAttribute("height", height - width2), value2.setAttribute("stroke-width", width2 || 1), value2.setAttribute("stroke", "transparent"), value2.setAttribute("fill", "transparent"), value.append(value2), this.container.append(value), !data.popupRef && this.hasPopupData && (this.hasOwnCommentButton = !0, this._createPopup()), this.container;
  }
  getElementsToTriggerPopup() {
    return this.#t;
  }
  addHighlightArea() {
    this.container.classList.add("highlightArea");
  }
}

class Class_Vh2 extends Class_lt {
  #t = null;
  constructor(arg) {
    super(arg, {
      isRenderable: !0,
      ignoreBorder: !0
    });
  }
  render() {
    this.container.classList.add("circleAnnotation");
    const {
        data,
        width,
        height
      } = this,
      _svgFactory = Class_lt._svgFactory,
      value = _svgFactory.create(width, height, !0),
      width2 = data.borderStyle.width,
      value2 = this.#t = _svgFactory.createElement("svg:ellipse");
    return value2.setAttribute("cx", width / 2), value2.setAttribute("cy", height / 2), value2.setAttribute("rx", width / 2 - width2 / 2), value2.setAttribute("ry", height / 2 - width2 / 2), value2.setAttribute("stroke-width", width2 || 1), value2.setAttribute("stroke", "transparent"), value2.setAttribute("fill", "transparent"), value.append(value2), this.container.append(value), !data.popupRef && this.hasPopupData && (this.hasOwnCommentButton = !0, this._createPopup()), this.container;
  }
  getElementsToTriggerPopup() {
    return this.#t;
  }
  addHighlightArea() {
    this.container.classList.add("highlightArea");
  }
}

class Class_Na extends Class_lt {
  #t = null;
  constructor(arg) {
    super(arg, {
      isRenderable: !0,
      ignoreBorder: !0
    }), this.containerClassName = "polylineAnnotation", this.svgElementName = "svg:polyline";
  }
  render() {
    this.container.classList.add(this.containerClassName);
    const {
      data: {
        rect,
        vertices,
        borderStyle,
        popupRef
      },
      width,
      height
    } = this;
    if (!vertices) return this.container;
    const _svgFactory = Class_lt._svgFactory,
      value = _svgFactory.create(width, height, !0);
    let list = [];
    for (let count = 0, length = vertices.length; count < length; count += 2) {
      const value3 = vertices[count] - rect[0],
        value4 = rect[3] - vertices[count + 1];
      list.push(`${value3},${value4}`);
    }
    list = list.join(" ");
    const value2 = this.#t = _svgFactory.createElement(this.svgElementName);
    return value2.setAttribute("points", list), value2.setAttribute("stroke-width", borderStyle.width || 1), value2.setAttribute("stroke", "transparent"), value2.setAttribute("fill", "transparent"), value.append(value2), this.container.append(value), !popupRef && this.hasPopupData && (this.hasOwnCommentButton = !0, this._createPopup()), this.container;
  }
  getElementsToTriggerPopup() {
    return this.#t;
  }
  addHighlightArea() {
    this.container.classList.add("highlightArea");
  }
}

class Class_Xh extends Class_Na {
  constructor(arg) {
    super(arg), this.containerClassName = "polygonAnnotation", this.svgElementName = "svg:polygon";
  }
}

class Class_Yh2 extends Class_lt {
  constructor(arg) {
    super(arg, {
      isRenderable: !0,
      ignoreBorder: !0
    });
  }
  render() {
    return this.container.classList.add("caretAnnotation"), !this.data.popupRef && this.hasPopupData && (this.hasOwnCommentButton = !0, this._createPopup()), this.container;
  }
}

class Class_Br extends Class_lt {
  #t = null;
  #e = [];
  constructor(arg) {
    super(arg, {
      isRenderable: !0,
      ignoreBorder: !0
    }), this.containerClassName = "inkAnnotation", this.svgElementName = "svg:polyline", this.annotationEditorType = this.data.it === "InkHighlight" ? AnnotationEditorType.HIGHLIGHT : AnnotationEditorType.INK;
  }
  #s(arg, arg2) {
    switch (arg) {
      case 90:
        return {
          transform: `rotate(90) translate(${-arg2[0]},${arg2[1]}) scale(1,-1)`,
          width: arg2[3] - arg2[1],
          height: arg2[2] - arg2[0]
        };
      case 180:
        return {
          transform: `rotate(180) translate(${-arg2[2]},${arg2[1]}) scale(1,-1)`,
          width: arg2[2] - arg2[0],
          height: arg2[3] - arg2[1]
        };
      case 270:
        return {
          transform: `rotate(270) translate(${-arg2[2]},${arg2[3]}) scale(1,-1)`,
          width: arg2[3] - arg2[1],
          height: arg2[2] - arg2[0]
        };
      default:
        return {
          transform: `translate(${-arg2[0]},${arg2[3]}) scale(1,-1)`,
          width: arg2[2] - arg2[0],
          height: arg2[3] - arg2[1]
        };
    }
  }
  render() {
    this.container.classList.add(this.containerClassName);
    const {
        data: {
          rect,
          rotation,
          inkLists,
          borderStyle,
          popupRef
        }
      } = this,
      {
        transform,
        width,
        height
      } = this.#s(rotation, rect),
      _svgFactory = Class_lt._svgFactory,
      value = _svgFactory.create(width, height, !0),
      value2 = this.#t = _svgFactory.createElement("svg:g");
    value.append(value2), value2.setAttribute("stroke-width", borderStyle.width || 1), value2.setAttribute("stroke-linecap", "round"), value2.setAttribute("stroke-linejoin", "round"), value2.setAttribute("stroke-miterlimit", 10), value2.setAttribute("stroke", "transparent"), value2.setAttribute("fill", "transparent"), value2.setAttribute("transform", transform);
    for (const inkList of inkLists) {
      const element = _svgFactory.createElement(this.svgElementName);
      this.#e.push(element), element.setAttribute("points", inkList.join(",")), value2.append(element);
    }
    return !popupRef && this.hasPopupData && (this.hasOwnCommentButton = !0, this._createPopup()), this.container.append(value), this._editOnDoubleClick(), this.container;
  }
  updateEdited(arg) {
    super.updateEdited(arg);
    const {
        thickness,
        points,
        rect
      } = arg,
      value = this.#t;
    if (thickness >= 0 && value.setAttribute("stroke-width", thickness || 1), points) for (let count = 0, length = this.#e.length; count < length; count++) this.#e[count].setAttribute("points", points[count].join(","));
    if (rect) {
      const {
        transform,
        width,
        height
      } = this.#s(this.data.rotation, rect);
      value.parentElement.setAttribute("viewBox", `0 0 ${width} ${height}`), value.setAttribute("transform", transform);
    }
  }
  getElementsToTriggerPopup() {
    return this.#e;
  }
  addHighlightArea() {
    this.container.classList.add("highlightArea");
  }
}

class Class_La extends Class_lt {
  constructor(arg) {
    super(arg, {
      isRenderable: !0,
      ignoreBorder: !0,
      createQuadrilaterals: !0
    }), this.annotationEditorType = AnnotationEditorType.HIGHLIGHT;
  }
  render() {
    const {
      data: {
        overlaidText,
        popupRef
      }
    } = this;
    if (!popupRef && this.hasPopupData && (this.hasOwnCommentButton = !0, this._createPopup()), this.container.classList.add("highlightAnnotation"), this._editOnDoubleClick(), overlaidText) {
      const element = document.createElement("mark");
      element.classList.add("overlaidText"), element.textContent = overlaidText, this.container.append(element);
    }
    return this.container;
  }
}

class Class_Kh extends Class_lt {
  constructor(arg) {
    super(arg, {
      isRenderable: !0,
      ignoreBorder: !0,
      createQuadrilaterals: !0
    });
  }
  render() {
    const {
      data: {
        overlaidText,
        popupRef
      }
    } = this;
    if (!popupRef && this.hasPopupData && (this.hasOwnCommentButton = !0, this._createPopup()), this.container.classList.add("underlineAnnotation"), overlaidText) {
      const element = document.createElement("u");
      element.classList.add("overlaidText"), element.textContent = overlaidText, this.container.append(element);
    }
    return this.container;
  }
}

class Class_qh extends Class_lt {
  constructor(arg) {
    super(arg, {
      isRenderable: !0,
      ignoreBorder: !0,
      createQuadrilaterals: !0
    });
  }
  render() {
    const {
      data: {
        overlaidText,
        popupRef
      }
    } = this;
    if (!popupRef && this.hasPopupData && (this.hasOwnCommentButton = !0, this._createPopup()), this.container.classList.add("squigglyAnnotation"), overlaidText) {
      const element = document.createElement("u");
      element.classList.add("overlaidText"), element.textContent = overlaidText, this.container.append(element);
    }
    return this.container;
  }
}

class Class_Jh2 extends Class_lt {
  constructor(arg) {
    super(arg, {
      isRenderable: !0,
      ignoreBorder: !0,
      createQuadrilaterals: !0
    });
  }
  render() {
    const {
      data: {
        overlaidText,
        popupRef
      }
    } = this;
    if (!popupRef && this.hasPopupData && (this.hasOwnCommentButton = !0, this._createPopup()), this.container.classList.add("strikeoutAnnotation"), overlaidText) {
      const element = document.createElement("s");
      element.classList.add("overlaidText"), element.textContent = overlaidText, this.container.append(element);
    }
    return this.container;
  }
}

class Class_Ba extends Class_lt {
  constructor(arg) {
    super(arg, {
      isRenderable: !0,
      ignoreBorder: !0
    }), this.annotationEditorType = AnnotationEditorType.STAMP;
  }
  render() {
    return this.container.classList.add("stampAnnotation"), this.container.setAttribute("role", "img"), !this.data.popupRef && this.hasPopupData && (this.hasOwnCommentButton = !0, this._createPopup()), this._editOnDoubleClick(), this.container;
  }
}

class Class_Qh2 extends Class_lt {
  #t = null;
  constructor(arg) {
    super(arg, {
      isRenderable: !0
    });
    const {
      fileId,
      file
    } = this.data;
    this.filename = file.filename, this.content = file.content, this.fileId = fileId, this.linkService.eventBus?.dispatch("fileattachmentannotation", {
      source: this,
      attachmentId: this.fileId,
      ...file
    });
  }
  render() {
    this.container.classList.add("fileAttachmentAnnotation");
    const {
      container,
      data
    } = this;
    let element;
    data.hasAppearance || data.fillAlpha === 0 ? element = document.createElement("div") : (element = document.createElement("img"), element.src = `${this.imageResourcesPath}annotation-${/paperclip/i.test(data.name) ? "paperclip" : "pushpin"}.svg`, data.fillAlpha && data.fillAlpha < 1 && (element.style = `filter: opacity(${Math.round(data.fillAlpha * 100)}%);`)), element.addEventListener("dblclick", this.#e.bind(this)), this.#t = element;
    const {
      isMac
    } = FeatureTest.platform;
    return container.addEventListener("keydown", event => {
      event.key === "Enter" && (isMac ? event.metaKey : event.ctrlKey) && this.#e();
    }), !data.popupRef && this.hasPopupData ? (this.hasOwnCommentButton = !0, this._createPopup()) : element.classList.add("popupTriggerArea"), container.append(element), container;
  }
  getElementsToTriggerPopup() {
    return this.#t;
  }
  addHighlightArea() {
    this.container.classList.add("highlightArea");
  }
  async #e() {
    const {
        fileId,
        filename,
        content
      } = this,
      value = (await this.linkService.getAttachmentContent(fileId)) || content;
    value && this.downloadManager?.openOrDownloadData(value, filename);
  }
}

class Class_Ua extends Class_lt {
  #t = new AbortController();
  #e = null;
  #s = null;
  constructor(arg) {
    super(arg, {
      isRenderable: !!arg.data.richMedia
    });
  }
  render() {
    this.container.classList.add("mediaAnnotation");
    const {
        filename
      } = this.data.richMedia,
      element = document.createElement("button");
    return element.className = "mediaPlayButton", element.type = "button", element.title = element.ariaLabel = filename, element.addEventListener("click", () => this.#i(element), {
      signal: this.#t.signal
    }), this.container.append(element), this.container;
  }
  async #i(arg) {
    const {
      fileId,
      filename,
      contentType
    } = this.data.richMedia;
    arg.disabled = !0;
    let attachmentContent;
    try {
      attachmentContent = await this.linkService.getAttachmentContent(fileId);
    } catch {
      return;
    } finally {
      arg.disabled = !1;
    }
    if (!attachmentContent || !arg.isConnected) return;
    const {
        signal
      } = this.#t,
      blob = new Blob([attachmentContent], {
        type: contentType
      });
    if (!/^(?:video|audio)\//.test(blob.type)) return;
    const objectURL = URL.createObjectURL(blob);
    this.#e = objectURL;
    const value = blob.type.startsWith("audio/"),
      element = document.createElement(value ? "audio" : "video");
    if (this.#s = element, element.className = "mediaContent", this._setBackgroundColor(element), element.src = objectURL, element.title = filename, element.controls = !0, element.autoplay = !0, element.tabIndex = 0, value) {
      let value2 = !1,
        value3 = !1;
      const fn = () => {
        element.controls = value2 || value3;
      };
      this.container.addEventListener("pointerenter", () => {
        value2 = !0, fn();
      }, {
        signal
      }), this.container.addEventListener("pointerleave", () => {
        value2 = !1, fn();
      }, {
        signal
      }), this.container.addEventListener("focusin", () => {
        value3 = !0, fn();
      }, {
        signal
      }), this.container.addEventListener("focusout", () => {
        value3 = !1, fn();
      }, {
        signal
      });
    }
    element.addEventListener("emptied", () => this.#r(objectURL), {
      once: !0,
      signal
    }), arg.replaceWith(element), element.play().catch(() => {});
  }
  #r(arg = this.#e) {
    arg && arg === this.#e && (URL.revokeObjectURL(arg), this.#e = null);
  }
  destroy() {
    this.#t.abort(), this.#s && (this.#s.pause(), this.#s.removeAttribute("src"), this.#s.load(), this.#s = null), this.#r();
  }
}

export class AnnotationLayer {
  #t = null;
  #e = null;
  #s = null;
  #i = new Map();
  #r = null;
  #n = null;
  #a = [];
  #o = !1;
  zIndex = 0;
  constructor({
    div,
    accessibilityManager,
    annotationCanvasMap,
    annotationEditorUIManager,
    page,
    viewport,
    structTreeLayer,
    commentManager,
    linkService,
    annotationStorage
  }) {
    this.div = div, this.#t = accessibilityManager, this.#e = annotationCanvasMap, this.#r = structTreeLayer || null, this.#n = linkService || null, this.#s = annotationStorage || new Class_Or(), this.page = page, this.viewport = viewport, this._annotationEditorUIManager = annotationEditorUIManager, this._commentManager = commentManager || null;
  }
  hasEditableAnnotations() {
    return this.#i.size > 0;
  }
  async render(arg) {
    const {
        annotations,
        optionalContentConfig
      } = arg,
      div = this.div;
    setLayerDimensions(div, this.viewport);
    const map2 = new Map(),
      list = [],
      value = {
        data: null,
        layer: div,
        linkService: this.#n,
        downloadManager: arg.downloadManager,
        imageResourcesPath: arg.imageResourcesPath || "",
        renderForms: arg.renderForms !== !1,
        annotationStorage: this.#s,
        enableComment: arg.enableComment === !0,
        enableAnnotationEditing: arg.enableAnnotationEditing !== !1,
        enableScripting: arg.enableScripting === !0,
        hasJSActions: arg.hasJSActions,
        fieldObjects: arg.fieldObjects,
        parent: this,
        elements: null
      };
    for (const data of annotations) {
      if (data.noHTML) continue;
      const value2 = data.annotationType === AnnotationType.POPUP;
      if (value2) {
        const elements = map2.get(data.id);
        if (!elements) continue;
        if (!this._commentManager) {
          list.push(data);
          continue;
        }
        value.elements = elements;
      } else if (data.rect[2] === data.rect[0] || data.rect[3] === data.rect[1]) continue;
      value.data = data;
      const value3 = Class_Vi.create(value);
      if (!value3.isRenderable) continue;
      value2 || (this.#a.push(value3), data.popupRef && map2.getOrInsertComputed(data.popupRef, makeArr).push(value3));
      const value4 = value3.render();
      data.hidden && (value4.style.visibility = "hidden"), value3.updateOC(optionalContentConfig), value3._isEditable && (this.#i.set(value3.data.id, value3), this._annotationEditorUIManager?.renderAnnotationElement(value3));
    }
    await this.#l();
    for (const data of list) {
      const value2 = value.elements = map2.get(data.id);
      value.data = data;
      const value3 = Class_Vi.create(value);
      if (!value3.isRenderable) continue;
      const value4 = value3.render();
      value3.contentElement.id = `${pdfjsInternalIdText}${data.id}`, data.hidden && (value4.style.visibility = "hidden"), value2.at(-1).container.after(value4);
    }
    this.#c();
  }
  async #l() {
    if (this.#a.length === 0) return;
    this.div.replaceChildren();
    const list = [];
    if (!this.#o) {
      this.#o = !0;
      for (const {
        contentElement,
        data: {
          hidden,
          id,
          oc
        }
      } of this.#a) {
        const value = contentElement.id = `${pdfjsInternalIdText}${id}`,
          enableLinkOwnership = contentElement.localName === "a" && !hidden && !oc;
        list.push(this.#r?.getAriaAttributes(value, {
          enableLinkOwnership
        }).then(arg => {
          if (arg) for (const [item, item2] of arg) contentElement.setAttribute(item, item2);
        }));
      }
    }
    this.#a.sort(({
      data: {
        rect: [arg, arg2, arg3, arg4]
      }
    }, {
      data: {
        rect: [arg5, arg6, arg7, arg8]
      }
    }) => {
      if (arg === arg3 && arg2 === arg4) return 1;
      if (arg5 === arg7 && arg6 === arg8) return -1;
      const value = arg4,
        value2 = arg2,
        value3 = (arg2 + arg4) / 2,
        value4 = arg8,
        value5 = arg6,
        value6 = (arg6 + arg8) / 2;
      if (value3 >= value4 && value6 <= value2) return -1;
      if (value6 >= value && value3 <= value5) return 1;
      const value7 = (arg + arg3) / 2,
        value8 = (arg5 + arg7) / 2;
      return value7 - value8;
    });
    const documentFragment = document.createDocumentFragment();
    for (const item of this.#a) documentFragment.append(item.container), this._commentManager ? (item.extraPopupElement?.popup || item.popup)?.renderCommentButton() : item.extraPopupElement && documentFragment.append(item.extraPopupElement.render());
    if (this.div.append(documentFragment), await Promise.all(list), this.#t) {
      const value = await this.#r?.getAnnotationIds();
      for (const {
        contentElement
      } of this.#a) value?.has(contentElement.id) || this.#t.addPointerInTextLayer(contentElement, !1);
    }
  }
  async addLinkAnnotations(arg) {
    const value = {
      data: null,
      layer: this.div,
      linkService: this.#n,
      parent: this
    };
    for (const data of arg) {
      data.borderStyle ||= AnnotationLayer._defaultBorderStyle, value.data = data;
      const value2 = Class_Vi.create(value);
      value2.isRenderable && (value2.render(), value2.contentElement.id = `${pdfjsInternalIdText}${data.id}`, this.#a.push(value2));
    }
    await this.#l();
  }
  update({
    viewport,
    optionalContentConfig
  }) {
    const div = this.div;
    this.viewport = viewport, setLayerDimensions(div, {
      rotation: viewport.rotation
    });
    for (const item of this.#a) item.updateOC(optionalContentConfig);
    this.#c(), div.hidden = !1;
  }
  destroy() {
    for (const item of this.#a) item.destroy?.(), this.#t?.removePointerInTextLayer(item.contentElement);
    this.#a.length = 0, this.#i.clear(), this.div.replaceChildren();
  }
  #c() {
    if (!this.#e) return;
    const div = this.div;
    for (const [item, canvas] of this.#e) {
      const element = div.querySelector(`[data-annotation-id="${item}"]`);
      if (!element) continue;
      if (Array.isArray(canvas)) for (const canva of canvas) canva.className = "annotationContent", canva.ariaHidden = !0;else canvas.className = "annotationContent", canvas.ariaHidden = !0;
      const list = [];
      for (const item2 of element.children) item2.nodeName === "CANVAS" && list.push(item2);
      for (const item2 of list) item2.remove();
      const value = Array.isArray(canvas) ? canvas[0] : canvas,
        {
          firstChild
        } = element;
      if (firstChild ? firstChild.classList.contains("annotationContent") ? firstChild.after(value) : firstChild.before(value) : element.append(value), Array.isArray(canvas)) {
        let value3 = value;
        for (let count = 1, length = canvas.length; count < length; count++) value3.after(canvas[count]), value3 = canvas[count];
      }
      this.#e.delete(item);
      const value2 = this.#i.get(item);
      value2 && (value2._hasNoCanvas ? (this._annotationEditorUIManager?.setMissingCanvas(item, element.id, canvas), value2._hasNoCanvas = !1) : value2.canvas = canvas);
    }
  }
  refreshCanvases() {
    this.#c();
  }
  getEditableAnnotations() {
    return this.#i.values();
  }
  getEditableAnnotation(arg) {
    return this.#i.get(arg);
  }
  addFakeAnnotation(editor) {
    const {
        div
      } = this,
      {
        id,
        rotation
      } = editor,
      value = new Class_Dh2({
        data: {
          id,
          rect: editor.getPDFRect(),
          rotation
        },
        editor,
        layer: div,
        parent: this,
        enableComment: !!this._commentManager,
        linkService: this.#n,
        annotationStorage: this.#s
      });
    return value.render(), value.contentElement.id = `${pdfjsInternalIdText}${id}`, value.createOrUpdatePopup(), this.#a.push(value), value;
  }
  removeAnnotation(arg) {
    const index = this.#a.findIndex(item => item.data.id === arg);
    if (index < 0) return;
    const [value] = this.#a.splice(index, 1);
    this.#t?.removePointerInTextLayer(value.contentElement);
  }
  updateFakeAnnotations(arg) {
    if (arg.length !== 0) {
      for (const item of arg) item.updateFakeAnnotationElement(this);
      this.#l();
    }
  }
  togglePointerEvents(arg = !1) {
    this.div.classList.toggle("disabled", !arg);
  }
  static get _defaultBorderStyle() {
    return shadow(this, "_defaultBorderStyle", Object.freeze({
      width: 1,
      rawWidth: 1,
      style: const_es.SOLID,
      dashArray: [3],
      horizontalCornerRadius: 0,
      verticalCornerRadius: 0
    }));
  }
}

const const_Ss = /\r\n?|\n/g;

class Class_It extends Class_H {
  #t = "";
  #e = `${this.id}-editor`;
  #s = null;
  #i;
  _colorPicker = null;
  static _freeTextDefaultContent = "";
  static _internalPadding = 0;
  static _defaultColor = null;
  static _defaultFontSize = 10;
  static get _keyboardManager() {
    const prototype = Class_It.prototype,
      checker = arg => arg.isEmpty(),
      TRANSLATE_SMALL = AnnotationEditorUIManager.TRANSLATE_SMALL,
      TRANSLATE_BIG = AnnotationEditorUIManager.TRANSLATE_BIG;
    return shadow(this, "_keyboardManager", new Class_Kt([[["ctrl+s", "mac+meta+s", "ctrl+p", "mac+meta+p"], prototype.commitOrRemove, {
      bubbles: !0
    }], [["ctrl+Enter", "mac+meta+Enter"], prototype.commitOrRemove], [["Escape"], prototype.commitOrRemove], [["ArrowLeft"], prototype._translateEmpty, {
      args: [-TRANSLATE_SMALL, 0],
      checker
    }], [["ctrl+ArrowLeft", "mac+shift+ArrowLeft"], prototype._translateEmpty, {
      args: [-TRANSLATE_BIG, 0],
      checker
    }], [["ArrowRight"], prototype._translateEmpty, {
      args: [TRANSLATE_SMALL, 0],
      checker
    }], [["ctrl+ArrowRight", "mac+shift+ArrowRight"], prototype._translateEmpty, {
      args: [TRANSLATE_BIG, 0],
      checker
    }], [["ArrowUp"], prototype._translateEmpty, {
      args: [0, -TRANSLATE_SMALL],
      checker
    }], [["ctrl+ArrowUp", "mac+shift+ArrowUp"], prototype._translateEmpty, {
      args: [0, -TRANSLATE_BIG],
      checker
    }], [["ArrowDown"], prototype._translateEmpty, {
      args: [0, TRANSLATE_SMALL],
      checker
    }], [["ctrl+ArrowDown", "mac+shift+ArrowDown"], prototype._translateEmpty, {
      args: [0, TRANSLATE_BIG],
      checker
    }]]));
  }
  static _type = "freetext";
  static _editorType = AnnotationEditorType.FREETEXT;
  constructor(arg) {
    super({
      ...arg,
      name: "freeTextEditor"
    }), this.color = arg.color || Class_It._defaultColor || Class_H._defaultLineColor, this.#i = arg.fontSize || Class_It._defaultFontSize, this.annotationElementId || this._uiManager.a11yAlert(Class_H._l10nAlert.freetext), this.canAddComment = !1;
  }
  static initialize(arg, arg2) {
    Class_H.initialize(arg, arg2);
    const value = getComputedStyle(document.documentElement);
    this._internalPadding = parseFloat(value.getPropertyValue("--freetext-padding"));
  }
  static updateDefaultParams(arg, _defaultFontSize) {
    switch (arg) {
      case AnnotationEditorParamsType.FREETEXT_SIZE:
        Class_It._defaultFontSize = _defaultFontSize;
        break;
      case AnnotationEditorParamsType.FREETEXT_COLOR:
        Class_It._defaultColor = _defaultFontSize;
        break;
    }
  }
  updateParams(arg, arg2) {
    switch (arg) {
      case AnnotationEditorParamsType.FREETEXT_SIZE:
        this.#r(arg2);
        break;
      case AnnotationEditorParamsType.FREETEXT_COLOR:
        this.#n(arg2);
        break;
    }
  }
  static get defaultPropertiesToUpdate() {
    return [[AnnotationEditorParamsType.FREETEXT_SIZE, Class_It._defaultFontSize], [AnnotationEditorParamsType.FREETEXT_COLOR, Class_It._defaultColor || Class_H._defaultLineColor]];
  }
  get propertiesToUpdate() {
    return [[AnnotationEditorParamsType.FREETEXT_SIZE, this.#i], [AnnotationEditorParamsType.FREETEXT_COLOR, this.color]];
  }
  get toolbarButtons() {
    return this._colorPicker ||= new Class_Cs(this), [["colorPicker", this._colorPicker]];
  }
  get colorType() {
    return AnnotationEditorParamsType.FREETEXT_COLOR;
  }
  #r(arg) {
    const fn = arg2 => {
        this.editorDiv.style.fontSize = `calc(${arg2}px * var(--total-scale-factor))`, this.translate(0, -(arg2 - this.#i) * this.parentScale), this.#i = arg2, this.#o();
      },
      value = this.#i;
    this.addCommands({
      cmd: fn.bind(this, arg),
      undo: fn.bind(this, value),
      post: this._uiManager.updateUI.bind(this._uiManager, this),
      mustExec: !0,
      type: AnnotationEditorParamsType.FREETEXT_SIZE,
      overwriteIfSameType: !0,
      keepUndo: !0
    });
  }
  onUpdatedColor() {
    this.editorDiv.style.color = this.color, this._colorPicker?.update(this.color), super.onUpdatedColor();
  }
  #n(arg) {
    const fn = color2 => {
        this.color = color2, this.onUpdatedColor();
      },
      color = this.color;
    this.addCommands({
      cmd: fn.bind(this, arg),
      undo: fn.bind(this, color),
      post: this._uiManager.updateUI.bind(this._uiManager, this),
      mustExec: !0,
      type: AnnotationEditorParamsType.FREETEXT_COLOR,
      overwriteIfSameType: !0,
      keepUndo: !0
    });
  }
  _translateEmpty(arg, arg2) {
    this._uiManager.translateSelectedEditors(arg, arg2, !0);
  }
  getInitialTranslation() {
    const parentScale = this.parentScale;
    return [-Class_It._internalPadding * parentScale, -(Class_It._internalPadding + this.#i) * parentScale];
  }
  rebuild() {
    this.parent && (super.rebuild(), this.div !== null && (this.isAttachedToDOM || this.parent.add(this)));
  }
  enableEditMode() {
    if (!super.enableEditMode()) return !1;
    this.overlayDiv.classList.remove("enabled"), this.editorDiv.contentEditable = !0, this._isDraggable = !1, this.div.removeAttribute("aria-activedescendant"), this.#s = new AbortController();
    const signal = this._uiManager.combinedSignal(this.#s);
    return this.editorDiv.addEventListener("keydown", this.editorDivKeydown.bind(this), {
      signal
    }), this.editorDiv.addEventListener("focus", this.editorDivFocus.bind(this), {
      signal
    }), this.editorDiv.addEventListener("blur", this.editorDivBlur.bind(this), {
      signal
    }), this.editorDiv.addEventListener("input", this.editorDivInput.bind(this), {
      signal
    }), this.editorDiv.addEventListener("paste", this.editorDivPaste.bind(this), {
      signal
    }), !0;
  }
  disableEditMode() {
    return super.disableEditMode() ? (this.overlayDiv.classList.add("enabled"), this.editorDiv.contentEditable = !1, this.div.setAttribute("aria-activedescendant", this.#e), this._isDraggable = !0, this.#s?.abort(), this.#s = null, this.div.focus({
      preventScroll: !0
    }), this.isEditing = !1, this.parent.div.classList.add("freetextEditing"), !0) : !1;
  }
  focusin(arg) {
    this._focusEventsAllowed && (super.focusin(arg), arg.target !== this.editorDiv && this.editorDiv.focus());
  }
  onceAdded(arg) {
    this.width || (this.enableEditMode(), arg && this.editorDiv.focus(), this._initialOptions?.isCentered && this.center(), this._initialOptions = null);
  }
  isEmpty() {
    return !this.editorDiv || this.editorDiv.innerText.trim() === "";
  }
  remove() {
    this.isEditing = !1, this.parent && (this.parent.setEditingState(!0), this.parent.div.classList.add("freetextEditing")), super.remove();
  }
  #a() {
    const list = [];
    this.editorDiv.normalize();
    let value = null;
    for (const childNode of this.editorDiv.childNodes) value?.nodeType === Node.TEXT_NODE && childNode.nodeName === "BR" || (list.push(Class_It.#l(childNode)), value = childNode);
    return list.join(`
`);
  }
  #o() {
    const [value, value2] = this.parentDimensions;
    let boundingClientRect;
    if (this.isAttachedToDOM) boundingClientRect = this.div.getBoundingClientRect();else {
      const {
          currentLayer,
          div
        } = this,
        display = div.style.display,
        value3 = div.classList.contains("hidden");
      div.classList.remove("hidden"), div.style.display = "hidden", currentLayer.div.append(this.div), boundingClientRect = div.getBoundingClientRect(), div.remove(), div.style.display = display, div.classList.toggle("hidden", value3);
    }
    this.rotation % 180 === this.parentRotation % 180 ? (this.width = boundingClientRect.width / value, this.height = boundingClientRect.height / value2) : (this.width = boundingClientRect.height / value, this.height = boundingClientRect.width / value2), this.fixAndSetPosition();
  }
  commit() {
    if (!this.isInEditMode()) return;
    super.commit(), this.disableEditMode();
    const value = this.#t,
      value2 = this.#t = this.#a().trimEnd();
    if (value === value2) return;
    const fn = arg => {
      if (this.#t = arg, !arg) {
        this.remove();
        return;
      }
      this.#c(), this._uiManager.rebuild(this), this.#o();
    };
    this.addCommands({
      cmd: () => {
        fn(value2);
      },
      undo: () => {
        fn(value);
      },
      mustExec: !1
    }), this.#o();
  }
  shouldGetKeyboardEvents() {
    return this.isInEditMode();
  }
  enterInEditMode() {
    this.enableEditMode(), this.editorDiv.focus();
  }
  keydown(arg) {
    arg.target === this.div && arg.key === "Enter" && (this.enterInEditMode(), arg.preventDefault());
  }
  editorDivKeydown(arg) {
    Class_It._keyboardManager.exec(this, arg);
  }
  editorDivFocus(arg) {
    this.isEditing = !0;
  }
  editorDivBlur(arg) {
    this.isEditing = !1;
  }
  editorDivInput(arg) {
    this.parent.div.classList.toggle("freetextEditing", this.isEmpty());
  }
  disableEditing() {
    this.editorDiv.setAttribute("role", "comment"), this.editorDiv.removeAttribute("aria-multiline");
  }
  enableEditing() {
    this.editorDiv.setAttribute("role", "textbox"), this.editorDiv.setAttribute("aria-multiline", !0);
  }
  get canChangeContent() {
    return !0;
  }
  render() {
    if (this.div) return this.div;
    let value, value2;
    (this._isCopy || this.annotationElementId) && (value = this.x, value2 = this.y), super.render(), this.editorDiv = document.createElement("div"), this.editorDiv.className = "internal", this.editorDiv.setAttribute("id", this.#e), this.editorDiv.setAttribute("data-l10n-id", "pdfjs-free-text2"), this.editorDiv.setAttribute("data-l10n-attrs", "default-content"), this.enableEditing(), this.editorDiv.contentEditable = !0;
    const {
      style
    } = this.editorDiv;
    if (style.fontSize = `calc(${this.#i}px * var(--total-scale-factor))`, style.color = this.color, this.div.append(this.editorDiv), this.overlayDiv = document.createElement("div"), this.overlayDiv.classList.add("overlay", "enabled"), this.div.append(this.overlayDiv), this._isCopy || this.annotationElementId) {
      const [value3, value4] = this.parentDimensions;
      if (this.annotationElementId) {
        const {
          position
        } = this._initialData;
        let [value5, value6] = this.getInitialTranslation();
        [value5, value6] = this.pageTranslationToScreen(value5, value6);
        const [value7, value8] = this.pageDimensions,
          [value9, value10] = this.pageTranslation;
        let value11, value12;
        switch (this.rotation) {
          case 0:
            value11 = value + (position[0] - value9) / value7, value12 = value2 + this.height - (position[1] - value10) / value8;
            break;
          case 90:
            value11 = value + (position[0] - value9) / value7, value12 = value2 - (position[1] - value10) / value8, [value5, value6] = [value6, -value5];
            break;
          case 180:
            value11 = value - this.width + (position[0] - value9) / value7, value12 = value2 - (position[1] - value10) / value8, [value5, value6] = [-value5, -value6];
            break;
          case 270:
            value11 = value + (position[0] - value9 - this.height * value8) / value7, value12 = value2 + (position[1] - value10 - this.width * value7) / value8, [value5, value6] = [-value6, value5];
            break;
        }
        this.setAt(value11 * value3, value12 * value4, value5, value6);
      } else this._moveAfterPaste(value, value2);
      this.#c(), this._isDraggable = !0, this.editorDiv.contentEditable = !1;
    } else this._isDraggable = !1, this.editorDiv.contentEditable = !0;
    return this.div;
  }
  static #l(arg) {
    return (arg.nodeType === Node.TEXT_NODE ? arg.nodeValue : arg.innerText).replaceAll(const_Ss, "");
  }
  editorDivPaste(arg) {
    const clipboardData = arg.clipboardData || window.clipboardData,
      {
        types
      } = clipboardData;
    if (types.length === 1 && types[0] === "text/plain") return;
    arg.preventDefault();
    const value = Class_It.#h(clipboardData.getData("text") || "").replaceAll(const_Ss, `
`);
    if (!value) return;
    const selection = window.getSelection();
    if (!selection.rangeCount) return;
    this.editorDiv.normalize(), selection.deleteFromDocument();
    const rangeAt = selection.getRangeAt(0);
    if (!value.includes(`
`)) {
      rangeAt.insertNode(document.createTextNode(value)), this.editorDiv.normalize(), selection.collapseToStart();
      return;
    }
    const {
        startContainer,
        startOffset
      } = rangeAt,
      list = [],
      list2 = [];
    if (startContainer.nodeType === Node.TEXT_NODE) {
      const parentElement = startContainer.parentElement;
      if (list2.push(startContainer.nodeValue.slice(startOffset).replaceAll(const_Ss, "")), parentElement !== this.editorDiv) {
        let value3 = list;
        for (const childNode of this.editorDiv.childNodes) {
          if (childNode === parentElement) {
            value3 = list2;
            continue;
          }
          value3.push(Class_It.#l(childNode));
        }
      }
      list.push(startContainer.nodeValue.slice(0, startOffset).replaceAll(const_Ss, ""));
    } else if (startContainer === this.editorDiv) {
      let value3 = list,
        count = 0;
      for (const childNode of this.editorDiv.childNodes) count++ === startOffset && (value3 = list2), value3.push(Class_It.#l(childNode));
    }
    this.#t = `${list.join(`
`)}${value}${list2.join(`
`)}`, this.#c();
    const range = new Range();
    let value2 = Math.sumPrecise(list.map(item => item.length));
    for (const {
      firstChild
    } of this.editorDiv.childNodes) if (firstChild.nodeType === Node.TEXT_NODE) {
      const length = firstChild.nodeValue.length;
      if (value2 <= length) {
        range.setStart(firstChild, value2), range.setEnd(firstChild, value2);
        break;
      }
      value2 -= length;
    }
    selection.removeAllRanges(), selection.addRange(range);
  }
  #c() {
    if (this.editorDiv.replaceChildren(), !!this.#t) for (const item of this.#t.split(`
`)) {
      const element = document.createElement("div");
      element.append(item ? document.createTextNode(item) : document.createElement("br")), this.editorDiv.append(element);
    }
  }
  #u() {
    return this.#t.replaceAll("\xA0", " ");
  }
  static #h(arg) {
    return arg.replaceAll(" ", "\xA0");
  }
  get contentDiv() {
    return this.editorDiv;
  }
  getPDFRect() {
    const value = Class_It._internalPadding * this.parentScale;
    return this.getRect(value, value);
  }
  static async deserialize(arg, arg2, arg3) {
    let _initialData = null;
    if (arg instanceof Class_Da) {
      const {
        data: {
          defaultAppearanceData: {
            fontSize,
            fontColor
          },
          rect,
          rotation,
          id: annotationElementId,
          popupRef,
          richText,
          contentsObj,
          creationDate,
          modificationDate
        },
        textContent,
        textPosition,
        parent: {
          page: {
            pageNumber
          }
        }
      } = arg;
      if (!textContent?.length) return null;
      _initialData = arg = {
        annotationType: AnnotationEditorType.FREETEXT,
        color: Array.from(fontColor),
        fontSize,
        value: textContent.join(`
`),
        position: textPosition,
        pageIndex: pageNumber - 1,
        rect: rect.slice(0),
        rotation,
        annotationElementId,
        id: annotationElementId,
        deleted: !1,
        popupRef,
        comment: contentsObj?.str || null,
        richText,
        creationDate,
        modificationDate
      };
    }
    const value = await super.deserialize(arg, arg2, arg3);
    return value.#i = arg.fontSize, value.color = Util.makeHexColor(...arg.color), value.#t = Class_It.#h(arg.value), value._initialData = _initialData, arg.comment && value.setCommentData(arg), value;
  }
  serialize(arg = !1) {
    if (this.isEmpty()) return null;
    if (this.deleted) return this.serializeDeleted();
    const color = Class_H._colorManager.convert(this.isAttachedToDOM ? getComputedStyle(this.editorDiv).color : this.color),
      value = Object.assign(super.serialize(arg), {
        color,
        fontSize: this.#i,
        value: this.#u()
      });
    return this.addComment(value), arg ? (value.isCopy = !0, value) : this.annotationElementId && !this.#f(value) ? null : (value.id = this.annotationElementId, value);
  }
  #f(arg) {
    const {
      value,
      fontSize,
      color,
      pageIndex
    } = this._initialData;
    return this.hasEditedComment || this._hasBeenMoved || arg.value !== value || arg.fontSize !== fontSize || arg.color.some((item, index) => item !== color[index]) || arg.pageIndex !== pageIndex;
  }
  renderAnnotationElement(arg) {
    const value = super.renderAnnotationElement(arg);
    if (!value) return null;
    const {
      style
    } = value;
    style.fontSize = `calc(${this.#i}px * var(--total-scale-factor))`, style.color = this.color, value.replaceChildren();
    for (const item of this.#t.split(`
`)) {
      const element = document.createElement("div");
      element.append(item ? document.createTextNode(item) : document.createElement("br")), value.append(element);
    }
    return arg.updateEdited({
      rect: this.getPDFRect(),
      popup: this._uiManager.hasCommentManager() || this.hasEditedComment ? this.comment : {
        text: this.#t
      }
    }), value;
  }
  resetAnnotationElement(arg) {
    super.resetAnnotationElement(arg), arg.resetEdited();
  }
}

class Class_jr {
  #t = Object.create(null);
  updateProperty(arg, arg2) {
    this[arg] = arg2, this.updateSVGProperty(arg, arg2);
  }
  updateProperties(arg) {
    if (arg) for (const [item, item2] of Object.entries(arg)) item.startsWith("_") || this.updateProperty(item, item2);
  }
  updateSVGProperty(arg, arg2) {
    this.#t[arg] = arg2;
  }
  toSVGProperties() {
    const root = this.#t;
    return this.#t = Object.create(null), {
      root
    };
  }
  reset() {
    this.#t = Object.create(null);
  }
  updateAll(arg = this) {
    this.updateProperties(arg);
  }
  clone() {
    fn_nt("Not implemented");
  }
}

class Class_et extends Class_H {
  #t = null;
  #e;
  _clipPathId = null;
  _colorPicker = null;
  _drawId = null;
  _drawOutlines = null;
  _focusDrawId = null;
  static _currentDrawId = -1;
  static _currentParent = null;
  static #s = null;
  static #i = null;
  static #r = null;
  static #n = null;
  static _INNER_MARGIN = 3;
  constructor(arg) {
    super(arg), this.#e = arg.mustBeCommitted || !1, this._addOutlines(arg);
  }
  onUpdatedColor() {
    this._colorPicker?.update(this.color), super.onUpdatedColor();
  }
  onUpdatedOpacity() {
    this._colorPicker?.updateOpacity?.(this.opacity);
  }
  _addOutlines(arg) {
    arg.drawOutlines && (this.#a(arg), this.#m());
  }
  #a({
    drawOutlines,
    drawId,
    drawingOptions,
    clipPathId
  }) {
    this._drawOutlines = drawOutlines, this._drawingOptions ||= drawingOptions, this.annotationElementId || this._uiManager.a11yAlert(Class_H._l10nAlert[this.editorType]), drawId >= 0 ? (this._drawId = drawId, this._clipPathId = clipPathId ?? null, this.parent.drawLayer.finalizeDraw(drawId, drawOutlines.defaultProperties), this.#l(this.parent)) : this._drawId = this.#o(drawOutlines, this.parent), this.#v(drawOutlines.box);
  }
  #o(arg, arg2) {
    const {
      id,
      clipPathId
    } = arg2.drawLayer.draw(Class_et._mergeSVGProperties(this._drawingOptions.toSVGProperties(), arg.defaultSVGProperties), !1, this.constructor._hasClipPath);
    return this.constructor._hasClipPath && (this._clipPathId = clipPathId), this.#l(arg2), id;
  }
  #l(arg) {
    const focusSVGProperties = this._drawOutlines.getFocusSVGProperties(this.#f);
    focusSVGProperties && (this._focusDrawId = arg.drawLayer.drawOutline(focusSVGProperties, this._drawOutlines.focusMustRemoveSelfIntersections));
  }
  #c(arg = this.#f) {
    this._focusDrawId !== null && this.parent?.drawLayer.updateProperties(this._focusDrawId, this._drawOutlines.getFocusSVGProperties(arg));
  }
  #u(rootClass) {
    this._focusDrawId !== null && this.parent?.drawLayer.updateProperties(this._focusDrawId, {
      rootClass
    });
  }
  #h() {
    const {
      parent,
      _drawId,
      _focusDrawId,
      _isVisible
    } = this;
    if (!parent || _drawId === null) return;
    const rootClass = {
      hidden: !_isVisible
    };
    parent.drawLayer.updateProperties(_drawId, {
      rootClass
    }), _focusDrawId !== null && parent.drawLayer.updateProperties(_focusDrawId, {
      rootClass
    });
  }
  static _mergeSVGProperties(arg, arg2) {
    const set2 = new Set(Object.keys(arg));
    for (const [item, item2] of Object.entries(arg2)) set2.has(item) ? Object.assign(arg[item], item2) : arg[item] = item2;
    return arg;
  }
  static getDefaultDrawingOptions(arg) {
    fn_nt("Not implemented");
  }
  static get typesMap() {
    fn_nt("Not implemented");
  }
  static get isDrawer() {
    return !0;
  }
  static get _hasClipPath() {
    return !1;
  }
  static get _hasDrawClass() {
    return !0;
  }
  static get supportMultipleDrawings() {
    return !1;
  }
  get _drawRotation() {
    return this.rotation;
  }
  get _opacityName() {
    return this.constructor.typesMap.get(this.opacityType);
  }
  get #f() {
    return (this.parentRotation - this._drawRotation + 360) % 360;
  }
  static updateDefaultParams(arg, arg2) {
    const value = this.typesMap.get(arg);
    value && this._defaultDrawingOptions.updateProperty(value, arg2), this._currentParent && (Class_et.#s.updateProperty(value, arg2), this._currentParent.drawLayer.updateProperties(this._currentDrawId, this._defaultDrawingOptions.toSVGProperties()));
  }
  updateParams(arg, arg2) {
    const value = this.constructor.typesMap.get(arg);
    value && this._updateProperty(arg, value, arg2);
  }
  static get defaultPropertiesToUpdate() {
    const list = [],
      _defaultDrawingOptions = this._defaultDrawingOptions;
    for (const [item, item2] of this.typesMap) list.push([item, _defaultDrawingOptions[item2]]);
    return list;
  }
  get propertiesToUpdate() {
    const list = [],
      {
        _drawingOptions
      } = this;
    for (const [item, item2] of this.constructor.typesMap) list.push([item, _drawingOptions[item2]]);
    return list;
  }
  _updateProperty(type, arg, arg2) {
    const _drawingOptions = this._drawingOptions,
      value = _drawingOptions[arg],
      fn = arg3 => {
        _drawingOptions.updateProperty(arg, arg3);
        const value2 = this._drawOutlines.updateProperty(arg, arg3);
        value2 && this.#v(value2), this.parent?.drawLayer.updateProperties(this._drawId, _drawingOptions.toSVGProperties()), type === this.colorType ? this.onUpdatedColor() : type === this.opacityType && this.onUpdatedOpacity();
      };
    this.addCommands({
      cmd: fn.bind(this, arg2),
      undo: fn.bind(this, value),
      post: this._uiManager.updateUI.bind(this._uiManager, this),
      mustExec: !0,
      type,
      overwriteIfSameType: !0,
      keepUndo: !0
    });
  }
  _updateColorAndOpacity(arg, arg2, type = this.colorAndOpacityType) {
    const value = this.constructor.typesMap.get(this.colorType),
      _opacityName = this._opacityName,
      _drawingOptions = this._drawingOptions,
      value2 = _drawingOptions[value],
      value3 = _drawingOptions[_opacityName],
      fn = (arg3, arg4) => {
        _drawingOptions.updateProperty(value, arg3), _drawingOptions.updateProperty(_opacityName, arg4), this._drawOutlines.updateProperty(value, arg3), this._drawOutlines.updateProperty(_opacityName, arg4), this.parent?.drawLayer.updateProperties(this._drawId, _drawingOptions.toSVGProperties()), this.onUpdatedColor(), this.onUpdatedOpacity();
      };
    this.addCommands({
      cmd: fn.bind(this, arg, arg2),
      undo: fn.bind(this, value2, value3),
      post: this._uiManager.updateUI.bind(this._uiManager, this),
      mustExec: !0,
      type,
      overwriteIfSameType: !0,
      keepUndo: !0
    });
  }
  _onResizing() {
    this.parent?.drawLayer.updateProperties(this._drawId, Class_et._mergeSVGProperties(this._drawOutlines.getPathResizingSVGProperties(this.#g()), {
      bbox: this.#y()
    }));
  }
  _onResized() {
    this.parent?.drawLayer.updateProperties(this._drawId, Class_et._mergeSVGProperties(this._drawOutlines.getPathResizedSVGProperties(this.#g()), {
      bbox: this.#y()
    })), this.#c();
  }
  _onTranslating(arg, arg2) {
    this.parent?.drawLayer.updateProperties(this._drawId, {
      bbox: this.#y()
    });
  }
  _onTranslated() {
    this.parent?.drawLayer.updateProperties(this._drawId, Class_et._mergeSVGProperties(this._drawOutlines.getPathTranslatedSVGProperties(this.#g(), this.parentDimensions), {
      bbox: this.#y()
    }));
  }
  _onStartDragging() {
    this.parent?.drawLayer.updateProperties(this._drawId, {
      rootClass: {
        moving: !0
      }
    });
  }
  _onStopDragging() {
    this.parent?.drawLayer.updateProperties(this._drawId, {
      rootClass: {
        moving: !1
      }
    });
  }
  get _mustBeDisabledOnCommit() {
    return !0;
  }
  commit() {
    super.commit(), this._mustBeDisabledOnCommit && (this.disableEditMode(), this.disableEditing());
  }
  disableEditing() {
    super.disableEditing(), this.div.classList.toggle("disabled", !0);
  }
  enableEditing() {
    super.enableEditing(), this.div.classList.toggle("disabled", !1);
  }
  getBaseTranslation() {
    return [0, 0];
  }
  get isResizable() {
    return !0;
  }
  onceAdded(arg) {
    !this.annotationElementId && this._drawId !== null && this.parent.addUndoableEditor(this), this._isDraggable = !0, this.#e && (this.#e = !1, this.commit(), this.parent.setSelected(this), arg && this.isOnScreen && this.div.focus());
  }
  remove() {
    this._uiManager.removeShouldRescale(this), this.#p(), super.remove();
  }
  rebuild() {
    this.parent && (super.rebuild(), this.div !== null && (this.#m(), this.#v(this._drawOutlines.box), this.isAttachedToDOM || this.parent.add(this)));
  }
  setParent(arg) {
    let value = !1;
    this.parent && !arg ? (this._uiManager.removeShouldRescale(this), this.#p()) : arg && (this._uiManager.addShouldRescale(this), this.#m(arg), value = !this.parent && this.div?.classList.contains("selectedEditor")), super.setParent(arg), this.#h(), value && this.select();
  }
  #p() {
    if (this._drawId === null || !this.parent) return;
    const {
      drawLayer
    } = this.parent;
    drawLayer.remove(this._drawId), this._drawId = null, this._focusDrawId !== null && (drawLayer.remove(this._focusDrawId), this._focusDrawId = null), this._drawingOptions.reset();
  }
  #m(arg = this.parent) {
    if (!(this._drawId !== null && this.parent === arg)) {
      if (this._drawId !== null) {
        const {
          drawLayer
        } = this.parent;
        drawLayer.updateParent(this._drawId, arg.drawLayer), this._focusDrawId !== null && drawLayer.updateParent(this._focusDrawId, arg.drawLayer);
        return;
      }
      this._drawingOptions.updateAll(), this._drawId = this.#o(this._drawOutlines, arg), this._clipPathId && this.#t && (this.#t.style.clipPath = this._clipPathId);
    }
  }
  #d([arg, arg2, arg3, arg4]) {
    const {
      parentDimensions: [value, value2],
      _drawRotation
    } = this;
    switch (_drawRotation) {
      case 90:
        return [arg2, 1 - arg, arg3 * (value2 / value), arg4 * (value / value2)];
      case 180:
        return [1 - arg, 1 - arg2, arg3, arg4];
      case 270:
        return [1 - arg2, arg, arg3 * (value2 / value), arg4 * (value / value2)];
      default:
        return [arg, arg2, arg3, arg4];
    }
  }
  #g() {
    const {
      x: value,
      y: value2,
      width,
      height,
      parentDimensions: [value3, value4],
      _drawRotation
    } = this;
    switch (_drawRotation) {
      case 90:
        return [1 - value2, value, width * (value3 / value4), height * (value4 / value3)];
      case 180:
        return [1 - value, 1 - value2, width, height];
      case 270:
        return [value2, 1 - value, width * (value3 / value4), height * (value4 / value3)];
      default:
        return [value, value2, width, height];
    }
  }
  #v(arg) {
    [this.x, this.y, this.width, this.height] = this.#d(arg), this.div && (this.fixAndSetPosition(), this.setDims()), this._onResized();
  }
  #y(arg = this.parentRotation) {
    const {
      x: value,
      y: value2,
      width,
      height,
      _drawRotation,
      parentDimensions: [value3, value4]
    } = this;
    switch ((_drawRotation * 4 + arg) / 90) {
      case 1:
        return [1 - value2 - height, value, height, width];
      case 2:
        return [1 - value - width, 1 - value2 - height, width, height];
      case 3:
        return [value2, 1 - value - width, height, width];
      case 4:
        return [value, value2 - width * (value3 / value4), height * (value4 / value3), width * (value3 / value4)];
      case 5:
        return [1 - value2, value, width * (value3 / value4), height * (value4 / value3)];
      case 6:
        return [1 - value - height * (value4 / value3), 1 - value2, height * (value4 / value3), width * (value3 / value4)];
      case 7:
        return [value2 - width * (value3 / value4), 1 - value - height * (value4 / value3), width * (value3 / value4), height * (value4 / value3)];
      case 8:
        return [value - width, value2 - height, width, height];
      case 9:
        return [1 - value2, value - width, height, width];
      case 10:
        return [1 - value, 1 - value2, width, height];
      case 11:
        return [value2 - height, 1 - value, height, width];
      case 12:
        return [value - height * (value4 / value3), value2, height * (value4 / value3), width * (value3 / value4)];
      case 13:
        return [1 - value2 - width * (value3 / value4), value - height * (value4 / value3), width * (value3 / value4), height * (value4 / value3)];
      case 14:
        return [1 - value, 1 - value2 - width * (value3 / value4), height * (value4 / value3), width * (value3 / value4)];
      case 15:
        return [value2, 1 - value, width * (value3 / value4), height * (value4 / value3)];
      default:
        return [value, value2, width, height];
    }
  }
  rotate(arg = this.parentRotation) {
    if (!this.parent || this._drawId === null) return;
    const value = (arg - this._drawRotation + 360) % 360;
    this.parent.drawLayer.updateProperties(this._drawId, Class_et._mergeSVGProperties({
      bbox: this.#y(arg)
    }, this._drawOutlines.updateRotation(value))), this.#c(value);
  }
  show(arg = this._isVisible) {
    super.show(arg), this.#h();
  }
  select() {
    super.select(), this.#u({
      hovered: !1,
      selected: !0
    });
  }
  unselect() {
    super.unselect(), this.#u({
      selected: !1
    });
  }
  pointerover() {
    this.isSelected || this.#u({
      hovered: !0
    });
  }
  pointerleave() {
    this.isSelected || this.#u({
      hovered: !1
    });
  }
  onScaleChanging() {
    if (!this.parent) return;
    const value = this._drawOutlines.updateParentDimensions(this.parentDimensions, this.parent.scale);
    value && this.#v(value);
  }
  static onScaleChangingWhenDrawing() {}
  render() {
    if (this.div) return this.div;
    let value, value2;
    this._isCopy && (value = this.x, value2 = this.y);
    const value3 = super.render();
    this.constructor._hasDrawClass && value3.classList.add("draw");
    const value4 = this.#t = document.createElement("div");
    return value3.append(value4), value4.setAttribute("aria-hidden", "true"), value4.className = "internal", this._clipPathId && (value4.style.clipPath = this._clipPathId), fn_pa(this, value4, ["pointerover", "pointerleave"]), this.setDims(), this._uiManager.addShouldRescale(this), this.disableEditing(), this._isCopy && this._moveAfterPaste(value, value2), value3;
  }
  static createDrawerInstance(arg) {
    fn_nt("Not implemented");
  }
  static _getDrawingTarget(arg, {
    target
  }) {
    return target;
  }
  static _getPointerCoords({
    offsetX,
    offsetY,
    clientX,
    clientY
  }, arg = null) {
    if (!arg) return [offsetX, offsetY];
    let value = clientX - arg.clientX,
      value2 = clientY - arg.clientY;
    switch (this._currentParent.viewport.rotation) {
      case 90:
        [value, value2] = [value2, -value];
        break;
      case 180:
        [value, value2] = [-value, -value2];
        break;
      case 270:
        [value, value2] = [-value2, value];
        break;
    }
    return [arg.offsetX + value, arg.offsetY + value2];
  }
  static _addDrawingListeners(arg, arg2) {}
  static _endDrawingSession(arg = !1) {
    return this._currentParent.endDrawingSession(arg);
  }
  static startDrawing(parent, arg, isLTR, arg2) {
    const {
      pointerId,
      pointerType
    } = arg2;
    if (Class_at.isInitializedAndDifferentPointerType(pointerType)) return;
    const value = this._getDrawingTarget(parent, arg2),
      [value2, value3] = this._getPointerCoords(arg2),
      {
        viewport: {
          rotation
        }
      } = parent,
      {
        x: value4,
        y: value5,
        width,
        height
      } = value.getBoundingClientRect(),
      value6 = Class_et.#i = new AbortController(),
      signal = parent.combinedSignal(value6);
    if (Class_at.setPointer(pointerType, pointerId), window.addEventListener("pointerup", event => {
      Class_at.isSamePointerIdOrRemove(event.pointerId) && this._endDraw(event);
    }, {
      signal
    }), window.addEventListener("pointercancel", event => {
      Class_at.isSamePointerIdOrRemove(event.pointerId) && this._endDrawingSession();
    }, {
      signal
    }), window.addEventListener("pointerdown", event => {
      Class_at.isSamePointerType(event.pointerType) && (Class_at.initializeAndAddPointerId(event.pointerId), Class_et.#s.isCancellable() && (Class_et.#s.removeLastElement(), Class_et.#s.isEmpty() ? this._endDrawingSession(!0) : this._endDraw(null)));
    }, {
      capture: !0,
      passive: !1,
      signal
    }), window.addEventListener("contextmenu", noContextMenu, {
      signal
    }), value.addEventListener("pointermove", this._drawMove.bind(this), {
      signal
    }), value.addEventListener("touchmove", event => {
      Class_at.isSameTimeStamp(event.timeStamp) && stopEvent(event);
    }, {
      signal
    }), this._addDrawingListeners(value, signal), parent.toggleDrawing(), arg._editorUndoBar?.hide(), Class_et.#s) {
      parent.drawLayer.updateProperties(this._currentDrawId, Class_et.#s.startNew(value2, value3, width, height, rotation, arg2.timeStamp));
      return;
    }
    arg.updateUIForDefaultProperties(this), Class_et.#s = this.createDrawerInstance({
      x: value2,
      y: value3,
      box: [value4, value5, width, height],
      rotation,
      parent,
      isLTR,
      timeStamp: arg2.timeStamp
    }), Class_et.#r = this.getDefaultDrawingOptions(), this._currentParent = parent;
    const {
      id: _currentDrawId,
      clipPathId
    } = parent.drawLayer.draw(this._mergeSVGProperties(Class_et.#r.toSVGProperties(), Class_et.#s.defaultSVGProperties), !0, this._hasClipPath);
    this._currentDrawId = _currentDrawId, Class_et.#n = this._hasClipPath ? clipPathId : null;
  }
  static _drawMove(arg) {
    if (Class_at.isSameTimeStamp(arg.timeStamp), !Class_et.#s || !Class_at.isSamePointerId(arg.pointerId)) return;
    if (Class_at.isUsingMultiplePointers()) {
      this._endDraw(arg);
      return;
    }
    let value;
    const value2 = arg.getCoalescedEvents?.();
    if (value2?.length) {
      const list = [],
        list2 = [];
      for (const item of value2) list.push(...this._getPointerCoords(item, arg)), list2.push(item.timeStamp);
      value = Class_et.#s.addPoints(list, list2);
    } else value = Class_et.#s.add(...this._getPointerCoords(arg), arg.timeStamp);
    this._currentParent.drawLayer.updateProperties(this._currentDrawId, value), Class_at.setTimeStamp(arg.timeStamp), stopEvent(arg);
  }
  static _cleanup(arg) {
    arg && (this._currentDrawId = -1, this._currentParent = null, Class_et.#s = null, Class_et.#r = null, Class_et.#n = null, Class_at.clearTimeStamp()), Class_et.#i && (Class_et.#i.abort(), Class_et.#i = null, Class_at.clearPointerIds());
  }
  static _endDraw(arg) {
    const _currentParent = this._currentParent;
    if (_currentParent) {
      if (_currentParent.toggleDrawing(!0), this._cleanup(!1), _currentParent.drawLayer.updateProperties(this._currentDrawId, arg?.target === _currentParent.div ? Class_et.#s.end(...this._getPointerCoords(arg), arg.timeStamp) : Class_et.#s.end()), this.supportMultipleDrawings) {
        const value = Class_et.#s,
          _currentDrawId = this._currentDrawId,
          lastElement = value.getLastElement();
        _currentParent.addCommands({
          cmd: () => {
            _currentParent.drawLayer.updateProperties(_currentDrawId, value.setLastElement(lastElement));
          },
          undo: () => {
            _currentParent.drawLayer.updateProperties(_currentDrawId, value.removeLastElement());
          },
          mustExec: !1,
          type: AnnotationEditorParamsType.DRAW_STEP
        });
        return;
      }
      this.endDrawing(!1);
    }
  }
  static endDrawing(arg) {
    const _currentParent = this._currentParent;
    if (!_currentParent) return null;
    if (_currentParent.toggleDrawing(!0), _currentParent.cleanUndoStack(AnnotationEditorParamsType.DRAW_STEP), !Class_et.#s.isEmpty()) {
      const {
          pageDimensions: [value, value2],
          scale
        } = _currentParent,
        andAddNewEditor = _currentParent.createAndAddNewEditor({
          offsetX: 0,
          offsetY: 0
        }, !1, {
          drawId: this._currentDrawId,
          clipPathId: Class_et.#n,
          drawOutlines: Class_et.#s.getOutlines(value * scale, value2 * scale, scale, this._INNER_MARGIN),
          drawingOptions: Class_et.#r,
          mustBeCommitted: !arg
        });
      return this._cleanup(!0), andAddNewEditor;
    }
    return _currentParent.drawLayer.remove(this._currentDrawId), this._cleanup(!0), null;
  }
  createDrawingOptions(arg) {}
  static deserializeDraw(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
    fn_nt("Not implemented");
  }
  static async deserialize(arg, arg2, arg3) {
    const {
        rawDims: {
          pageWidth,
          pageHeight,
          pageX,
          pageY
        }
      } = arg2.viewport,
      drawOutlines = this.deserializeDraw(pageX, pageY, pageWidth, pageHeight, this._INNER_MARGIN, arg, arg3),
      value = await super.deserialize(arg, arg2, arg3);
    return value.createDrawingOptions(arg), value.#a({
      drawOutlines
    }), value.#m(), value.onScaleChanging(), value.rotate(), value;
  }
  serializeDraw(arg) {
    const [value, value2] = this.pageTranslation,
      [value3, value4] = this.pageDimensions;
    return this._drawOutlines.serialize([value, value2, value3, value4], arg);
  }
  renderAnnotationElement(arg) {
    return arg.updateEdited({
      rect: this.getPDFRect()
    }), null;
  }
  static canCreateNewEmptyEditor() {
    return !1;
  }
}

class Class_j {
  static PRECISION = 1e-4;
  focusOutline = null;
  toSVGPath() {
    fn_nt("Abstract method `toSVGPath` must be implemented.");
  }
  get box() {
    fn_nt("Abstract getter `box` must be implemented.");
  }
  serialize(arg, arg2) {
    fn_nt("Abstract method `serialize` must be implemented.");
  }
  get defaultSVGProperties() {
    fn_nt("Abstract getter `defaultSVGProperties` must be implemented.");
  }
  get defaultProperties() {
    return this.defaultSVGProperties;
  }
  getFocusSVGProperties(arg) {
    return null;
  }
  get focusMustRemoveSelfIntersections() {
    return !1;
  }
  updateProperty(arg, arg2) {
    return null;
  }
  updateParentDimensions(arg, arg2) {
    return null;
  }
  serializeQuadPoints(arg, arg2) {
    return null;
  }
  updateRotation(arg) {
    return {};
  }
  getPathResizingSVGProperties(arg) {
    return {};
  }
  getPathResizedSVGProperties(arg) {
    return {};
  }
  getPathTranslatedSVGProperties(arg, arg2) {
    return {};
  }
  static _rotateBox([arg, arg2, arg3, arg4], arg5) {
    switch (arg5) {
      case 90:
        return [1 - arg2 - arg4, arg, arg4, arg3];
      case 180:
        return [1 - arg - arg3, 1 - arg2 - arg4, arg3, arg4];
      case 270:
        return [arg2, 1 - arg - arg3, arg4, arg3];
    }
    return [arg, arg2, arg3, arg4];
  }
  static _rescale(arg, arg2, arg3, arg4, arg5, float32Array3) {
    float32Array3 ||= new Float32Array(arg.length);
    for (let count = 0, length = arg.length; count < length; count += 2) float32Array3[count] = arg2 + arg[count] * arg4, float32Array3[count + 1] = arg3 + arg[count + 1] * arg5;
    return float32Array3;
  }
  static _rescaleAndSwap(arg, arg2, arg3, arg4, arg5, float32Array3) {
    float32Array3 ||= new Float32Array(arg.length);
    for (let count = 0, length = arg.length; count < length; count += 2) float32Array3[count] = arg2 + arg[count + 1] * arg4, float32Array3[count + 1] = arg3 + arg[count] * arg5;
    return float32Array3;
  }
  static _translate(arg, arg2, arg3, float32Array3) {
    float32Array3 ||= new Float32Array(arg.length);
    for (let count = 0, length = arg.length; count < length; count += 2) float32Array3[count] = arg2 + arg[count], float32Array3[count + 1] = arg3 + arg[count + 1];
    return float32Array3;
  }
  static svgRound(arg) {
    return Math.round(arg * 1e4);
  }
  static _normalizePoint(arg, arg2, arg3, arg4, arg5, arg6 = []) {
    switch (arg5) {
      case 90:
        arg6[0] = 1 - arg2 / arg3, arg6[1] = arg / arg4;
        break;
      case 180:
        arg6[0] = 1 - arg / arg3, arg6[1] = 1 - arg2 / arg4;
        break;
      case 270:
        arg6[0] = arg2 / arg3, arg6[1] = 1 - arg / arg4;
        break;
      default:
        arg6[0] = arg / arg3, arg6[1] = arg2 / arg4;
        break;
    }
    return arg6;
  }
  static createBezierPoints(arg, arg2, arg3, arg4, arg5, arg6, arg7 = []) {
    return arg7.push((arg + 5 * arg3) / 6, (arg2 + 5 * arg4) / 6, (5 * arg3 + arg5) / 6, (5 * arg4 + arg6) / 6, (arg3 + arg5) / 2, (arg4 + arg6) / 2), arg7;
  }
}

class Class_Ue {
  #t;
  #e = [];
  #s;
  #i;
  #r = [];
  #n = new Float32Array(18);
  #a;
  #o;
  #l;
  #c;
  #u;
  #h;
  #f = [];
  static #p = 8;
  static #m = 2;
  static #d = Class_Ue.#p + Class_Ue.#m;
  constructor(arg, arg2, arg3, arg4, arg5, arg6, arg7 = 0) {
    this.#t = arg3, this.#h = arg5 * arg4, this.#i = arg6, this.#n.set([NaN, NaN, NaN, NaN, arg, arg2], 6), this.#s = arg7, this.#c = Class_Ue.#p * arg4, this.#l = Class_Ue.#d * arg4, this.#u = arg4, this.#f.push(arg, arg2);
  }
  isEmpty() {
    return isNaN(this.#n[8]);
  }
  isCancellable() {
    return this.#f.length <= 10;
  }
  removeLastElement() {
    return this.#n.fill(NaN), this.#r.length = this.#e.length = this.#f.length = 0, {
      path: {
        d: ""
      }
    };
  }
  #g() {
    const value = this.#n.subarray(4, 6),
      value2 = this.#n.subarray(16, 18),
      [value3, value4, value5, value6] = this.#t;
    return [(this.#a + (value[0] - value2[0]) / 2 - value3) / value5, (this.#o + (value[1] - value2[1]) / 2 - value4) / value6, (this.#a + (value2[0] - value[0]) / 2 - value3) / value5, (this.#o + (value2[1] - value[1]) / 2 - value4) / value6];
  }
  add(arg, arg2) {
    this.#a = arg, this.#o = arg2;
    const [value, value2, value3, value4] = this.#t;
    let [value5, value6, value7, value8] = this.#n.subarray(8, 12);
    const value9 = arg - value7,
      value10 = arg2 - value8,
      value11 = Math.hypot(value9, value10);
    if (value11 < this.#l) return !1;
    const value12 = value11 - this.#c,
      value13 = value12 / value11,
      value14 = value13 * value9,
      value15 = value13 * value10;
    let value16 = value5,
      value17 = value6;
    value5 = value7, value6 = value8, value7 += value14, value8 += value15, this.#f?.push(arg, arg2);
    const value18 = -value15 / value12,
      value19 = value14 / value12,
      value20 = value18 * this.#h,
      value21 = value19 * this.#h;
    return this.#n.set(this.#n.subarray(2, 8), 0), this.#n.set([value7 + value20, value8 + value21], 4), this.#n.set(this.#n.subarray(14, 18), 12), this.#n.set([value7 - value20, value8 - value21], 16), isNaN(this.#n[6]) ? (this.#r.length === 0 && (this.#n.set([value5 + value20, value6 + value21], 2), this.#r.push(NaN, NaN, NaN, NaN, (value5 + value20 - value) / value3, (value6 + value21 - value2) / value4), this.#n.set([value5 - value20, value6 - value21], 14), this.#e.push(NaN, NaN, NaN, NaN, (value5 - value20 - value) / value3, (value6 - value21 - value2) / value4)), this.#n.set([value16, value17, value5, value6, value7, value8], 6), !this.isEmpty()) : (this.#n.set([value16, value17, value5, value6, value7, value8], 6), Math.abs(Math.atan2(value17 - value6, value16 - value5) - Math.atan2(value15, value14)) < Math.PI / 2 ? ([value5, value6, value7, value8] = this.#n.subarray(2, 6), this.#r.push(NaN, NaN, NaN, NaN, ((value5 + value7) / 2 - value) / value3, ((value6 + value8) / 2 - value2) / value4), [value5, value6, value16, value17] = this.#n.subarray(14, 18), this.#e.push(NaN, NaN, NaN, NaN, ((value16 + value5) / 2 - value) / value3, ((value17 + value6) / 2 - value2) / value4), !0) : ([value16, value17, value5, value6, value7, value8] = this.#n.subarray(0, 6), this.#r.push(((value16 + 5 * value5) / 6 - value) / value3, ((value17 + 5 * value6) / 6 - value2) / value4, ((5 * value5 + value7) / 6 - value) / value3, ((5 * value6 + value8) / 6 - value2) / value4, ((value5 + value7) / 2 - value) / value3, ((value6 + value8) / 2 - value2) / value4), [value7, value8, value5, value6, value16, value17] = this.#n.subarray(12, 18), this.#e.push(((value16 + 5 * value5) / 6 - value) / value3, ((value17 + 5 * value6) / 6 - value2) / value4, ((5 * value5 + value7) / 6 - value) / value3, ((5 * value6 + value8) / 6 - value2) / value4, ((value5 + value7) / 2 - value) / value3, ((value6 + value8) / 2 - value2) / value4), !0));
  }
  toSVGPath() {
    if (this.isEmpty()) return "";
    const value = this.#r,
      value2 = this.#e;
    if (isNaN(this.#n[6]) && !this.isEmpty()) return this.#v();
    const list = [];
    list.push(`M${value[4]} ${value[5]}`);
    for (let count = 6; count < value.length; count += 6) isNaN(value[count]) ? list.push(`L${value[count + 4]} ${value[count + 5]}`) : list.push(`C${value[count]} ${value[count + 1]} ${value[count + 2]} ${value[count + 3]} ${value[count + 4]} ${value[count + 5]}`);
    this.#b(list);
    for (let value3 = value2.length - 6; value3 >= 6; value3 -= 6) isNaN(value2[value3]) ? list.push(`L${value2[value3 + 4]} ${value2[value3 + 5]}`) : list.push(`C${value2[value3]} ${value2[value3 + 1]} ${value2[value3 + 2]} ${value2[value3 + 3]} ${value2[value3 + 4]} ${value2[value3 + 5]}`);
    return this.#y(list), list.join(" ");
  }
  #v() {
    const [value, value2, value3, value4] = this.#t,
      [value5, value6, value7, value8] = this.#g();
    return `M${(this.#n[2] - value) / value3} ${(this.#n[3] - value2) / value4} L${(this.#n[4] - value) / value3} ${(this.#n[5] - value2) / value4} L${value5} ${value6} L${value7} ${value8} L${(this.#n[16] - value) / value3} ${(this.#n[17] - value2) / value4} L${(this.#n[14] - value) / value3} ${(this.#n[15] - value2) / value4} Z`;
  }
  #y(arg) {
    const value = this.#e;
    arg.push(`L${value[4]} ${value[5]} Z`);
  }
  #b(arg) {
    const [value, value2, value3, value4] = this.#t,
      value5 = this.#n.subarray(4, 6),
      value6 = this.#n.subarray(16, 18),
      [value7, value8, value9, value10] = this.#g();
    arg.push(`L${(value5[0] - value) / value3} ${(value5[1] - value2) / value4} L${value7} ${value8} L${value9} ${value10} L${(value6[0] - value) / value3} ${(value6[1] - value2) / value4}`);
  }
  newFreeDrawOutline(arg, arg2, arg3, arg4, arg5, arg6) {
    return new Class_ja(arg, arg2, arg3, arg4, arg5, arg6);
  }
  getOutlines() {
    const value = this.#r,
      value2 = this.#e,
      value3 = this.#n,
      [value4, value5, value6, value7] = this.#t,
      float32Array3 = new Float32Array((this.#f?.length ?? 0) + 2);
    for (let count = 0, value8 = float32Array3.length - 2; count < value8; count += 2) float32Array3[count] = (this.#f[count] - value4) / value6, float32Array3[count + 1] = (this.#f[count + 1] - value5) / value7;
    if (float32Array3[float32Array3.length - 2] = (this.#a - value4) / value6, float32Array3[float32Array3.length - 1] = (this.#o - value5) / value7, isNaN(value3[6]) && !this.isEmpty()) return this.#w(float32Array3);
    const float32Array4 = new Float32Array(this.#r.length + 24 + this.#e.length);
    let length = value.length;
    for (let count = 0; count < length; count += 2) {
      if (isNaN(value[count])) {
        float32Array4[count] = float32Array4[count + 1] = NaN;
        continue;
      }
      float32Array4[count] = value[count], float32Array4[count + 1] = value[count + 1];
    }
    length = this.#S(float32Array4, length);
    for (let value8 = value2.length - 6; value8 >= 6; value8 -= 6) for (let count = 0; count < 6; count += 2) {
      if (isNaN(value2[value8 + count])) {
        float32Array4[length] = float32Array4[length + 1] = NaN, length += 2;
        continue;
      }
      float32Array4[length] = value2[value8 + count], float32Array4[length + 1] = value2[value8 + count + 1], length += 2;
    }
    return this.#A(float32Array4, length), this.newFreeDrawOutline(float32Array4, float32Array3, this.#t, this.#u, this.#s, this.#i);
  }
  #w(arg) {
    const value = this.#n,
      [value2, value3, value4, value5] = this.#t,
      [value6, value7, value8, value9] = this.#g(),
      float32Array3 = new Float32Array(36);
    return float32Array3.set([NaN, NaN, NaN, NaN, (value[2] - value2) / value4, (value[3] - value3) / value5, NaN, NaN, NaN, NaN, (value[4] - value2) / value4, (value[5] - value3) / value5, NaN, NaN, NaN, NaN, value6, value7, NaN, NaN, NaN, NaN, value8, value9, NaN, NaN, NaN, NaN, (value[16] - value2) / value4, (value[17] - value3) / value5, NaN, NaN, NaN, NaN, (value[14] - value2) / value4, (value[15] - value3) / value5], 0), this.newFreeDrawOutline(float32Array3, arg, this.#t, this.#u, this.#s, this.#i);
  }
  #A(arg, arg2) {
    const value = this.#e;
    return arg.set([NaN, NaN, NaN, NaN, value[4], value[5]], arg2), arg2 += 6;
  }
  #S(arg, arg2) {
    const value = this.#n.subarray(4, 6),
      value2 = this.#n.subarray(16, 18),
      [value3, value4, value5, value6] = this.#t,
      [value7, value8, value9, value10] = this.#g();
    return arg.set([NaN, NaN, NaN, NaN, (value[0] - value3) / value5, (value[1] - value4) / value6, NaN, NaN, NaN, NaN, value7, value8, NaN, NaN, NaN, NaN, value9, value10, NaN, NaN, NaN, NaN, (value2[0] - value3) / value5, (value2[1] - value4) / value6], arg2), arg2 += 24;
  }
}

class Class_ja extends Class_j {
  #t;
  #e = new Float32Array(4);
  #s;
  #i;
  #r;
  #n;
  #a;
  constructor(arg, arg2, arg3, arg4, arg5, arg6) {
    super(), this.#a = arg, this.#r = arg2, this.#t = arg3, this.#n = arg4, this.#s = arg5, this.#i = arg6, this.firstPoint = [NaN, NaN], this.lastPoint = [NaN, NaN], this.#o(arg6);
    const [value, value2, value3, value4] = this.#e;
    for (let count = 0, length = arg.length; count < length; count += 2) arg[count] = (arg[count] - value) / value3, arg[count + 1] = (arg[count + 1] - value2) / value4;
    for (let count = 0, length = arg2.length; count < length; count += 2) arg2[count] = (arg2[count] - value) / value3, arg2[count + 1] = (arg2[count + 1] - value2) / value4;
  }
  toSVGPath() {
    const list = [`M${this.#a[4]} ${this.#a[5]}`];
    for (let count = 6, length = this.#a.length; count < length; count += 6) {
      if (isNaN(this.#a[count])) {
        list.push(`L${this.#a[count + 4]} ${this.#a[count + 5]}`);
        continue;
      }
      list.push(`C${this.#a[count]} ${this.#a[count + 1]} ${this.#a[count + 2]} ${this.#a[count + 3]} ${this.#a[count + 4]} ${this.#a[count + 5]}`);
    }
    return list.push("Z"), list.join(" ");
  }
  serialize([arg, arg2, arg3, arg4], arg5) {
    const value = arg3 - arg,
      value2 = arg4 - arg2;
    let value3, value4;
    switch (arg5) {
      case 0:
        value3 = Class_j._rescale(this.#a, arg, arg4, value, -value2), value4 = Class_j._rescale(this.#r, arg, arg4, value, -value2);
        break;
      case 90:
        value3 = Class_j._rescaleAndSwap(this.#a, arg, arg2, value, value2), value4 = Class_j._rescaleAndSwap(this.#r, arg, arg2, value, value2);
        break;
      case 180:
        value3 = Class_j._rescale(this.#a, arg3, arg2, -value, value2), value4 = Class_j._rescale(this.#r, arg3, arg2, -value, value2);
        break;
      case 270:
        value3 = Class_j._rescaleAndSwap(this.#a, arg3, arg4, -value, -value2), value4 = Class_j._rescaleAndSwap(this.#r, arg3, arg4, -value, -value2);
        break;
    }
    return {
      outline: Array.from(value3),
      points: [Array.from(value4)]
    };
  }
  #o(arg) {
    const value = this.#a;
    let value2 = value[4],
      value3 = value[5];
    const list = [value2, value3, value2, value3];
    let value4 = value2,
      value5 = value3,
      value6 = value2,
      value7 = value3;
    const value8 = arg ? Math.max : Math.min,
      float32Array3 = new Float32Array(4);
    for (let count = 6, length = value.length; count < length; count += 6) {
      const value10 = value[count + 4],
        value11 = value[count + 5];
      isNaN(value[count]) ? (Util.pointBoundingBox(value10, value11, list), value5 > value11 ? (value4 = value10, value5 = value11) : value5 === value11 && (value4 = value8(value4, value10)), value7 < value11 ? (value6 = value10, value7 = value11) : value7 === value11 && (value6 = value8(value6, value10))) : (float32Array3.set(const_ue, 0), Util.bezierBoundingBox(value2, value3, ...value.slice(count, count + 6), float32Array3), Util.rectBoundingBox(...float32Array3, list), value5 > float32Array3[1] ? (value4 = float32Array3[0], value5 = float32Array3[1]) : value5 === float32Array3[1] && (value4 = value8(value4, float32Array3[0])), value7 < float32Array3[3] ? (value6 = float32Array3[2], value7 = float32Array3[3]) : value7 === float32Array3[3] && (value6 = value8(value6, float32Array3[2]))), value2 = value10, value3 = value11;
    }
    const value9 = this.#e;
    value9[0] = list[0] - this.#s, value9[1] = list[1] - this.#s, value9[2] = list[2] - list[0] + 2 * this.#s, value9[3] = list[3] - list[1] + 2 * this.#s, this.firstPoint = [value4, value5], this.lastPoint = [value6, value7];
  }
  get box() {
    return this.#e;
  }
  newOutliner(arg, arg2, arg3, arg4, arg5, arg6, arg7 = 0) {
    return new Class_Ue(arg, arg2, arg3, arg4, arg5, arg6, arg7);
  }
  updateThickness(arg) {
    const newOutline = this.getNewOutline(arg);
    return this.#a = newOutline.#a, this.#r = newOutline.#r, this.#e.set(newOutline.#e), this.firstPoint = newOutline.firstPoint, this.lastPoint = newOutline.lastPoint, this.#e;
  }
  getNewOutline(arg, arg2) {
    const [value, value2, value3, value4] = this.#e,
      [value5, value6, value7, value8] = this.#t,
      value9 = value3 * value7,
      value10 = value4 * value8,
      value11 = value * value7 + value5,
      value12 = value2 * value8 + value6,
      value13 = this.#r,
      value14 = this.newOutliner(value13[0] * value9 + value11, value13[1] * value10 + value12, this.#t, this.#n, arg, this.#i, arg2 ?? this.#s);
    for (let count = 2, length = value13.length; count < length; count += 2) value14.add(value13[count] * value9 + value11, value13[count + 1] * value10 + value12);
    return value14.getOutlines();
  }
}

function fn_Ha(arg) {
  return {
    bbox: arg.box,
    root: {
      viewBox: "0 0 1 1"
    },
    rootClass: {
      highlight: !0,
      free: arg.isFree
    },
    path: {
      d: arg.toSVGPath()
    }
  };
}

function fn_Sa2(arg, dataMainRotation) {
  const {
    focusOutline
  } = arg;
  return {
    bbox: Class_j._rotateBox(focusOutline.box, dataMainRotation),
    root: {
      "data-main-rotation": dataMainRotation
    },
    rootClass: {
      highlightOutline: !0,
      free: arg.isFree
    },
    path: {
      d: focusOutline.toSVGPath()
    }
  };
}

class HighlightOutliner {
  #t;
  #e;
  #s;
  #i = [];
  #r = [];
  constructor(arg, arg2 = 0, arg3 = 0, arg4 = !0) {
    const value = const_ue.slice(),
      value2 = 10 ** -4;
    for (const {
      x: item,
      y: item2,
      width,
      height
    } of arg) {
      const value10 = Math.floor((item - arg2) / value2) * value2,
        value11 = Math.ceil((item + width + arg2) / value2) * value2,
        value12 = Math.floor((item2 - arg2) / value2) * value2,
        value13 = Math.ceil((item2 + height + arg2) / value2) * value2,
        list2 = [value10, value12, value13, !0],
        list3 = [value11, value12, value13, !1];
      this.#i.push(list2, list3), Util.rectBoundingBox(value10, value12, value11, value13, value);
    }
    const value3 = value[2] - value[0] + 2 * arg3,
      value4 = value[3] - value[1] + 2 * arg3,
      value5 = value[0] - arg3,
      value6 = value[1] - arg3;
    let value7 = arg4 ? -1 / 0 : 1 / 0,
      value8 = 1 / 0;
    const value9 = this.#i.at(arg4 ? -1 : -2),
      list = [value9[0], value9[2]];
    for (const item of this.#i) {
      const [value10, value11, value12, value13] = item;
      !value13 && arg4 ? value11 < value8 ? (value8 = value11, value7 = value10) : value11 === value8 && (value7 = Math.max(value7, value10)) : value13 && !arg4 && (value11 < value8 ? (value8 = value11, value7 = value10) : value11 === value8 && (value7 = Math.min(value7, value10))), item[0] = (value10 - value5) / value3, item[1] = (value11 - value6) / value4, item[2] = (value12 - value6) / value4;
    }
    this.#t = new Float32Array([value5, value6, value3, value4]), this.#e = [value7, value8], this.#s = list;
  }
  getOutlines() {
    this.#i.sort((value, value2) => value[0] - value2[0] || value[1] - value2[1] || value[2] - value2[2]);
    const list = [];
    for (const item of this.#i) item[3] ? (list.push(...this.#c(item)), this.#o(item)) : (this.#l(item), list.push(...this.#c(item)));
    return this.#n(list);
  }
  #n(arg) {
    const list = [],
      set2 = new Set();
    for (const item of arg) {
      const [value, value2, value3] = item;
      list.push([value, value2, item], [value, value3, item]);
    }
    list.sort((value, value2) => value[1] - value2[1] || value[0] - value2[0]);
    for (let count = 0, length = list.length; count < length; count += 2) {
      const value = list[count][2],
        value2 = list[count + 1][2];
      value.push(value2), value2.push(value), set2.add(value), set2.add(value2);
    }
    const list2 = [];
    for (; set2.size > 0;) {
      const value = set2.values().next().value;
      let [value2, value3, value4, value5, value6] = value;
      set2.delete(value);
      let value7 = value2,
        value8 = value3;
      const list3 = [value2, value4];
      for (list2.push(list3);;) {
        let value9;
        if (set2.has(value5)) value9 = value5;else if (set2.has(value6)) value9 = value6;else break;
        set2.delete(value9), [value2, value3, value4, value5, value6] = value9, value7 !== value2 && (list3.push(value7, value8, value2, value8 === value3 ? value3 : value4), value7 = value2), value8 = value8 === value3 ? value4 : value3;
      }
      list3.push(value7, value8);
    }
    return new Class_lr2(list2, this.#t, this.#e, this.#s);
  }
  #a(arg) {
    const value = this.#r;
    let count = 0,
      value2 = value.length - 1;
    for (; count <= value2;) {
      const value3 = count + value2 >> 1,
        value4 = value[value3][0];
      if (value4 === arg) return value3;
      value4 < arg ? count = value3 + 1 : value2 = value3 - 1;
    }
    return value2 + 1;
  }
  #o([, arg, arg2]) {
    const value = this.#a(arg);
    this.#r.splice(value, 0, [arg, arg2]);
  }
  #l([, arg, arg2]) {
    const value = this.#a(arg);
    for (let value2 = value; value2 < this.#r.length; value2++) {
      const [value3, value4] = this.#r[value2];
      if (value3 !== arg) break;
      if (value3 === arg && value4 === arg2) {
        this.#r.splice(value2, 1);
        return;
      }
    }
    for (let value2 = value - 1; value2 >= 0; value2--) {
      const [value3, value4] = this.#r[value2];
      if (value3 !== arg) break;
      if (value3 === arg && value4 === arg2) {
        this.#r.splice(value2, 1);
        return;
      }
    }
  }
  #c(arg) {
    const [value, value2, value3] = arg,
      list = [[value, value2, value3]],
      value4 = this.#a(value3);
    for (let count = 0; count < value4; count++) {
      const [value5, value6] = this.#r[count];
      for (let count2 = 0, length = list.length; count2 < length; count2++) {
        const [, value7, value8] = list[count2];
        if (!(value6 <= value7 || value8 <= value5)) {
          if (value7 >= value5) {
            if (value8 > value6) list[count2][1] = value6;else {
              if (length === 1) return [];
              list.splice(count2, 1), count2--, length--;
            }
            continue;
          }
          list[count2][2] = value5, value8 > value6 && list.push([value, value6, value8]);
        }
      }
    }
    return list;
  }
}

class Class_lr2 extends Class_j {
  #t;
  #e = null;
  #s;
  constructor(arg, arg2, firstPoint, lastPoint) {
    super(), this.#s = arg, this.#t = arg2, this.firstPoint = firstPoint, this.lastPoint = lastPoint;
  }
  static build(arg, arg2) {
    const outlines = new HighlightOutliner(arg, .001).getOutlines();
    return outlines.#e = arg, outlines.focusOutline = new HighlightOutliner(arg, .0025, .001, arg2).getOutlines(), outlines;
  }
  get isFree() {
    return !1;
  }
  get defaultSVGProperties() {
    return fn_Ha(this);
  }
  getFocusSVGProperties(arg) {
    return fn_Sa2(this, arg);
  }
  updateRotation(dataMainRotation) {
    return {
      root: {
        "data-main-rotation": dataMainRotation
      }
    };
  }
  serializeQuadPoints([arg, arg2], [arg3, arg4]) {
    const value = this.#e,
      float32Array3 = new Float32Array(value.length * 8);
    let count = 0;
    for (const {
      x: item,
      y: item2,
      width,
      height
    } of value) {
      const value2 = item * arg3 + arg,
        value3 = (1 - item2) * arg4 + arg2;
      float32Array3[count] = float32Array3[count + 4] = value2, float32Array3[count + 1] = float32Array3[count + 3] = value3, float32Array3[count + 2] = float32Array3[count + 6] = value2 + width * arg3, float32Array3[count + 5] = float32Array3[count + 7] = value3 - height * arg4, count += 8;
    }
    return float32Array3;
  }
  toSVGPath() {
    const list = [];
    for (const item of this.#s) {
      let [value, value2] = item;
      list.push(`M${value} ${value2}`);
      for (let count = 2; count < item.length; count += 2) {
        const value3 = item[count],
          value4 = item[count + 1];
        value3 === value ? (list.push(`V${value4}`), value2 = value4) : value4 === value2 && (list.push(`H${value3}`), value = value3);
      }
      list.push("Z");
    }
    return list.join(" ");
  }
  serialize([arg, arg2, arg3, arg4], arg5) {
    const list = [],
      value = arg3 - arg,
      value2 = arg4 - arg2;
    for (const item of this.#s) {
      const array = new Array(item.length);
      for (let count = 0; count < item.length; count += 2) array[count] = arg + item[count] * value, array[count + 1] = arg4 - item[count + 1] * value2;
      list.push(array);
    }
    return list;
  }
  get box() {
    return this.#t;
  }
}

class Class_Hr extends Class_Ue {
  newFreeDrawOutline(arg, arg2, arg3, arg4, arg5, arg6) {
    return new Class_Sr2(arg, arg2, arg3, arg4, arg5, arg6);
  }
}

class Class_Zh2 {
  #t;
  #e;
  constructor(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
    this.#t = new Class_Hr(arg, arg2, arg3, arg4, arg5, arg6, arg7), this.#e = arg5;
  }
  add(arg, arg2) {
    return this.#t.add(arg, arg2) ? {
      path: {
        d: this.#t.toSVGPath()
      }
    } : null;
  }
  addPoints(arg) {
    let value = !1;
    for (let count = 0, length = arg.length; count < length; count += 2) value = this.#t.add(arg[count], arg[count + 1]) || value;
    return value ? {
      path: {
        d: this.#t.toSVGPath()
      }
    } : null;
  }
  end(arg, arg2) {
    return arg === void 0 ? null : this.add(arg, arg2);
  }
  isEmpty() {
    return this.#t.isEmpty();
  }
  isCancellable() {
    return this.#t.isCancellable();
  }
  removeLastElement() {
    return this.#t.removeLastElement();
  }
  updateProperty(arg, arg2) {
    return null;
  }
  getOutlines() {
    const outlines = this.#t.getOutlines();
    return outlines.buildFocusOutline(2 * this.#e), outlines;
  }
  get defaultSVGProperties() {
    return {
      bbox: [0, 0, 1, 1],
      root: {
        viewBox: "0 0 1 1"
      },
      rootClass: {
        highlight: !0,
        free: !0
      },
      path: {
        d: this.#t.toSVGPath()
      }
    };
  }
}

class Class_Sr2 extends Class_ja {
  static #t = 1.5;
  newOutliner(arg, arg2, arg3, arg4, arg5, arg6, arg7 = 0) {
    return new Class_Hr(arg, arg2, arg3, arg4, arg5, arg6, arg7);
  }
  get isFree() {
    return !0;
  }
  buildFocusOutline(arg) {
    this.focusOutline = this.getNewOutline(arg / 2 + Class_Sr2.#t, .0025);
  }
  get defaultSVGProperties() {
    return fn_Ha(this);
  }
  getFocusSVGProperties(arg) {
    return fn_Sa2(this, arg);
  }
  get focusMustRemoveSelfIntersections() {
    return !0;
  }
  updateRotation(dataMainRotation) {
    return {
      root: {
        "data-main-rotation": dataMainRotation
      }
    };
  }
  updateProperty(arg, arg2) {
    if (arg !== "thickness") return null;
    const value = this.updateThickness(arg2 / 2);
    return this.buildFocusOutline(arg2), value;
  }
  getPathResizedSVGProperties() {
    return {
      path: {
        d: this.toSVGPath()
      }
    };
  }
}

class Class_Gr extends Class_jr {
  constructor(arg = null) {
    super(), super.updateProperties(arg);
  }
  updateSVGProperty(arg, arg2) {
    arg !== "thickness" && super.updateSVGProperty(arg, arg2);
  }
  clone() {
    const value = new Class_Gr();
    return value.updateAll(this), value;
  }
}

class Class_re2 extends Class_et {
  #t = null;
  #e = 0;
  #s = null;
  #i = 0;
  #r = "";
  #n = "";
  static _DEFAULT_OPACITY = 1;
  static _DEFAULT_THICKNESS = 12;
  static _defaultDrawingOptions = null;
  static _type = "highlight";
  static _editorType = AnnotationEditorType.HIGHLIGHT;
  static get _keyboardManager() {
    const prototype = Class_re2.prototype;
    return shadow(this, "_keyboardManager", new Class_Kt([[["ArrowLeft"], prototype._moveCaret, {
      args: [0]
    }], [["ArrowRight"], prototype._moveCaret, {
      args: [1]
    }], [["ArrowUp"], prototype._moveCaret, {
      args: [2]
    }], [["ArrowDown"], prototype._moveCaret, {
      args: [3]
    }]]));
  }
  constructor(arg) {
    super({
      ...arg,
      name: "highlightEditor"
    }), this.#t = arg.anchorNode || null, this.#e = arg.anchorOffset || 0, this.#s = arg.focusNode || null, this.#i = arg.focusOffset || 0, this.#r = arg.methodOfCreation || (this._drawOutlines?.isFree ? "main_toolbar" : ""), this.#n = arg.text || "", this._isDraggable = !1, this.defaultL10nId = "pdfjs-editor-highlight-editor", this.rotate();
  }
  static initialize(arg, arg2) {
    Class_H.initialize(arg, arg2), this._defaultDrawingOptions ||= new Class_Gr({
      fill: arg2.highlightColors?.values().next().value || "#fff066",
      "fill-opacity": Class_re2._DEFAULT_OPACITY,
      thickness: Class_re2._DEFAULT_THICKNESS
    });
  }
  static getDefaultDrawingOptions(arg) {
    const value = this._defaultDrawingOptions.clone();
    return value.updateProperties(arg), value;
  }
  static get typesMap() {
    return shadow(this, "typesMap", new Map([[AnnotationEditorParamsType.HIGHLIGHT_COLOR, "fill"], [AnnotationEditorParamsType.HIGHLIGHT_THICKNESS, "thickness"]]));
  }
  static get isDrawer() {
    return !1;
  }
  static get _hasClipPath() {
    return !0;
  }
  static get _hasDrawClass() {
    return !1;
  }
  _addOutlines(arg) {
    const {
      boxes,
      drawOutlines
    } = arg;
    !boxes && !drawOutlines || (this._drawingOptions ||= arg.drawingOptions || Class_re2.getDefaultDrawingOptions(), boxes && (arg = {
      ...arg,
      drawOutlines: Class_lr2.build(boxes, this._uiManager.direction === "ltr")
    }), super._addOutlines(arg));
  }
  get colorType() {
    return AnnotationEditorParamsType.HIGHLIGHT_COLOR;
  }
  get color() {
    return this._drawingOptions.fill;
  }
  get opacity() {
    return this._drawingOptions["fill-opacity"];
  }
  get _opacityName() {
    return "fill-opacity";
  }
  get _drawRotation() {
    return this._drawOutlines?.isFree ? this.rotation : 0;
  }
  get isResizable() {
    return !1;
  }
  get _mustBeDisabledOnCommit() {
    return !1;
  }
  get _mustFixPosition() {
    return !this._drawOutlines?.isFree;
  }
  get telemetryInitialData() {
    return {
      action: "added",
      type: this._drawOutlines.isFree ? "free_highlight" : "highlight",
      color: this._uiManager.getNonHCMColorName(this.color),
      thickness: this._drawingOptions.thickness,
      methodOfCreation: this.#r
    };
  }
  get telemetryFinalData() {
    return {
      type: "highlight",
      color: this._uiManager.getNonHCMColorName(this.color)
    };
  }
  static computeTelemetryFinalData(arg) {
    return {
      numberOfColors: arg.get("color").size
    };
  }
  translateInPage(arg, arg2) {}
  get toolbarPosition() {
    return this.#a(this._drawOutlines.focusOutline.lastPoint);
  }
  get commentButtonPosition() {
    return this.#a(this._drawOutlines.firstPoint);
  }
  #a([arg, arg2]) {
    const [value, value2, value3, value4] = this._drawOutlines.box;
    return [(arg - value) / value3, (arg2 - value2) / value4];
  }
  updateParams(arg, thickness) {
    switch (arg) {
      case AnnotationEditorParamsType.HIGHLIGHT_COLOR:
        this._updateColorAndOpacity(thickness, Class_re2._DEFAULT_OPACITY, arg), this._reportTelemetry({
          action: "color_changed",
          color: this._uiManager.getNonHCMColorName(thickness)
        }, !0);
        break;
      case AnnotationEditorParamsType.HIGHLIGHT_THICKNESS:
        super.updateParams(arg, thickness), this._reportTelemetry({
          action: "thickness_changed",
          thickness
        }, !0);
        break;
    }
  }
  get propertiesToUpdate() {
    const propertiesToUpdate = super.propertiesToUpdate;
    return propertiesToUpdate.push([AnnotationEditorParamsType.HIGHLIGHT_FREE, this._drawOutlines.isFree]), propertiesToUpdate;
  }
  get toolbarButtons() {
    return this._uiManager.highlightColors ? (this._colorPicker = new ColorPicker({
      editor: this
    }), [["colorPicker", this._colorPicker]]) : super.toolbarButtons;
  }
  fixAndSetPosition() {
    return super.fixAndSetPosition(this._drawRotation);
  }
  getRect(arg, arg2) {
    return super.getRect(arg, arg2, this._drawRotation);
  }
  onceAdded(arg) {
    this.annotationElementId || this.parent.addUndoableEditor(this), arg && this.div.focus();
  }
  remove() {
    this._reportTelemetry({
      action: "deleted"
    }), super.remove();
  }
  render() {
    if (this.div) return this.div;
    const value = super.render();
    return this.#n && (value.setAttribute("aria-label", this.#n), value.setAttribute("role", "mark")), this._drawOutlines.isFree ? value.classList.add("free") : value.addEventListener("keydown", this.#o.bind(this), {
      signal: this._uiManager._signal
    }), this.enableEditing(), value;
  }
  #o(arg) {
    Class_re2._keyboardManager.exec(this, arg);
  }
  _moveCaret(arg) {
    switch (this.parent.unselect(this), arg) {
      case 0:
      case 2:
        this.#l(!0);
        break;
      case 1:
      case 3:
        this.#l(!1);
        break;
    }
  }
  #l(arg) {
    if (!this.#t) return;
    const selection = window.getSelection();
    arg ? selection.setPosition(this.#t, this.#e) : selection.setPosition(this.#s, this.#i);
  }
  unselect() {
    super.unselect(), this._drawOutlines.isFree || this.#l(!1);
  }
  static createDrawerInstance({
    x: arg,
    y: arg2,
    box,
    parent,
    isLTR
  }) {
    return new Class_Zh2(arg, arg2, box, parent.scale, this._defaultDrawingOptions.thickness / 2, isLTR, .001);
  }
  static _getDrawingTarget(arg, {
    target
  }) {
    return target.closest(".textLayer");
  }
  static _getPointerCoords({
    x: arg,
    y: arg2
  }) {
    return [arg, arg2];
  }
  static _addDrawingListeners(arg, signal) {
    arg.classList.add("free"), signal.addEventListener("abort", () => arg.classList.remove("free"), {
      once: !0
    }), window.addEventListener("blur", () => this._endDraw(null), {
      signal
    }), window.addEventListener("pointerdown", stopEvent, {
      capture: !0,
      passive: !1,
      signal
    });
  }
  static _endDrawingSession(arg = !1) {
    return this.endDrawing(arg);
  }
  createDrawingOptions({
    color,
    opacity,
    thickness
  }) {
    const {
      _defaultDrawingOptions,
      _DEFAULT_OPACITY
    } = Class_re2;
    this._drawingOptions = Class_re2.getDefaultDrawingOptions({
      fill: Util.makeHexColor(...color),
      "fill-opacity": opacity || _DEFAULT_OPACITY,
      thickness: thickness || _defaultDrawingOptions.thickness
    });
  }
  static deserializeDraw(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
    const {
      quadPoints
    } = arg6;
    if (quadPoints) {
      const list = [];
      for (let count = 0, length = quadPoints.length; count < length; count += 8) list.push({
        x: (quadPoints[count] - arg) / arg3,
        y: 1 - (quadPoints[count + 1] - arg2) / arg4,
        width: (quadPoints[count + 2] - quadPoints[count]) / arg3,
        height: (quadPoints[count + 1] - quadPoints[count + 5]) / arg4
      });
      return Class_lr2.build(list, arg7.direction === "ltr");
    }
    const thickness = arg6.thickness || this._defaultDrawingOptions.thickness,
      value = (arg6.inkLists || arg6.outlines.points)[0],
      value2 = new Class_Hr(value[0] - arg, arg4 - (value[1] - arg2), [0, 0, arg3, arg4], 1, thickness / 2, !0, .001);
    for (let count = 0, length = value.length; count < length; count += 2) value2.add(value[count] - arg, arg4 - (value[count + 1] - arg2));
    const outlines = value2.getOutlines();
    return outlines.buildFocusOutline(thickness), outlines;
  }
  static async deserialize(arg, arg2, arg3) {
    let _initialData = null;
    if (arg instanceof Class_La) {
      const {
        data: {
          quadPoints,
          rect,
          rotation,
          id: annotationElementId,
          color,
          opacity,
          popupRef,
          richText,
          contentsObj,
          creationDate,
          modificationDate
        },
        parent: {
          page: {
            pageNumber
          }
        }
      } = arg;
      _initialData = arg = {
        annotationType: AnnotationEditorType.HIGHLIGHT,
        color: Array.from(color),
        opacity,
        quadPoints,
        pageIndex: pageNumber - 1,
        rect: rect.slice(0),
        rotation,
        annotationElementId,
        id: annotationElementId,
        deleted: !1,
        popupRef,
        richText,
        comment: contentsObj?.str || null,
        creationDate,
        modificationDate
      };
    } else if (arg instanceof Class_Br) {
      const {
        data: {
          inkLists,
          rect,
          rotation,
          id: annotationElementId,
          color,
          borderStyle: {
            rawWidth
          },
          popupRef,
          richText,
          contentsObj,
          creationDate,
          modificationDate
        },
        parent: {
          page: {
            pageNumber
          }
        }
      } = arg;
      _initialData = arg = {
        annotationType: AnnotationEditorType.HIGHLIGHT,
        color: Array.from(color),
        thickness: rawWidth,
        inkLists,
        pageIndex: pageNumber - 1,
        rect: rect.slice(0),
        rotation,
        annotationElementId,
        id: annotationElementId,
        deleted: !1,
        popupRef,
        richText,
        comment: contentsObj?.str || null,
        creationDate,
        modificationDate
      };
    }
    const value = await super.deserialize(arg, arg2, arg3);
    return value._initialData = _initialData, arg.comment && value.setCommentData(arg), value;
  }
  serialize(arg = !1) {
    if (this.isEmpty() || arg) return null;
    if (this.deleted) return this.serializeDeleted();
    const value = super.serialize(arg);
    return Object.assign(value, {
      color: Class_H._colorManager.convert(this._uiManager.getNonHCMColor(this.color)),
      opacity: this.opacity,
      thickness: this._drawingOptions.thickness,
      quadPoints: this._drawOutlines.serializeQuadPoints(this.pageTranslation, this.pageDimensions),
      outlines: this._drawOutlines.serialize(value.rect, this._drawRotation)
    }), this.addComment(value), this.annotationElementId && !this.#c(value) ? null : (value.id = this.annotationElementId, value);
  }
  #c(arg) {
    const {
      color
    } = this._initialData;
    return this.hasEditedComment || arg.color.some((item, index) => item !== color[index]);
  }
  renderAnnotationElement(arg) {
    return this.deleted ? (arg.hide(), null) : (arg.updateEdited({
      rect: this.getPDFRect(),
      popup: this.comment
    }), null);
  }
}

class Class_Se {
  static #t = 10;
  static #e = 1e3 / 180;
  static #s = 100;
  static #i = .001;
  #r;
  #n;
  #a;
  constructor(arg, arg2, arg3) {
    this.#r = [arg, arg2, arg3], this.#n = this.#a = arg3;
  }
  add(arg, arg2, arg3) {
    const value = this.#r,
      value2 = value.at(-1);
    arg3 = arg3 > value2 ? arg3 : value2 + Class_Se.#i, value.push(arg, arg2, arg3);
    const value3 = this.#o(arg3 - Class_Se.#t, !0),
      length = this.#l(this.#a - Class_Se.#t);
    return length >= value.length / 2 && (value.copyWithin(0, length), value.length -= length), value3;
  }
  get pendingPoints() {
    return this.#o(1 / 0, !1);
  }
  end() {
    return this.#o(1 / 0, !0);
  }
  #o(arg, arg2) {
    const value = this.#r,
      value2 = this.#n,
      value3 = value.at(-1),
      list = [],
      value4 = this.#a;
    for (let value5 = this.#l(value4) + 3; value5 < value.length; value5 += 3) {
      const value6 = value[value5 - 1],
        value7 = value[value5 + 2] - value6,
        value8 = Math.min(Math.ceil(value7 / Class_Se.#e), Class_Se.#s);
      for (let count = 1; count <= value8; count++) {
        const value9 = count === value8 ? value[value5 + 2] : value6 + value7 * count / value8;
        if (value9 <= value4) continue;
        if (value9 > arg) return list;
        const value10 = Math.min(Class_Se.#t, value9 - value2, value3 - value9);
        this.#c(value9 - value10, value9 + value10, list), arg2 && (this.#a = value9);
      }
    }
    return list;
  }
  #l(arg) {
    const value = this.#r;
    let count = 0,
      value2 = value.length / 3 - 1;
    for (; count < value2;) {
      const value3 = count + value2 + 1 >> 1;
      value[3 * value3 + 2] <= arg ? count = value3 : value2 = value3 - 1;
    }
    return 3 * count;
  }
  #c(arg, arg2, arg3) {
    const value = this.#r,
      value2 = this.#l(arg);
    let count = 0,
      count2 = 0,
      count3 = 0;
    for (let value3 = value2; value3 < value.length - 3 && value[value3 + 2] < arg2; value3 += 3) {
      const value4 = value[value3],
        value5 = value[value3 + 1],
        value6 = value[value3 + 2],
        value7 = value[value3 + 5],
        value8 = Math.max(value6, arg),
        value9 = Math.min(value7, arg2);
      if (value9 <= value8) continue;
      const value10 = value9 - value8,
        value11 = (value8 + value9 - 2 * value6) / (value7 - value6);
      count += value10 * (value4 + value11 * (value[value3 + 3] - value4) / 2), count2 += value10 * (value5 + value11 * (value[value3 + 4] - value5) / 2), count3 += value10;
    }
    count3 === 0 ? arg3.push(value[value2], value[value2 + 1]) : arg3.push(count / count3, count2 / count3);
  }
}

function fn_we(arg, arg2) {
  return `${Class_j.svgRound(arg[arg2])} ${Class_j.svgRound(arg[arg2 + 1])}`;
}

function fn_Ga(arg, arg2, arg3) {
  for (let value = arg3, length = arg2.length; value < length; value += 6) arg.push(`C${fn_we(arg2, value)} ${fn_we(arg2, value + 2)} ${fn_we(arg2, value + 4)}`);
}

function fn_Js2(arg) {
  const value = `M${fn_we(arg, 4)}`;
  if (arg.length === 6) return `${value}Z`;
  if (arg.length === 12 && isNaN(arg[6])) return `${value}L${fn_we(arg, 10)}`;
  const list = [value];
  return fn_Ga(list, arg, 6), list.join("");
}

class Class_td {
  #t = new Float64Array(6);
  #e = new Float64Array(2);
  #s;
  #i;
  #r;
  #n = null;
  #a;
  #o;
  #l = 1;
  #c = new Float64Array(2);
  #u = "";
  #h = 0;
  #f = new Class_Rs2();
  #p;
  #m;
  constructor(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
    this.#p = arg3, this.#m = arg4, this.#r = arg5, this.#a = arg6, this.#i = [], this.#d(arg, arg2, arg7);
  }
  #d(arg, arg2, arg3) {
    [arg, arg2] = this.#g(arg, arg2);
    const line = this.#s = [NaN, NaN, NaN, NaN, arg, arg2];
    this.#o = [arg, arg2], this.#i.push({
      line,
      points: this.#o
    }), this.#t.set(line, 0), this.#h = 0, this.#l = 1, this.#c.set(this.#e), this.#n = arg3 === void 0 ? null : new Class_Se(arg, arg2, arg3);
  }
  updateProperty(arg, arg2) {
    arg === "stroke-width" && (this.#a = arg2);
  }
  #g(arg, arg2) {
    return Class_j._normalizePoint(arg, arg2, this.#p, this.#m, this.#r, this.#e);
  }
  isEmpty() {
    return !this.#i?.length;
  }
  isCancellable() {
    return this.#l <= 5;
  }
  add(arg, arg2, arg3) {
    return this.#v(arg, arg2, arg3), {
      path: {
        d: this.#_()
      }
    };
  }
  addPoints(arg, arg2) {
    for (let count = 0, length = arg.length; count < length; count += 2) this.#v(arg[count], arg[count + 1], arg2?.[count / 2]);
    return {
      path: {
        d: this.#_()
      }
    };
  }
  #v(arg, arg2, arg3) {
    [arg, arg2] = this.#g(arg, arg2);
    const [value, value2] = this.#c;
    this.#y(arg, arg2, value, value2) || (this.#l++, this.#c.set(this.#e)), this.#n ? this.#b(this.#n.add(arg, arg2, arg3)) : this.#w(arg, arg2);
  }
  #y(arg, arg2, arg3, arg4) {
    return Math.hypot(this.#p * (arg - arg3), this.#m * (arg2 - arg4)) <= 2;
  }
  #b(arg) {
    for (let count = 0, length = arg.length; count < length; count += 2) this.#w(arg[count], arg[count + 1]);
  }
  #w(arg, arg2) {
    const [,, value, value2, value3, value4] = this.#t;
    this.#y(arg, arg2, value3, value4) || (this.#o.push(arg, arg2), isNaN(value) ? this.#s.push(NaN, NaN, NaN, NaN, arg, arg2) : (isNaN(this.#t[0]) && this.#s.splice(6, 6), Class_j.createBezierPoints(value, value2, value3, value4, arg, arg2, this.#s)), this.#t.copyWithin(0, 2), this.#t[4] = arg, this.#t[5] = arg2);
  }
  #A() {
    const value = this.#s;
    if (this.#o.length < 6 || this.#h === value.length) return;
    const list = [this.#u];
    this.#h === 0 && (list.push(`M${fn_we(value, 4)}`), this.#h = 6), fn_Ga(list, value, this.#h), this.#u = list.join(""), this.#h = value.length;
  }
  #S() {
    if (this.#s) {
      if (this.#n && (this.#b(this.#n.end()), this.#n = null), this.#o.length < 6) this.#u += fn_Js2(this.#s);else {
        const [,, value, value2, value3, value4] = this.#t;
        Class_j.createBezierPoints(value, value2, value3, value4, value3, value4, this.#s), this.#A();
      }
      this.#s = this.#o = null;
    }
  }
  end(arg, arg2, arg3) {
    return this.#s && arg !== void 0 && this.#v(arg, arg2, arg3), this.#S(), {
      path: {
        d: this.#u
      }
    };
  }
  startNew(arg, arg2, arg3, arg4, arg5, arg6) {
    this.#p = arg3, this.#m = arg4, this.#r = arg5;
    const value = this.#i.at(-1);
    return value && (value.line = new Float32Array(value.line), value.points = new Float32Array(value.points)), this.#d(arg, arg2, arg6), null;
  }
  getLastElement() {
    return this.#i.at(-1);
  }
  setLastElement(arg) {
    return this.#i ? (this.#i.push(arg), this.#u += fn_Js2(arg.line), {
      path: {
        d: this.#u
      }
    }) : this.#f.setLastElement(arg);
  }
  removeLastElement() {
    return this.#i ? (this.#s = this.#o = this.#n = null, this.#i.pop(), this.#u = this.#i.map(({
      line
    }) => fn_Js2(line)).join(""), {
      path: {
        d: this.#u
      }
    }) : this.#f.removeLastElement();
  }
  #_() {
    this.#A();
    const list = [this.#u];
    this.#h === 0 && (list.push(`M${fn_we(this.#s, 4)}`), this.#o.length === 4 && list.push(`L${fn_we(this.#s, 10)}`));
    let pendingPoints = this.#n?.pendingPoints;
    pendingPoints?.length || (pendingPoints = this.#e);
    for (let count = 0, length = pendingPoints.length; count < length; count += 2) list.push(`L${fn_we(pendingPoints, count)}`);
    return list.join("");
  }
  getOutlines(arg, arg2, arg3, arg4) {
    this.#S();
    const value = this.#i.at(-1);
    return value.line = new Float32Array(value.line), value.points = new Float32Array(value.points), this.#f.build(this.#i, arg, arg2, arg3, this.#r, this.#a, arg4), this.#t = null, this.#s = null, this.#i = null, this.#u = null, this.#f;
  }
  get defaultSVGProperties() {
    return {
      root: {
        viewBox: "0 0 10000 10000"
      },
      rootClass: {
        draw: !0
      },
      bbox: [0, 0, 1, 1]
    };
  }
}

class Class_Rs2 extends Class_j {
  #t;
  #e = 0;
  #s;
  #i;
  #r;
  #n;
  #a;
  #o;
  #l;
  build(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
    this.#r = arg2, this.#n = arg3, this.#a = arg4, this.#o = arg5, this.#l = arg6, this.#s = arg7 ?? 0, this.#i = arg, this.#h();
  }
  get thickness() {
    return this.#l;
  }
  setLastElement(arg) {
    return this.#i.push(arg), {
      path: {
        d: this.toSVGPath()
      }
    };
  }
  removeLastElement() {
    return this.#i.pop(), {
      path: {
        d: this.toSVGPath()
      }
    };
  }
  toSVGPath() {
    return this.#i.map(({
      line
    }) => fn_Js2(line)).join("");
  }
  serialize([arg, arg2, arg3, arg4], arg5) {
    const lines = [],
      points = [],
      [value, value2, value3, value4] = this.#u();
    let value5, value6, value7, value8, value9, value10, value11, value12, _rescaleAndSwap;
    switch (this.#o) {
      case 0:
        _rescaleAndSwap = Class_j._rescale, value5 = arg, value6 = arg2 + arg4, value7 = arg3, value8 = -arg4, value9 = arg + value * arg3, value10 = arg2 + (1 - value2 - value4) * arg4, value11 = arg + (value + value3) * arg3, value12 = arg2 + (1 - value2) * arg4;
        break;
      case 90:
        _rescaleAndSwap = Class_j._rescaleAndSwap, value5 = arg, value6 = arg2, value7 = arg3, value8 = arg4, value9 = arg + value2 * arg3, value10 = arg2 + value * arg4, value11 = arg + (value2 + value4) * arg3, value12 = arg2 + (value + value3) * arg4;
        break;
      case 180:
        _rescaleAndSwap = Class_j._rescale, value5 = arg + arg3, value6 = arg2, value7 = -arg3, value8 = arg4, value9 = arg + (1 - value - value3) * arg3, value10 = arg2 + value2 * arg4, value11 = arg + (1 - value) * arg3, value12 = arg2 + (value2 + value4) * arg4;
        break;
      case 270:
        _rescaleAndSwap = Class_j._rescaleAndSwap, value5 = arg + arg3, value6 = arg2 + arg4, value7 = -arg3, value8 = -arg4, value9 = arg + (1 - value2 - value4) * arg3, value10 = arg2 + (1 - value - value3) * arg4, value11 = arg + (1 - value2) * arg3, value12 = arg2 + (1 - value) * arg4;
        break;
    }
    for (const {
      line,
      points: points2
    } of this.#i) lines.push(_rescaleAndSwap(line, value5, value6, value7, value8, arg5 ? new Array(line.length) : null)), points.push(_rescaleAndSwap(points2, value5, value6, value7, value8, arg5 ? new Array(points2.length) : null));
    return {
      lines,
      points,
      rect: [value9, value10, value11, value12]
    };
  }
  static deserialize(arg, arg2, arg3, arg4, arg5, {
    paths: {
      lines,
      points
    },
    rotation,
    thickness
  }) {
    const list = [];
    let value, value2, value3, value4, _rescaleAndSwap;
    switch (rotation) {
      case 0:
        _rescaleAndSwap = Class_j._rescale, value = -arg / arg3, value2 = arg2 / arg4 + 1, value3 = 1 / arg3, value4 = -1 / arg4;
        break;
      case 90:
        _rescaleAndSwap = Class_j._rescaleAndSwap, value = -arg2 / arg4, value2 = -arg / arg3, value3 = 1 / arg4, value4 = 1 / arg3;
        break;
      case 180:
        _rescaleAndSwap = Class_j._rescale, value = arg / arg3 + 1, value2 = -arg2 / arg4, value3 = -1 / arg3, value4 = 1 / arg4;
        break;
      case 270:
        _rescaleAndSwap = Class_j._rescaleAndSwap, value = arg2 / arg4 + 1, value2 = arg / arg3 + 1, value3 = -1 / arg4, value4 = -1 / arg3;
        break;
    }
    if (!lines) {
      lines = [];
      for (const point of points) {
        const length = point.length;
        if (length === 2) {
          lines.push(new Float32Array([NaN, NaN, NaN, NaN, point[0], point[1]]));
          continue;
        }
        if (length === 4) {
          lines.push(new Float32Array([NaN, NaN, NaN, NaN, point[0], point[1], NaN, NaN, NaN, NaN, point[2], point[3]]));
          continue;
        }
        const float32Array3 = new Float32Array(3 * length);
        lines.push(float32Array3);
        let [value6, value7, value8, value9] = point.subarray(0, 4);
        float32Array3.set([NaN, NaN, NaN, NaN, value6, value7], 0);
        for (let count = 4; count <= length; count += 2) {
          const value10 = Math.min(count, length - 2),
            value11 = point[value10],
            value12 = point[value10 + 1];
          float32Array3.set(Class_j.createBezierPoints(value6, value7, value8, value9, value11, value12), (count - 2) * 3), [value6, value7, value8, value9] = [value8, value9, value11, value12];
        }
      }
    }
    for (let count = 0, length = lines.length; count < length; count++) list.push({
      line: _rescaleAndSwap(lines[count].map(item => item ?? NaN), value, value2, value3, value4),
      points: _rescaleAndSwap(points[count].map(item => item ?? NaN), value, value2, value3, value4)
    });
    const value5 = new this.prototype.constructor();
    return value5.build(list, arg3, arg4, 1, rotation, thickness, arg5), value5;
  }
  #c(arg = this.#l) {
    const value = this.#s + arg / 2 * this.#a;
    return this.#o % 180 === 0 ? [value / this.#r, value / this.#n] : [value / this.#n, value / this.#r];
  }
  #u() {
    const [value, value2, value3, value4] = this.#t,
      [value5, value6] = this.#c(0);
    return [value + value5, value2 + value6, value3 - 2 * value5, value4 - 2 * value6];
  }
  #h() {
    const value = this.#t = float32Array.slice();
    for (const {
      line
    } of this.#i) {
      if (line.length <= 12) {
        for (let count = 4, length = line.length; count < length; count += 6) Util.pointBoundingBox(line[count], line[count + 1], value);
        continue;
      }
      let value4 = line[4],
        value5 = line[5];
      for (let count = 6, length = line.length; count < length; count += 6) {
        const [value6, value7, value8, value9, value10, value11] = line.subarray(count, count + 6);
        Util.bezierBoundingBox(value4, value5, value6, value7, value8, value9, value10, value11, value), value4 = value10, value5 = value11;
      }
    }
    const [value2, value3] = this.#c();
    value[0] = MathClamp(value[0] - value2, 0, 1), value[1] = MathClamp(value[1] - value3, 0, 1), value[2] = MathClamp(value[2] + value2, 0, 1), value[3] = MathClamp(value[3] + value3, 0, 1), value[2] -= value[0], value[3] -= value[1];
  }
  get box() {
    return this.#t;
  }
  updateProperty(arg, arg2) {
    return arg === "stroke-width" ? this.#f(arg2) : null;
  }
  #f(arg) {
    const [value, value2] = this.#c();
    this.#l = arg;
    const [value3, value4] = this.#c(),
      [list, list2] = [value3 - value, value4 - value2],
      value5 = this.#t;
    return value5[0] -= list, value5[1] -= list2, value5[2] += 2 * list, value5[3] += 2 * list2, value5;
  }
  updateParentDimensions([arg, arg2], arg3) {
    const [value, value2] = this.#c();
    this.#r = arg, this.#n = arg2, this.#a = arg3;
    const [value3, value4] = this.#c(),
      value5 = value3 - value,
      value6 = value4 - value2,
      value7 = this.#t;
    return value7[0] -= value5, value7[1] -= value6, value7[2] += 2 * value5, value7[3] += 2 * value6, value7;
  }
  updateRotation(arg) {
    return this.#e = arg, {
      path: {
        transform: this.rotationTransform
      }
    };
  }
  get viewBox() {
    return this.#t.map(Class_j.svgRound).join(" ");
  }
  get defaultProperties() {
    const [value, value2] = this.#t;
    return {
      root: {
        viewBox: this.viewBox
      },
      path: {
        "transform-origin": `${Class_j.svgRound(value)} ${Class_j.svgRound(value2)}`
      }
    };
  }
  get rotationTransform() {
    const [,, value, value2] = this.#t;
    let count = 0,
      count2 = 0,
      count3 = 0,
      count4 = 0,
      count5 = 0,
      count6 = 0;
    switch (this.#e) {
      case 90:
        count2 = value2 / value, count3 = -value / value2, count5 = value;
        break;
      case 180:
        count = -1, count4 = -1, count5 = value, count6 = value2;
        break;
      case 270:
        count2 = -value2 / value, count3 = value / value2, count6 = value2;
        break;
      default:
        return "";
    }
    return `matrix(${count} ${count2} ${count3} ${count4} ${Class_j.svgRound(count5)} ${Class_j.svgRound(count6)})`;
  }
  getPathResizingSVGProperties([arg, arg2, arg3, arg4]) {
    const [value, value2] = this.#c(),
      [value3, value4, value5, value6] = this.#t;
    if (Math.abs(value5 - value) <= Class_j.PRECISION || Math.abs(value6 - value2) <= Class_j.PRECISION) {
      const value11 = arg + arg3 / 2 - (value3 + value5 / 2),
        value12 = arg2 + arg4 / 2 - (value4 + value6 / 2);
      return {
        path: {
          "transform-origin": `${Class_j.svgRound(arg)} ${Class_j.svgRound(arg2)}`,
          transform: `${this.rotationTransform} translate(${value11} ${value12})`
        }
      };
    }
    const value7 = (arg3 - 2 * value) / (value5 - 2 * value),
      value8 = (arg4 - 2 * value2) / (value6 - 2 * value2),
      value9 = value5 / arg3,
      value10 = value6 / arg4;
    return {
      path: {
        "transform-origin": `${Class_j.svgRound(value3)} ${Class_j.svgRound(value4)}`,
        transform: `${this.rotationTransform} scale(${value9} ${value10}) translate(${Class_j.svgRound(value)} ${Class_j.svgRound(value2)}) scale(${value7} ${value8}) translate(${Class_j.svgRound(-value)} ${Class_j.svgRound(-value2)})`
      }
    };
  }
  getPathResizedSVGProperties([arg, arg2, arg3, arg4]) {
    const [value, value2] = this.#c(),
      value3 = this.#t,
      [value4, value5, value6, value7] = value3;
    if (value3[0] = arg, value3[1] = arg2, value3[2] = arg3, value3[3] = arg4, Math.abs(value6 - value) <= Class_j.PRECISION || Math.abs(value7 - value2) <= Class_j.PRECISION) {
      const value12 = arg + arg3 / 2 - (value4 + value6 / 2),
        value13 = arg2 + arg4 / 2 - (value5 + value7 / 2);
      for (const {
        line,
        points
      } of this.#i) Class_j._translate(line, value12, value13, line), Class_j._translate(points, value12, value13, points);
      return {
        root: {
          viewBox: this.viewBox
        },
        path: {
          "transform-origin": `${Class_j.svgRound(arg)} ${Class_j.svgRound(arg2)}`,
          transform: this.rotationTransform || null,
          d: this.toSVGPath()
        }
      };
    }
    const value8 = (arg3 - 2 * value) / (value6 - 2 * value),
      value9 = (arg4 - 2 * value2) / (value7 - 2 * value2),
      value10 = -value8 * (value4 + value) + arg + value,
      value11 = -value9 * (value5 + value2) + arg2 + value2;
    if (value8 !== 1 || value9 !== 1 || value10 !== 0 || value11 !== 0) for (const {
      line,
      points
    } of this.#i) Class_j._rescale(line, value10, value11, value8, value9, line), Class_j._rescale(points, value10, value11, value8, value9, points);
    return {
      root: {
        viewBox: this.viewBox
      },
      path: {
        "transform-origin": `${Class_j.svgRound(arg)} ${Class_j.svgRound(arg2)}`,
        transform: this.rotationTransform || null,
        d: this.toSVGPath()
      }
    };
  }
  getPathTranslatedSVGProperties([arg, arg2], arg3) {
    const [value, value2] = arg3,
      value3 = this.#t,
      value4 = arg - value3[0],
      value5 = arg2 - value3[1];
    if (this.#r === value && this.#n === value2) for (const {
      line,
      points
    } of this.#i) Class_j._translate(line, value4, value5, line), Class_j._translate(points, value4, value5, points);else {
      const value6 = this.#r / value,
        value7 = this.#n / value2;
      this.#r = value, this.#n = value2;
      for (const {
        line,
        points
      } of this.#i) Class_j._rescale(line, value4, value5, value6, value7, line), Class_j._rescale(points, value4, value5, value6, value7, points);
      value3[2] *= value6, value3[3] *= value7;
    }
    return value3[0] = arg, value3[1] = arg2, {
      root: {
        viewBox: this.viewBox
      },
      path: {
        d: this.toSVGPath(),
        "transform-origin": `${Class_j.svgRound(arg)} ${Class_j.svgRound(arg2)}`
      }
    };
  }
  get defaultSVGProperties() {
    const bbox = this.#t;
    return {
      root: {
        viewBox: this.viewBox
      },
      rootClass: {
        draw: !0
      },
      path: {
        d: this.toSVGPath(),
        "transform-origin": `${Class_j.svgRound(bbox[0])} ${Class_j.svgRound(bbox[1])}`,
        transform: this.rotationTransform || null
      },
      bbox
    };
  }
}

class Class_Di extends Class_jr {
  constructor(_viewParameters) {
    super(), this._viewParameters = _viewParameters, super.updateProperties({
      fill: "none",
      stroke: Class_H._defaultLineColor,
      "stroke-opacity": 1,
      "stroke-width": 1,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "stroke-miterlimit": 10
    });
  }
  updateSVGProperty(arg, realScale) {
    arg === "stroke-width" && (realScale ??= this["stroke-width"], realScale *= this._viewParameters.realScale), super.updateSVGProperty(arg, realScale);
  }
  clone() {
    const value = new Class_Di(this._viewParameters);
    return value.updateAll(this), value;
  }
}

class Class_Wr extends Class_et {
  static _type = "ink";
  static _editorType = AnnotationEditorType.INK;
  static _defaultDrawingOptions = null;
  constructor(arg) {
    super({
      ...arg,
      name: "inkEditor"
    }), this._willKeepAspectRatio = !0, this.defaultL10nId = "pdfjs-editor-ink-editor";
  }
  static initialize(arg, arg2) {
    Class_H.initialize(arg, arg2), this._defaultDrawingOptions = new Class_Di(arg2.viewParameters);
  }
  static getDefaultDrawingOptions(arg) {
    const value = this._defaultDrawingOptions.clone();
    return value.updateProperties(arg), value;
  }
  static get supportMultipleDrawings() {
    return !0;
  }
  static get typesMap() {
    return shadow(this, "typesMap", new Map([[AnnotationEditorParamsType.INK_THICKNESS, "stroke-width"], [AnnotationEditorParamsType.INK_COLOR, "stroke"], [AnnotationEditorParamsType.INK_OPACITY, "stroke-opacity"]]));
  }
  static createDrawerInstance({
    x: arg,
    y: arg2,
    box: [,, arg3, arg4],
    rotation,
    timeStamp
  }) {
    return new Class_td(arg, arg2, arg3, arg4, rotation, this._defaultDrawingOptions["stroke-width"], timeStamp);
  }
  static deserializeDraw(arg, arg2, arg3, arg4, arg5, arg6) {
    return Class_Rs2.deserialize(arg, arg2, arg3, arg4, arg5, arg6);
  }
  static async deserialize(arg, arg2, arg3) {
    let _initialData = null;
    if (arg instanceof Class_Br) {
      const {
        data: {
          inkLists,
          rect,
          rotation,
          id: annotationElementId,
          color,
          opacity,
          borderStyle: {
            rawWidth
          },
          popupRef,
          richText,
          contentsObj,
          creationDate,
          modificationDate
        },
        parent: {
          page: {
            pageNumber
          }
        }
      } = arg;
      _initialData = arg = {
        annotationType: AnnotationEditorType.INK,
        color: Array.from(color),
        thickness: rawWidth,
        opacity,
        paths: {
          points: inkLists
        },
        boxes: null,
        pageIndex: pageNumber - 1,
        rect: rect.slice(0),
        rotation,
        annotationElementId,
        id: annotationElementId,
        deleted: !1,
        popupRef,
        richText,
        comment: contentsObj?.str || null,
        creationDate,
        modificationDate
      };
    }
    const value = await super.deserialize(arg, arg2, arg3);
    return value._initialData = _initialData, arg.comment && value.setCommentData(arg), value;
  }
  get toolbarButtons() {
    return this._colorPicker ||= new Class_Cs(this), [["colorPicker", this._colorPicker]];
  }
  get colorType() {
    return AnnotationEditorParamsType.INK_COLOR;
  }
  get colorAndOpacityType() {
    return AnnotationEditorParamsType.INK_COLOR_AND_OPACITY;
  }
  get opacityType() {
    return AnnotationEditorParamsType.INK_OPACITY;
  }
  updateParams(arg, arg2) {
    if (arg === AnnotationEditorParamsType.INK_COLOR_AND_OPACITY) {
      this._updateColorAndOpacity(arg2.color, arg2.opacity);
      return;
    }
    super.updateParams(arg, arg2);
  }
  static updateDefaultParams(arg, arg2) {
    if (arg === AnnotationEditorParamsType.INK_COLOR_AND_OPACITY) {
      super.updateDefaultParams(AnnotationEditorParamsType.INK_COLOR, arg2.color), super.updateDefaultParams(AnnotationEditorParamsType.INK_OPACITY, arg2.opacity);
      return;
    }
    super.updateDefaultParams(arg, arg2);
  }
  get color() {
    return this._drawingOptions.stroke;
  }
  get opacity() {
    return this._drawingOptions["stroke-opacity"];
  }
  onScaleChanging() {
    if (!this.parent) return;
    super.onScaleChanging();
    const {
      _drawId,
      _drawingOptions,
      parent
    } = this;
    _drawingOptions.updateSVGProperty("stroke-width"), parent.drawLayer.updateProperties(_drawId, _drawingOptions.toSVGProperties());
  }
  static onScaleChangingWhenDrawing() {
    const _currentParent = this._currentParent;
    _currentParent && (super.onScaleChangingWhenDrawing(), this._defaultDrawingOptions.updateSVGProperty("stroke-width"), _currentParent.drawLayer.updateProperties(this._currentDrawId, this._defaultDrawingOptions.toSVGProperties()));
  }
  createDrawingOptions({
    color,
    thickness,
    opacity
  }) {
    this._drawingOptions = Class_Wr.getDefaultDrawingOptions({
      stroke: Util.makeHexColor(...color),
      "stroke-width": thickness,
      "stroke-opacity": opacity
    });
  }
  serialize(arg = !1) {
    if (this.isEmpty()) return null;
    if (this.deleted) return this.serializeDeleted();
    const {
        lines,
        points
      } = this.serializeDraw(arg),
      {
        _drawingOptions: {
          stroke,
          "stroke-opacity": strokeOpacity,
          "stroke-width": strokeWidth
        }
      } = this,
      value = Object.assign(super.serialize(arg), {
        color: Class_H._colorManager.convert(stroke),
        opacity: strokeOpacity,
        thickness: strokeWidth,
        paths: {
          lines,
          points
        }
      });
    return this.addComment(value), arg ? (value.isCopy = !0, value) : this.annotationElementId && !this.#t(value) ? null : (value.id = this.annotationElementId, value);
  }
  #t(arg) {
    const {
      color,
      thickness,
      opacity,
      pageIndex
    } = this._initialData;
    return this.hasEditedComment || this._hasBeenMoved || this._hasBeenResized || arg.color.some((item, index) => item !== color[index]) || arg.thickness !== thickness || arg.opacity !== opacity || arg.pageIndex !== pageIndex;
  }
  renderAnnotationElement(arg) {
    if (this.deleted) return arg.hide(), null;
    const {
      points,
      rect
    } = this.serializeDraw(!1);
    return arg.updateEdited({
      rect,
      thickness: this._drawingOptions["stroke-width"],
      points,
      popup: this.comment
    }), null;
  }
}

class Class_cr extends Class_Rs2 {
  toSVGPath() {
    let sVGPath = super.toSVGPath();
    return sVGPath.endsWith("Z") || (sVGPath += "Z"), sVGPath;
  }
}

const_Ml2();

const const_Gs = 8;

const const_ys2 = 3;

export class SignatureExtractor {
  static #t = {
    maxDim: 512,
    sigmaSFactor: .02,
    sigmaR: 25,
    kernelSize: 16
  };
  static #e(arg, arg2, arg3, arg4) {
    return arg3 -= arg, arg4 -= arg2, arg3 === 0 ? arg4 > 0 ? 0 : 4 : arg3 === 1 ? arg4 + 6 : 2 - arg4;
  }
  static #s = new Int32Array([0, 1, -1, 1, -1, 0, -1, -1, 0, -1, 1, -1, 1, 0, 1, 1]);
  static #i(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
    const value = this.#e(arg3, arg4, arg5, arg6);
    for (let count = 0; count < 8; count++) {
      const value2 = (-count + value - arg7 + 16) % 8,
        value3 = this.#s[2 * value2],
        value4 = this.#s[2 * value2 + 1];
      if (arg[(arg3 + value3) * arg2 + (arg4 + value4)] !== 0) return value2;
    }
    return -1;
  }
  static #r(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
    const value = this.#e(arg3, arg4, arg5, arg6);
    for (let count = 0; count < 8; count++) {
      const value2 = (count + value + arg7 + 16) % 8,
        value3 = this.#s[2 * value2],
        value4 = this.#s[2 * value2 + 1];
      if (arg[(arg3 + value3) * arg2 + (arg4 + value4)] !== 0) return value2;
    }
    return -1;
  }
  static #n(arg, arg2, arg3, arg4) {
    const length = arg.length,
      int32Array = new Int32Array(length);
    for (let count = 0; count < length; count++) int32Array[count] = arg[count] <= arg4 ? 1 : 0;
    for (let count = 1; count < arg3 - 1; count++) int32Array[count * arg2] = int32Array[count * arg2 + arg2 - 1] = 0;
    for (let count = 0; count < arg2; count++) int32Array[count] = int32Array[arg2 * arg3 - 1 - count] = 0;
    let id = 1,
      value;
    const list = [];
    for (let count = 1; count < arg3 - 1; count++) {
      value = 1;
      for (let count2 = 1; count2 < arg2 - 1; count2++) {
        const value2 = count * arg2 + count2,
          value3 = int32Array[value2];
        if (value3 === 0) continue;
        let value4 = count,
          value5 = count2;
        if (value3 === 1 && int32Array[value2 - 1] === 0) id += 1, value5 -= 1;else if (value3 >= 1 && int32Array[value2 + 1] === 0) id += 1, value5 += 1, value3 > 1 && (value = value3);else {
          value3 !== 1 && (value = Math.abs(value3));
          continue;
        }
        const points = [count2, count],
          isHole = value5 === count2 + 1,
          value6 = {
            isHole,
            points,
            id,
            parent: 0
          };
        list.push(value6);
        let value7;
        for (const item of list) if (item.id === value) {
          value7 = item;
          break;
        }
        value7 ? value7.isHole ? value6.parent = isHole ? value7.parent : value : value6.parent = isHole ? value : value7.parent : value6.parent = isHole ? value : 0;
        const value8 = this.#i(int32Array, arg2, count, count2, value4, value5, 0);
        if (value8 === -1) {
          int32Array[value2] = -id, int32Array[value2] !== 1 && (value = Math.abs(int32Array[value2]));
          continue;
        }
        let value9 = this.#s[2 * value8],
          value10 = this.#s[2 * value8 + 1];
        const value11 = count + value9,
          value12 = count2 + value10;
        value4 = value11, value5 = value12;
        let value13 = count,
          value14 = count2;
        for (;;) {
          const value15 = this.#r(int32Array, arg2, value13, value14, value4, value5, 1);
          value9 = this.#s[2 * value15], value10 = this.#s[2 * value15 + 1];
          const value16 = value13 + value9,
            value17 = value14 + value10;
          points.push(value17, value16);
          const value18 = value13 * arg2 + value14;
          if (int32Array[value18 + 1] === 0 ? int32Array[value18] = -id : int32Array[value18] === 1 && (int32Array[value18] = id), value16 === count && value17 === count2 && value13 === value11 && value14 === value12) {
            int32Array[value2] !== 1 && (value = Math.abs(int32Array[value2]));
            break;
          } else value4 = value13, value5 = value14, value13 = value16, value14 = value17;
        }
      }
    }
    return list;
  }
  static #a(arg, arg2, arg3, arg4) {
    if (arg3 - arg2 <= 4) {
      for (let value18 = arg2; value18 < arg3 - 2; value18 += 2) arg4.push(arg[value18], arg[value18 + 1]);
      return;
    }
    const value = arg[arg2],
      value2 = arg[arg2 + 1],
      value3 = arg[arg3 - 4] - value,
      value4 = arg[arg3 - 3] - value2,
      value5 = Math.hypot(value3, value4),
      value6 = value3 / value5,
      value7 = value4 / value5,
      value8 = value6 * value2 - value7 * value,
      value9 = value4 / value3,
      value10 = 1 / value5,
      value11 = Math.atan(value9),
      value12 = Math.cos(value11),
      value13 = Math.sin(value11),
      value14 = value10 * (Math.abs(value12) + Math.abs(value13)),
      value15 = value10 * (1 - value14 + value14 ** 2),
      value16 = Math.max(Math.atan(Math.abs(value13 + value12) * value15), Math.atan(Math.abs(value13 - value12) * value15));
    let count = 0,
      value17 = arg2;
    for (let value18 = arg2 + 2; value18 < arg3 - 2; value18 += 2) {
      const value19 = Math.abs(value8 - value6 * arg[value18 + 1] + value7 * arg[value18]);
      value19 > count && (value17 = value18, count = value19);
    }
    count > (value5 * value16) ** 2 ? (this.#a(arg, arg2, value17 + 2, arg4), this.#a(arg, value17, arg3, arg4)) : arg4.push(value, value2);
  }
  static #o(arg) {
    const list = [],
      length = arg.length;
    return this.#a(arg, 0, length, list), list.push(arg[length - 2], arg[length - 1]), list.length <= 4 ? null : list;
  }
  static #l(arg, arg2, arg3, arg4, arg5, arg6) {
    const float32Array3 = new Float32Array(arg6 ** 2),
      value = -2 * arg4 ** 2,
      value2 = arg6 >> 1;
    for (let count = 0; count < arg6; count++) {
      const value4 = (count - value2) ** 2;
      for (let count2 = 0; count2 < arg6; count2++) float32Array3[count * arg6 + count2] = Math.exp((value4 + (count2 - value2) ** 2) / value);
    }
    const float32Array4 = new Float32Array(256),
      value3 = -2 * arg5 ** 2;
    for (let count = 0; count < 256; count++) float32Array4[count] = Math.exp(count ** 2 / value3);
    const length = arg.length,
      uint8Array = new Uint8Array(length),
      uint32Array = new Uint32Array(256);
    for (let count = 0; count < arg3; count++) for (let count2 = 0; count2 < arg2; count2++) {
      const value4 = count * arg2 + count2,
        value5 = arg[value4];
      let count3 = 0,
        count4 = 0;
      for (let count5 = 0; count5 < arg6; count5++) {
        const value7 = count + count5 - value2;
        if (!(value7 < 0 || value7 >= arg3)) for (let count6 = 0; count6 < arg6; count6++) {
          const value8 = count2 + count6 - value2;
          if (value8 < 0 || value8 >= arg2) continue;
          const value9 = arg[value7 * arg2 + value8],
            value10 = float32Array3[count5 * arg6 + count6] * float32Array4[Math.abs(value9 - value5)];
          count3 += value9 * value10, count4 += value10;
        }
      }
      const value6 = uint8Array[value4] = Math.round(count3 / count4);
      uint32Array[value6]++;
    }
    return [uint8Array, uint32Array];
  }
  static #c(arg) {
    const uint32Array = new Uint32Array(256);
    for (const item of arg) uint32Array[item]++;
    return uint32Array;
  }
  static #u(arg) {
    const length = arg.length,
      uint8ClampedArray = new Uint8ClampedArray(length >> 2);
    let value = -1 / 0,
      value2 = 1 / 0;
    for (let count = 0, length2 = uint8ClampedArray.length; count < length2; count++) {
      const value4 = uint8ClampedArray[count] = arg[count << 2];
      value = Math.max(value, value4), value2 = Math.min(value2, value4);
    }
    const value3 = 255 / (value - value2);
    for (let count = 0, length2 = uint8ClampedArray.length; count < length2; count++) uint8ClampedArray[count] = (uint8ClampedArray[count] - value2) * value3;
    return uint8ClampedArray;
  }
  static #h(arg) {
    let value,
      value2 = -1 / 0,
      value3 = -1 / 0;
    const index = arg.findIndex(item => item !== 0);
    let value4 = index,
      value5 = index;
    for (value = index; value < 256; value++) {
      const value6 = arg[value];
      value6 > value2 && (value - value4 > value3 && (value3 = value - value4, value5 = value - 1), value2 = value6, value4 = value);
    }
    for (value = value5 - 1; value >= 0 && !(arg[value] > arg[value + 1]); value--);
    return value;
  }
  static #f(arg) {
    const value = arg,
      {
        width,
        height
      } = arg,
      {
        maxDim
      } = this.#t;
    let value2 = width,
      value3 = height;
    if (width > maxDim || height > maxDim) {
      let value4 = width,
        value5 = height,
        value6 = Math.log2(Math.max(width, height) / maxDim);
      const value7 = Math.floor(value6);
      value6 = value6 === value7 ? value7 - 1 : value7;
      for (let count = 0; count < value6; count++) {
        value2 = Math.ceil(value4 / 2), value3 = Math.ceil(value5 / 2);
        const offscreenCanvas = new OffscreenCanvas(value2, value3);
        offscreenCanvas.getContext("2d").drawImage(arg, 0, 0, value4, value5, 0, 0, value2, value3), value4 = value2, value5 = value3, arg !== value && arg.close(), arg = offscreenCanvas.transferToImageBitmap();
      }
      const value8 = Math.min(maxDim / value2, maxDim / value3);
      value2 = Math.round(value2 * value8), value3 = Math.round(value3 * value8);
    }
    const context = new OffscreenCanvas(value2, value3).getContext("2d", {
      willReadFrequently: !0
    });
    context.fillStyle = "white", context.fillRect(0, 0, value2, value3), context.filter = "grayscale(1)", context.drawImage(arg, 0, 0, arg.width, arg.height, 0, 0, value2, value3);
    const data = context.getImageData(0, 0, value2, value3).data;
    return [this.#u(data), value2, value3];
  }
  static extractContoursFromText(arg, {
    fontFamily,
    fontStyle,
    fontWeight
  }, pageWidth, pageHeight, rotation, innerMargin) {
    let offscreenCanvas = new OffscreenCanvas(1, 1),
      context = offscreenCanvas.getContext("2d", {
        alpha: !1
      });
    const count = 200,
      font = context.font = `${fontStyle} ${fontWeight} ${count}px ${fontFamily}`,
      {
        actualBoundingBoxLeft,
        actualBoundingBoxRight,
        actualBoundingBoxAscent,
        actualBoundingBoxDescent,
        fontBoundingBoxAscent,
        fontBoundingBoxDescent,
        width
      } = context.measureText(arg),
      count2 = 1.5,
      width2 = Math.ceil(Math.max(Math.abs(actualBoundingBoxLeft) + Math.abs(actualBoundingBoxRight) || 0, width) * count2),
      height = Math.ceil(Math.max(Math.abs(actualBoundingBoxAscent) + Math.abs(actualBoundingBoxDescent) || count, Math.abs(fontBoundingBoxAscent) + Math.abs(fontBoundingBoxDescent) || count) * count2);
    offscreenCanvas = new OffscreenCanvas(width2, height), context = offscreenCanvas.getContext("2d", {
      alpha: !0,
      willReadFrequently: !0
    }), context.font = font, context.filter = "grayscale(1)", context.fillStyle = "white", context.fillRect(0, 0, width2, height), context.fillStyle = "black", context.fillText(arg, width2 * (count2 - 1) / 2, height * (3 - count2) / 2);
    const value = this.#u(context.getImageData(0, 0, width2, height).data),
      value2 = this.#c(value),
      value3 = this.#h(value2),
      curves = this.#n(value, width2, height, value3);
    return this.processDrawnLines({
      lines: {
        curves,
        width: width2,
        height
      },
      pageWidth,
      pageHeight,
      rotation,
      innerMargin,
      mustSmooth: !0,
      areContours: !0
    });
  }
  static process(arg, pageWidth, pageHeight, rotation, innerMargin) {
    const [value, width, height] = this.#f(arg),
      [value2, value3] = this.#l(value, width, height, Math.hypot(width, height) * this.#t.sigmaSFactor, this.#t.sigmaR, this.#t.kernelSize),
      value4 = this.#h(value3),
      curves = this.#n(value2, width, height, value4);
    return this.processDrawnLines({
      lines: {
        curves,
        width,
        height
      },
      pageWidth,
      pageHeight,
      rotation,
      innerMargin,
      mustSmooth: !0,
      areContours: !0
    });
  }
  static processDrawnLines({
    lines,
    pageWidth,
    pageHeight,
    rotation,
    innerMargin,
    mustSmooth,
    areContours
  }) {
    rotation % 180 !== 0 && ([pageWidth, pageHeight] = [pageHeight, pageWidth]);
    const {
        curves,
        width,
        height
      } = lines,
      thickness = lines.thickness ?? 0,
      list = [],
      value = Math.min(pageWidth / width, pageHeight / height),
      value2 = value / pageWidth,
      value3 = value / pageHeight,
      newCurves = [];
    for (const {
      points
    } of curves) {
      const value4 = mustSmooth ? this.#o(points) : points;
      if (!value4) continue;
      newCurves.push(value4);
      const length = value4.length,
        float32Array3 = new Float32Array(length),
        float32Array4 = new Float32Array(3 * (length === 2 ? 2 : length - 2));
      if (list.push({
        line: float32Array4,
        points: float32Array3
      }), length === 2) {
        float32Array3[0] = value4[0] * value2, float32Array3[1] = value4[1] * value3, float32Array4.set([NaN, NaN, NaN, NaN, float32Array3[0], float32Array3[1]], 0);
        continue;
      }
      let [value5, value6, value7, value8] = value4;
      value5 *= value2, value6 *= value3, value7 *= value2, value8 *= value3, float32Array3.set([value5, value6, value7, value8], 0), float32Array4.set([NaN, NaN, NaN, NaN, value5, value6], 0);
      for (let count = 4; count < length; count += 2) {
        const value9 = float32Array3[count] = value4[count] * value2,
          value10 = float32Array3[count + 1] = value4[count + 1] * value3;
        float32Array4.set(Class_j.createBezierPoints(value5, value6, value7, value8, value9, value10), (count - 2) * 3), [value5, value6, value7, value8] = [value7, value8, value9, value10];
      }
    }
    if (list.length === 0) return null;
    const outline = areContours ? new Class_cr() : new Class_Rs2();
    return outline.build(list, pageWidth, pageHeight, 1, rotation, areContours ? 0 : thickness, innerMargin), {
      outline,
      newCurves,
      areContours,
      thickness,
      width,
      height
    };
  }
  static async compressSignature({
    outlines,
    areContours,
    thickness,
    width,
    height
  }) {
    let value = 1 / 0,
      value2 = -1 / 0,
      length = 0;
    for (const outline of outlines) {
      length += outline.length;
      for (let count2 = 2, length3 = outline.length; count2 < length3; count2++) {
        const value5 = outline[count2] - outline[count2 - 2];
        value = Math.min(value, value5), value2 = Math.max(value2, value5);
      }
    }
    let value3;
    value >= -128 && value2 <= 127 ? value3 = Int8Array : value >= -32768 && value2 <= 32767 ? value3 = Int16Array : value3 = Int32Array;
    const length2 = outlines.length,
      value4 = const_Gs + const_ys2 * length2,
      uint32Array = new Uint32Array(value4);
    let count = 0;
    uint32Array[count++] = value4 * Uint32Array.BYTES_PER_ELEMENT + (length - 2 * length2) * value3.BYTES_PER_ELEMENT, uint32Array[count++] = 0, uint32Array[count++] = width, uint32Array[count++] = height, uint32Array[count++] = areContours ? 0 : 1, uint32Array[count++] = Math.max(0, Math.floor(thickness ?? 0)), uint32Array[count++] = length2, uint32Array[count++] = value3.BYTES_PER_ELEMENT;
    for (const outline of outlines) uint32Array[count++] = outline.length - 2, uint32Array[count++] = outline[0], uint32Array[count++] = outline[1];
    const compressionStream = new CompressionStream("deflate-raw"),
      writer = compressionStream.writable.getWriter();
    await writer.ready, writer.write(uint32Array);
    const constructor = value3.prototype.constructor;
    for (const outline of outlines) {
      const value5 = new constructor(outline.length - 2);
      for (let count2 = 2, length3 = outline.length; count2 < length3; count2++) value5[count2 - 2] = outline[count2] - outline[count2 - 2];
      writer.write(value5);
    }
    return writer.close(), (await new Response(compressionStream.readable).bytes()).toBase64();
  }
  static async decompressSignature(arg) {
    try {
      const value = Uint8Array.fromBase64(arg),
        {
          readable,
          writable
        } = new DecompressionStream("deflate-raw"),
        writer = writable.getWriter();
      await writer.ready, writer.write(value).then(async () => {
        await writer.ready, await writer.close();
      }).catch(() => {});
      let uint8Array = null,
        length = 0;
      for await (const item of readable) uint8Array ||= new Uint8Array(new Uint32Array(item.buffer, 0, 4)[0]), uint8Array.set(item, length), length += item.length;
      const uint32Array = new Uint32Array(uint8Array.buffer, 0, uint8Array.length >> 2),
        value2 = uint32Array[1];
      if (value2 !== 0) throw new Error(`Invalid version: ${value2}`);
      const width = uint32Array[2],
        height = uint32Array[3],
        areContours = uint32Array[4] === 0,
        thickness = uint32Array[5],
        value3 = uint32Array[6],
        value4 = uint32Array[7],
        outlines = [],
        value5 = (const_Gs + const_ys2 * value3) * Uint32Array.BYTES_PER_ELEMENT;
      let int16Array;
      switch (value4) {
        case Int8Array.BYTES_PER_ELEMENT:
          int16Array = new Int8Array(uint8Array.buffer, value5);
          break;
        case Int16Array.BYTES_PER_ELEMENT:
          int16Array = new Int16Array(uint8Array.buffer, value5);
          break;
        case Int32Array.BYTES_PER_ELEMENT:
          int16Array = new Int32Array(uint8Array.buffer, value5);
          break;
      }
      length = 0;
      for (let count = 0; count < value3; count++) {
        const value6 = uint32Array[const_ys2 * count + const_Gs],
          float32Array3 = new Float32Array(value6 + 2);
        outlines.push(float32Array3);
        for (let count2 = 0; count2 < const_ys2 - 1; count2++) float32Array3[count2] = uint32Array[const_ys2 * count + const_Gs + count2 + 1];
        for (let count2 = 0; count2 < value6; count2++) float32Array3[count2 + 2] = float32Array3[count2] + int16Array[length++];
      }
      return {
        areContours,
        thickness,
        outlines,
        width,
        height
      };
    } catch (error) {
      return fn_z(`decompressSignature: ${error}`), null;
    }
  }
}

class Class_zr extends Class_jr {
  constructor() {
    super(), super.updateProperties({
      fill: Class_H._defaultLineColor,
      "stroke-width": 0
    });
  }
  clone() {
    const value = new Class_zr();
    return value.updateAll(this), value;
  }
}

class Class_Vr extends Class_Di {
  constructor(arg) {
    super(arg), super.updateProperties({
      stroke: Class_H._defaultLineColor,
      "stroke-width": 1
    });
  }
  clone() {
    const value = new Class_Vr(this._viewParameters);
    return value.updateAll(this), value;
  }
}

class const_pdfjsSignatureInserted extends Class_et {
  #t = !1;
  #e = null;
  #s = null;
  #i = null;
  #r = !1;
  static _type = "signature";
  static _editorType = AnnotationEditorType.SIGNATURE;
  static _defaultDrawingOptions = null;
  constructor(arg) {
    super({
      ...arg,
      mustBeCommitted: !0,
      name: "signatureEditor"
    }), this._willKeepAspectRatio = !0, this.#s = arg.signatureData || null, this.#e = null, this.defaultL10nId = "pdfjs-editor-signature-editor1";
  }
  static initialize(arg, arg2) {
    Class_H.initialize(arg, arg2), this._defaultDrawingOptions = new Class_zr(), this._defaultDrawnSignatureOptions = new Class_Vr(arg2.viewParameters);
  }
  static getDefaultDrawingOptions(arg) {
    const value = this._defaultDrawingOptions.clone();
    return value.updateProperties(arg), value;
  }
  static get supportMultipleDrawings() {
    return !1;
  }
  static get typesMap() {
    return shadow(this, "typesMap", new Map());
  }
  static get isDrawer() {
    return !1;
  }
  get telemetryFinalData() {
    return {
      type: "signature",
      hasDescription: !!this.#e
    };
  }
  static computeTelemetryFinalData(arg) {
    const value = arg.get("hasDescription");
    return {
      hasAltText: value.get(!0) ?? 0,
      hasNoAltText: value.get(!1) ?? 0
    };
  }
  get isResizable() {
    return !0;
  }
  onceAdded(arg) {
    this.#r = this._drawId === null, super.onceAdded(arg);
  }
  onScaleChanging() {
    this._drawId !== null && super.onScaleChanging();
  }
  render() {
    if (this.div) return this.div;
    let value, value2;
    const {
      _isCopy
    } = this;
    if (_isCopy && (this._isCopy = !1, value = this.x, value2 = this.y), super.render(), this._drawId === null) {
      if (this.#s) {
        const {
            lines,
            mustSmooth,
            areContours,
            description,
            uuid,
            heightInPage
          } = this.#s,
          {
            rawDims: {
              pageWidth,
              pageHeight
            },
            rotation
          } = this.parent.viewport,
          value3 = SignatureExtractor.processDrawnLines({
            lines,
            pageWidth,
            pageHeight,
            rotation,
            innerMargin: const_pdfjsSignatureInserted._INNER_MARGIN,
            mustSmooth,
            areContours
          });
        this.addSignature(value3, heightInPage, description, uuid);
      } else this.div.setAttribute("data-l10n-args", JSON.stringify({
        description: ""
      })), this.div.hidden = !0, this._uiManager.getSignature(this);
    } else this.div.setAttribute("data-l10n-args", JSON.stringify({
      description: this.#e || ""
    }));
    return _isCopy && (this._isCopy = !0, this._moveAfterPaste(value, value2)), this.div;
  }
  setUuid(arg) {
    this.#i = arg, this.addEditToolbar();
  }
  getUuid() {
    return this.#i;
  }
  get description() {
    return this.#e;
  }
  set description(description) {
    this.#e = description, this.div && (this.div.setAttribute("data-l10n-args", JSON.stringify({
      description
    })), super.addEditToolbar().then(result => {
      result?.updateEditSignatureButton(description);
    }));
  }
  getSignaturePreview() {
    const {
        newCurves,
        areContours,
        thickness,
        width,
        height
      } = this.#s,
      pageHeight = Math.max(width, height),
      value = SignatureExtractor.processDrawnLines({
        lines: {
          curves: newCurves.map(points => ({
            points
          })),
          thickness,
          width,
          height
        },
        pageWidth: pageHeight,
        pageHeight,
        rotation: 0,
        innerMargin: 0,
        mustSmooth: !1,
        areContours
      });
    return {
      areContours,
      outline: value.outline
    };
  }
  get toolbarButtons() {
    return this._uiManager.signatureManager ? [["editSignature", this._uiManager.signatureManager]] : super.toolbarButtons;
  }
  addSignature(arg, arg2, description, arg3) {
    const {
        x: value,
        y: value2
      } = this,
      {
        outline
      } = this.#s = arg;
    this.#t = outline instanceof Class_cr, this.description = description;
    let drawingOptions;
    this.#t ? drawingOptions = const_pdfjsSignatureInserted.getDefaultDrawingOptions() : (drawingOptions = const_pdfjsSignatureInserted._defaultDrawnSignatureOptions.clone(), drawingOptions.updateProperties({
      "stroke-width": outline.thickness
    })), this._addOutlines({
      drawOutlines: outline,
      drawingOptions
    });
    const [, value3] = this.pageDimensions;
    let height = arg2 / value3;
    height = height >= 1 ? .5 : height, this.width *= height / this.height, this.width >= 1 && (height *= .9 / this.width, this.width = .9), this.height = height, this.setDims(), this.x = value, this.y = value2, this.center(), this._onResized(), this.onScaleChanging(), this.rotate(), this._uiManager.addToAnnotationStorage(this), this.setUuid(arg3), this._reportTelemetry({
      action: "pdfjs.signature.inserted",
      data: {
        hasBeenSaved: !!arg3,
        hasDescription: !!description
      }
    }), this.div.hidden = !1, this.#r && (this.#r = !1, this.parent.addUndoableEditor(this));
  }
  getFromImage(arg) {
    const {
      rawDims: {
        pageWidth,
        pageHeight
      },
      rotation
    } = this.parent.viewport;
    return SignatureExtractor.process(arg, pageWidth, pageHeight, rotation, const_pdfjsSignatureInserted._INNER_MARGIN);
  }
  getFromText(arg, arg2) {
    const {
      rawDims: {
        pageWidth,
        pageHeight
      },
      rotation
    } = this.parent.viewport;
    return SignatureExtractor.extractContoursFromText(arg, arg2, pageWidth, pageHeight, rotation, const_pdfjsSignatureInserted._INNER_MARGIN);
  }
  getDrawnSignature(lines) {
    const {
      rawDims: {
        pageWidth,
        pageHeight
      },
      rotation
    } = this.parent.viewport;
    return SignatureExtractor.processDrawnLines({
      lines,
      pageWidth,
      pageHeight,
      rotation,
      innerMargin: const_pdfjsSignatureInserted._INNER_MARGIN,
      mustSmooth: !1,
      areContours: !1
    });
  }
  createDrawingOptions({
    areContours,
    thickness
  }) {
    areContours ? this._drawingOptions = const_pdfjsSignatureInserted.getDefaultDrawingOptions() : (this._drawingOptions = const_pdfjsSignatureInserted._defaultDrawnSignatureOptions.clone(), this._drawingOptions.updateProperties({
      "stroke-width": thickness
    }));
  }
  serialize(arg = !1) {
    if (this.isEmpty()) return null;
    const {
        lines,
        points
      } = this.serializeDraw(arg),
      {
        _drawingOptions: {
          "stroke-width": strokeWidth
        }
      } = this,
      value = Object.assign(super.serialize(arg), {
        isSignature: !0,
        areContours: this.#t,
        color: [0, 0, 0],
        thickness: this.#t ? 0 : strokeWidth
      });
    return this.addComment(value), arg ? (value.paths = {
      lines,
      points
    }, value.uuid = this.#i, value.isCopy = !0) : value.lines = lines, this.#e && (value.accessibilityData = {
      type: "Figure",
      alt: this.#e
    }), value;
  }
  static deserializeDraw(arg, arg2, arg3, arg4, arg5, arg6) {
    return arg6.areContours ? Class_cr.deserialize(arg, arg2, arg3, arg4, arg5, arg6) : Class_Rs2.deserialize(arg, arg2, arg3, arg4, arg5, arg6);
  }
  static async deserialize(arg, arg2, arg3) {
    const value = await super.deserialize(arg, arg2, arg3);
    return value.#t = arg.areContours, value.description = arg.accessibilityData?.alt || "", value.#i = arg.uuid, value;
  }
}

class const_imageImageAdded extends Class_H {
  #t = null;
  #e = null;
  #s = null;
  #i = null;
  #r = null;
  #n = "";
  #a = null;
  #o = !1;
  #l = null;
  #c = !1;
  #u = !1;
  static _type = "stamp";
  static _editorType = AnnotationEditorType.STAMP;
  constructor(arg) {
    super({
      ...arg,
      name: "stampEditor"
    }), this.#i = arg.bitmapUrl, this.#r = arg.bitmapFile, this.defaultL10nId = "pdfjs-editor-stamp-editor";
  }
  static initialize(arg, arg2) {
    Class_H.initialize(arg, arg2);
  }
  static isHandlingMimeForPasting(arg) {
    return set.has(arg);
  }
  static paste(arg, arg2) {
    arg2.pasteEditor({
      mode: AnnotationEditorType.STAMP
    }, {
      bitmapFile: arg.getAsFile()
    });
  }
  altTextFinish() {
    this._uiManager.useNewAltTextFlow && (this.div.hidden = !1), super.altTextFinish();
  }
  get telemetryFinalData() {
    return {
      type: "stamp",
      hasAltText: !!this.altTextData?.altText
    };
  }
  static computeTelemetryFinalData(arg) {
    const value = arg.get("hasAltText");
    return {
      hasAltText: value.get(!0) ?? 0,
      hasNoAltText: value.get(!1) ?? 0
    };
  }
  #h(arg, arg2 = !1) {
    if (!arg) {
      this.remove();
      return;
    }
    this.#t = arg.bitmap, arg2 || (this.#e = arg.id, this.#c = arg.isSvg), arg.file && (this.#n = arg.file.name), this.#m();
  }
  #f() {
    if (this.#s = null, this._uiManager.enableWaiting(!1), !!this.#a) {
      if (this._uiManager.useNewAltTextWhenAddingImage && this._uiManager.useNewAltTextFlow && this.#t) {
        this.addEditToolbar().then(() => {
          this._editToolbar.hide(), this._uiManager.editAltText(this, !0);
        });
        return;
      }
      if (!this._uiManager.useNewAltTextWhenAddingImage && this._uiManager.useNewAltTextFlow && this.#t) {
        this._reportTelemetry({
          action: "pdfjs.image.image_added",
          data: {
            alt_text_modal: !1,
            alt_text_type: "empty"
          }
        });
        try {
          this.mlGuessAltText();
        } catch {}
      }
      this.div.focus();
    }
  }
  async mlGuessAltText(arg = null, arg2 = !0) {
    if (this.hasAltTextData()) return null;
    const {
      mlManager
    } = this._uiManager;
    if (!mlManager) throw new Error("No ML.");
    if (!(await mlManager.isEnabledFor("altText"))) throw new Error("ML isn't enabled for alt text.");
    const {
        data,
        width,
        height
      } = arg || this.copyCanvas(null, null, !0).imageData,
      value = await mlManager.guess({
        name: "altText",
        request: {
          data,
          width,
          height,
          channels: data.length / (width * height)
        }
      });
    if (!value) throw new Error("No response from the AI service.");
    if (value.error) throw new Error("Error from the AI service.");
    if (value.cancel) return null;
    if (!value.output) throw new Error("No valid response from the AI service.");
    const output = value.output;
    return await this.setGuessedAltText(output), arg2 && !this.hasAltTextData() && (this.altTextData = {
      alt: output,
      decorative: !1
    }), output;
  }
  #p() {
    if (this.#e) {
      this._uiManager.enableWaiting(!0), this._uiManager.imageManager.getFromId(this.#e).then(result => this.#h(result, !0)).finally(() => this.#f());
      return;
    }
    if (this.#i) {
      const value = this.#i;
      this.#i = null, this._uiManager.enableWaiting(!0), this.#s = this._uiManager.imageManager.getFromUrl(value).then(result => this.#h(result)).finally(() => this.#f());
      return;
    }
    if (this.#r) {
      const value = this.#r;
      this.#r = null, this._uiManager.enableWaiting(!0), this.#s = this._uiManager.imageManager.getFromFile(value).then(result => this.#h(result)).finally(() => this.#f());
      return;
    }
    const element = document.createElement("input");
    element.type = "file", element.accept = set.keys().join(",");
    const signal = this._uiManager._signal;
    this.#s = new Promise(resolve => {
      element.addEventListener("change", async () => {
        if (!element.files || element.files.length === 0) this.remove();else {
          this._uiManager.enableWaiting(!0);
          const fromFile = await this._uiManager.imageManager.getFromFile(element.files[0]);
          this._reportTelemetry({
            action: "pdfjs.image.image_selected",
            data: {
              alt_text_modal: this._uiManager.useNewAltTextFlow
            }
          }), this.#h(fromFile);
        }
        resolve();
      }, {
        signal
      }), element.addEventListener("cancel", () => {
        this.remove(), resolve();
      }, {
        signal
      });
    }).finally(() => this.#f()), element.click();
  }
  remove() {
    this.#e && (this.#t = null, this._uiManager.imageManager.deleteId(this.#e), this.#a?.remove(), this.#a = null, this.#l && (clearTimeout(this.#l), this.#l = null)), super.remove();
  }
  rebuild() {
    if (!this.parent) {
      this.#e && this.#p();
      return;
    }
    super.rebuild(), this.div !== null && (this.#e && this.#a === null && this.#p(), this.isAttachedToDOM || this.parent.add(this));
  }
  onceAdded(arg) {
    this._isDraggable = !0, arg && this.div.focus();
  }
  isEmpty() {
    return !(this.#s || this.#t || this.#i || this.#r || this.#e || this.#o);
  }
  get toolbarButtons() {
    return [["altText", this.createAltText()]];
  }
  get isResizable() {
    return !0;
  }
  render() {
    if (this.div) return this.div;
    let value, value2;
    return this._isCopy && (value = this.x, value2 = this.y), super.render(), this.div.hidden = !0, this.createAltText(), this.#o || (this.#t ? this.#m() : this.#p()), this._isCopy && this._moveAfterPaste(value, value2), this._uiManager.addShouldRescale(this), this.div;
  }
  setCanvas(arg, arg2) {
    const {
      id,
      bitmap
    } = this._uiManager.imageManager.getFromCanvas(arg, arg2);
    arg2.remove(), id && this._uiManager.imageManager.isValidId(id) && (this.#e = id, bitmap && (this.#t = bitmap), this.#o = !1, this.#m());
  }
  _onResized() {
    this.onScaleChanging();
  }
  onScaleChanging() {
    if (!this.parent) return;
    this.#l !== null && clearTimeout(this.#l);
    const count = 200;
    this.#l = setTimeout(() => {
      this.#l = null, this.#g();
    }, count);
  }
  #m() {
    const {
      div
    } = this;
    let {
      width,
      height
    } = this.#t;
    const [value, value2] = this.pageDimensions,
      count = .75;
    if (this.width) width = this.width * value, height = this.height * value2;else if (width > count * value || height > count * value2) {
      const value4 = Math.min(count * value / width, count * value2 / height);
      width *= value4, height *= value4;
    }
    this._uiManager.enableWaiting(!1);
    const value3 = this.#a = document.createElement("canvas");
    value3.setAttribute("role", "img"), this.addContainer(value3), this.width = width / value, this.height = height / value2, this.setDims(), this._initialOptions?.isCentered ? this.center() : this.fixAndSetPosition(), this._initialOptions = null, (!this._uiManager.useNewAltTextWhenAddingImage || !this._uiManager.useNewAltTextFlow || this.annotationElementId) && (div.hidden = !1), this.#g(), this.#u || (this.parent.addUndoableEditor(this), this.#u = !0), this._reportTelemetry({
      action: "inserted_image"
    }), this.#n && this.div.setAttribute("aria-description", this.#n), this.annotationElementId || this._uiManager.a11yAlert(Class_H._l10nAlert.stamp);
  }
  copyCanvas(arg, arg2, arg3 = !1) {
    arg ||= 224;
    const {
        width,
        height
      } = this.#t,
      value = new OutputScale();
    let value2 = this.#t,
      width2 = width,
      height2 = height,
      canvas = null;
    if (arg2) {
      if (width > arg2 || height > arg2) {
        const value7 = Math.min(arg2 / width, arg2 / height);
        width2 = Math.floor(width * value7), height2 = Math.floor(height * value7);
      }
      canvas = document.createElement("canvas");
      const value3 = canvas.width = Math.ceil(width2 * value.sx),
        value4 = canvas.height = Math.ceil(height2 * value.sy);
      this.#c || (value2 = this.#d(value3, value4));
      const context = canvas.getContext("2d");
      context.filter = this._uiManager.hcmFilter;
      let fillStyle = "white",
        fillStyle2 = "#cfcfd8";
      this._uiManager.hcmFilter !== "none" ? fillStyle2 = "black" : Class_rc.isDarkMode && (fillStyle = "#8f8f9d", fillStyle2 = "#42414d");
      const count = 15,
        value5 = count * value.sx,
        value6 = count * value.sy,
        offscreenCanvas = new OffscreenCanvas(value5 * 2, value6 * 2),
        context2 = offscreenCanvas.getContext("2d");
      context2.fillStyle = fillStyle, context2.fillRect(0, 0, value5 * 2, value6 * 2), context2.fillStyle = fillStyle2, context2.fillRect(0, 0, value5, value6), context2.fillRect(value5, value6, value5, value6), context.fillStyle = context.createPattern(offscreenCanvas, "repeat"), context.fillRect(0, 0, value3, value4), context.drawImage(value2, 0, 0, value2.width, value2.height, 0, 0, value3, value4);
    }
    let imageData = null;
    if (arg3) {
      let width3, height3;
      if (value.symmetric && value2.width < arg && value2.height < arg) width3 = value2.width, height3 = value2.height;else if (value2 = this.#t, width > arg || height > arg) {
        const value3 = Math.min(arg / width, arg / height);
        width3 = Math.floor(width * value3), height3 = Math.floor(height * value3), this.#c || (value2 = this.#d(width3, height3));
      }
      const context = new OffscreenCanvas(width3, height3).getContext("2d", {
        willReadFrequently: !0
      });
      context.drawImage(value2, 0, 0, value2.width, value2.height, 0, 0, width3, height3), imageData = {
        width: width3,
        height: height3,
        data: context.getImageData(0, 0, width3, height3).data
      };
    }
    return {
      canvas,
      width: width2,
      height: height2,
      imageData
    };
  }
  #d(arg, arg2) {
    const {
      width,
      height
    } = this.#t;
    let value = width,
      value2 = height,
      value3 = this.#t;
    for (; value > 2 * arg || value2 > 2 * arg2;) {
      const value4 = value,
        value5 = value2;
      value > 2 * arg && (value = Math.ceil(value / 2)), value2 > 2 * arg2 && (value2 = Math.ceil(value2 / 2));
      const offscreenCanvas = new OffscreenCanvas(value, value2);
      offscreenCanvas.getContext("2d").drawImage(value3, 0, 0, value4, value5, 0, 0, value, value2), value3 = offscreenCanvas.transferToImageBitmap();
    }
    return value3;
  }
  #g() {
    const [value, value2] = this.parentDimensions,
      {
        width,
        height
      } = this,
      value3 = new OutputScale(),
      width2 = Math.ceil(width * value * value3.sx),
      height2 = Math.ceil(height * value2 * value3.sy),
      value4 = this.#a;
    if (!value4 || value4.width === width2 && value4.height === height2) return;
    value4.width = width2, value4.height = height2;
    const value5 = this.#c ? this.#t : this.#d(width2, height2),
      context = value4.getContext("2d");
    context.filter = this._uiManager.hcmFilter, context.drawImage(value5, 0, 0, value5.width, value5.height, 0, 0, width2, height2);
  }
  #v(arg) {
    if (arg) {
      if (this.#c) {
        const svgUrl = this._uiManager.imageManager.getSvgUrl(this.#e);
        if (svgUrl) return svgUrl;
      }
      const element = document.createElement("canvas");
      return {
        width: element.width,
        height: element.height
      } = this.#t, element.getContext("2d").drawImage(this.#t, 0, 0), element.toDataURL();
    }
    if (this.#c) {
      const [value, value2] = this.pageDimensions,
        value3 = Math.round(this.width * value * PixelsPerInch.PDF_TO_CSS_UNITS),
        value4 = Math.round(this.height * value2 * PixelsPerInch.PDF_TO_CSS_UNITS),
        offscreenCanvas = new OffscreenCanvas(value3, value4);
      return offscreenCanvas.getContext("2d").drawImage(this.#t, 0, 0, this.#t.width, this.#t.height, 0, 0, value3, value4), offscreenCanvas.transferToImageBitmap();
    }
    return structuredClone(this.#t);
  }
  static async deserialize(arg, arg2, arg3) {
    let _initialData = null,
      value = !1;
    if (arg instanceof Class_Ba) {
      const {
        data: {
          rect: rect2,
          rotation,
          id: annotationElementId,
          structParent,
          popupRef,
          richText,
          contentsObj,
          creationDate,
          modificationDate
        },
        container,
        parent: {
          page: {
            pageNumber
          }
        },
        canvas
      } = arg;
      let bitmapId2, bitmap2;
      canvas ? (delete arg.canvas, {
        id: bitmapId2,
        bitmap: bitmap2
      } = arg3.imageManager.getFromCanvas(container.id, canvas), canvas.remove()) : (value = !0, arg._hasNoCanvas = !0);
      const altText = (await arg2._structTree.getAriaAttributes(`${pdfjsInternalIdText}${annotationElementId}`))?.get("aria-label") || "";
      _initialData = arg = {
        annotationType: AnnotationEditorType.STAMP,
        bitmapId: bitmapId2,
        bitmap: bitmap2,
        pageIndex: pageNumber - 1,
        rect: rect2.slice(0),
        rotation,
        annotationElementId,
        id: annotationElementId,
        deleted: !1,
        accessibilityData: {
          decorative: !1,
          altText
        },
        isSvg: !1,
        structParent,
        popupRef,
        richText,
        comment: contentsObj?.str || null,
        creationDate,
        modificationDate
      };
    }
    const value2 = await super.deserialize(arg, arg2, arg3),
      {
        rect,
        bitmap,
        bitmapUrl,
        bitmapId,
        isSvg,
        accessibilityData
      } = arg;
    value ? (arg3.addMissingCanvas(arg.id, value2), value2.#o = !0) : bitmapId && arg3.imageManager.isValidId(bitmapId) ? (value2.#e = bitmapId, bitmap && (value2.#t = bitmap)) : value2.#i = bitmapUrl, value2.#c = isSvg;
    const [value3, value4] = value2.pageDimensions;
    return value2.width = (rect[2] - rect[0]) / value3, value2.height = (rect[3] - rect[1]) / value4, accessibilityData && (value2.altTextData = accessibilityData), value2._initialData = _initialData, arg.comment && value2.setCommentData(arg), value2.#u = !!_initialData, value2;
  }
  serialize(arg = !1, arg2 = null) {
    if (this.isEmpty()) return null;
    if (this.deleted) return this.serializeDeleted();
    const serialized = Object.assign(super.serialize(arg), {
      bitmapId: this.#e,
      isSvg: this.#c
    });
    if (this.addComment(serialized), arg) return serialized.bitmapUrl = this.#v(!0), serialized.accessibilityData = this.serializeAltText(!0), serialized.isCopy = !0, serialized;
    const {
      decorative,
      altText
    } = this.serializeAltText(!1);
    if (!decorative && altText && (serialized.accessibilityData = {
      type: "Figure",
      alt: altText
    }), this.annotationElementId) {
      const value = this.#y(serialized);
      if (value.isSame) return null;
      if (value.isSameAltText) delete serialized.accessibilityData;else {
        const structParent = this._initialData.structParent ?? -1;
        serialized.accessibilityData ? serialized.accessibilityData.structParent = structParent : structParent >= 0 && (serialized.accessibilityData = {
          type: "Figure",
          alt: "",
          structParent
        });
      }
      return serialized.id = this.annotationElementId, delete serialized.bitmapId, serialized;
    }
    if (arg2 === null) return serialized;
    arg2.stamps ||= new Map();
    const area = this.#c ? (serialized.rect[2] - serialized.rect[0]) * (serialized.rect[3] - serialized.rect[1]) : null;
    if (!arg2.stamps.has(this.#e)) arg2.stamps.set(this.#e, {
      area,
      serialized
    }), serialized.bitmap = this.#v(!1);else if (this.#c) {
      const value = arg2.stamps.get(this.#e);
      area > value.area && (value.area = area, value.serialized.bitmap.close(), value.serialized.bitmap = this.#v(!1));
    }
    return serialized;
  }
  #y(arg) {
    const {
        pageIndex,
        accessibilityData: {
          altText
        }
      } = this._initialData,
      value = arg.pageIndex === pageIndex,
      isSameAltText = (arg.accessibilityData?.alt || "") === altText;
    return {
      isSame: !this.hasEditedComment && !this._hasBeenMoved && !this._hasBeenResized && value && isSameAltText,
      isSameAltText
    };
  }
  renderAnnotationElement(arg) {
    return this.deleted ? (arg.hide(), null) : (arg.updateEdited({
      rect: this.getPDFRect(),
      popup: this.comment
    }), null);
  }
}

export class AnnotationEditorLayer {
  #t;
  #e = !1;
  #s = null;
  #i = null;
  #r = null;
  #n = new Map();
  #a = !1;
  #o = !1;
  #l = !1;
  #c = null;
  #u = null;
  #h = null;
  #f = null;
  #p = null;
  #m = -1;
  #d;
  static _initialized = !1;
  static #g = new Map([Class_It, Class_Wr, const_imageImageAdded, Class_re2, const_pdfjsSignatureInserted].map(item => [item._editorType, item]));
  constructor({
    uiManager,
    pageIndex,
    div,
    structTreeLayer,
    accessibilityManager,
    annotationLayer,
    drawLayer,
    textLayer,
    viewport,
    l10n
  }) {
    const list = [...AnnotationEditorLayer.#g.values()];
    if (!AnnotationEditorLayer._initialized) {
      AnnotationEditorLayer._initialized = !0;
      for (const item of list) item.initialize(l10n, uiManager);
    }
    uiManager.registerEditorTypes(list), this.#d = uiManager, this.pageIndex = pageIndex, this.div = div, this.#t = accessibilityManager, this.#s = annotationLayer, this.viewport = viewport, this.#h = textLayer, this.drawLayer = drawLayer, this._structTree = structTreeLayer, this.#d.addLayer(this);
  }
  get isEmpty() {
    return this.#n.size === 0;
  }
  get isInvisible() {
    return this.isEmpty && this.#d.getMode() === AnnotationEditorType.NONE;
  }
  updateToolbar(arg) {
    this.#d.updateToolbar(arg);
  }
  updateMode(arg = this.#d.getMode()) {
    switch (this.#S(), arg) {
      case AnnotationEditorType.NONE:
        this.div.classList.toggle("nonEditing", !0), this.disableTextSelection(), this.togglePointerEvents(!1), this.toggleAnnotationLayerPointerEvents(!0), this.disableClick();
        return;
      case AnnotationEditorType.INK:
        this.disableTextSelection(), this.togglePointerEvents(!0), this.enableClick();
        break;
      case AnnotationEditorType.HIGHLIGHT:
        this.enableTextSelection(), this.togglePointerEvents(!1), this.disableClick();
        break;
      default:
        this.disableTextSelection(), this.togglePointerEvents(!0), this.enableClick();
    }
    this.toggleAnnotationLayerPointerEvents(!1);
    const {
      classList
    } = this.div;
    if (classList.toggle("nonEditing", !1), arg === AnnotationEditorType.POPUP) classList.toggle("commentEditing", !0);else {
      classList.toggle("commentEditing", !1);
      for (const item of AnnotationEditorLayer.#g.values()) classList.toggle(`${item._type}Editing`, arg === item._editorType);
    }
    this.div.hidden = !1;
  }
  hasTextLayer(arg) {
    return arg === this.#h?.div;
  }
  setEditingState(arg) {
    this.#d.setEditingState(arg);
  }
  addCommands(arg) {
    this.#d.addCommands(arg);
  }
  cleanUndoStack(arg) {
    this.#d.cleanUndoStack(arg);
  }
  toggleDrawing(arg = !1) {
    this.div.classList.toggle("drawing", !arg);
  }
  togglePointerEvents(arg = !1) {
    this.div.classList.toggle("disabled", !arg);
  }
  toggleAnnotationLayerPointerEvents(arg = !1) {
    this.#s?.togglePointerEvents(arg);
  }
  get #v() {
    return this.#n.size !== 0 ? this.#n.values() : this.#d.getEditors(this.pageIndex);
  }
  async enable() {
    this.#l = !0, this.div.tabIndex = 0, this.togglePointerEvents(!0), this.div.classList.toggle("nonEditing", !1), this.#p?.abort(), this.#p = null;
    const set2 = new Set();
    for (const item of this.#v) item.enableEditing(), item.show(!0), item.annotationElementId && (this.#d.removeChangedExistingAnnotation(item), set2.add(item.annotationElementId));
    const value = this.#s;
    if (value) for (const editableAnnotation of value.getEditableAnnotations()) {
      if (editableAnnotation.hide(), this.#d.isDeletedAnnotationElement(editableAnnotation.data.id) || set2.has(editableAnnotation.data.id)) continue;
      const value2 = await this.deserialize(editableAnnotation);
      value2 && (this.addOrRebuild(value2), value2.enableEditing());
    }
    this.#l = !1, this.#d._eventBus.dispatch("editorsrendered", {
      source: this,
      pageNumber: this.pageIndex + 1
    });
  }
  disable() {
    if (this.#o = !0, this.div.tabIndex = -1, this.togglePointerEvents(!1), this.div.classList.toggle("nonEditing", !0), this.#h && !this.#p) {
      this.#p = new AbortController();
      const signal = this.#d.combinedSignal(this.#p);
      this.#h.div.addEventListener("pointerdown", event => {
        const {
            clientX,
            clientY,
            timeStamp
          } = event,
          value2 = this.#m;
        if (timeStamp - value2 > 500) {
          this.#m = timeStamp;
          return;
        }
        this.#m = -1;
        const {
          classList: classList2
        } = this.div;
        classList2.toggle("getElements", !0);
        const value3 = document.elementsFromPoint(clientX, clientY);
        if (classList2.toggle("getElements", !1), !this.div.contains(value3[0])) return;
        let id;
        const regExp2 = new RegExp(`^${pdfjsInternalEditorText}[0-9]+$`);
        for (const item of value3) if (regExp2.test(item.id)) {
          id = item.id;
          break;
        }
        if (!id) return;
        const value4 = this.#n.get(id);
        value4?.annotationElementId === null && (stopEvent(event), value4.dblclick(event));
      }, {
        signal,
        capture: !0
      });
    }
    const value = this.#s,
      list = [];
    if (value) {
      const map2 = new Map(),
        map3 = new Map();
      for (const item of this.#v) {
        if (item.disableEditing(), !item.annotationElementId) {
          list.push(item);
          continue;
        }
        if (item.serialize() !== null) {
          map2.set(item.annotationElementId, item);
          continue;
        } else map3.set(item.annotationElementId, item);
        this.getEditableAnnotation(item.annotationElementId)?.show(), item.remove();
      }
      for (const editableAnnotation of value.getEditableAnnotations()) {
        const {
          id
        } = editableAnnotation.data;
        if (this.#d.isDeletedAnnotationElement(id)) {
          editableAnnotation.updateEdited({
            deleted: !0
          });
          continue;
        }
        let value2 = map3.get(id);
        if (value2) {
          value2.resetAnnotationElement(editableAnnotation), value2.show(!1), editableAnnotation.show();
          continue;
        }
        value2 = map2.get(id), value2 && (this.#d.addChangedExistingAnnotation(value2), value2.renderAnnotationElement(editableAnnotation) && value2.show(!1)), editableAnnotation.show();
      }
    }
    this.#S(), this.isEmpty && (this.div.hidden = !0);
    const {
      classList
    } = this.div;
    for (const item of AnnotationEditorLayer.#g.values()) classList.remove(`${item._type}Editing`);
    this.disableTextSelection(), this.toggleAnnotationLayerPointerEvents(!0), value?.updateFakeAnnotations(list), this.#o = !1;
  }
  getEditableAnnotation(arg) {
    return this.#s?.getEditableAnnotation(arg) || null;
  }
  setActiveEditor(arg) {
    this.#d.getActive() !== arg && this.#d.setActiveEditor(arg);
  }
  enableTextSelection() {
    if (this.div.tabIndex = -1, this.#h?.div && !this.#f) {
      this.#f = new AbortController();
      const signal = this.#d.combinedSignal(this.#f);
      this.#h.div.addEventListener("pointerdown", this.#y.bind(this), {
        signal
      }), this.#h.div.classList.add("highlighting");
    }
  }
  disableTextSelection() {
    this.div.tabIndex = 0, this.#h?.div && this.#f && (this.#f.abort(), this.#f = null, this.#h.div.classList.remove("highlighting"));
  }
  #y(arg) {
    this.#d.unselectAll();
    const {
      target
    } = arg;
    if (target === this.#h.div || (target.getAttribute("role") === "img" || target.classList.contains("endOfContent") || target.classList.contains("textLayerImages") || target.classList.contains("textLayerImagePlaceholder")) && this.#h.div.contains(target)) {
      const {
        isMac
      } = FeatureTest.platform;
      if (arg.button !== 0 || arg.ctrlKey && isMac) return;
      this.#d.showAllEditors("highlight", !0, !0), Class_re2.startDrawing(this, this.#d, this.#d.direction === "ltr", arg), arg.preventDefault();
    }
  }
  enableClick() {
    if (this.#i) return;
    this.#i = new AbortController();
    const signal = this.#d.combinedSignal(this.#i);
    this.div.addEventListener("pointerdown", this.pointerdown.bind(this), {
      signal
    });
    const value = this.pointerup.bind(this);
    this.div.addEventListener("pointerup", value, {
      signal
    }), this.div.addEventListener("pointercancel", value, {
      signal
    });
  }
  disableClick() {
    this.#i?.abort(), this.#i = null;
  }
  attach(arg) {
    this.#n.set(arg.id, arg);
    const {
      annotationElementId
    } = arg;
    annotationElementId && this.#d.isDeletedAnnotationElement(annotationElementId) && this.#d.removeDeletedAnnotationElement(arg);
  }
  detach(arg) {
    this.#n.delete(arg.id), this.#t?.removePointerInTextLayer(arg.contentDiv), !this.#o && arg.annotationElementId && this.#d.addDeletedAnnotationElement(arg);
  }
  remove(arg) {
    this.detach(arg), this.#d.removeEditor(arg), arg.div.remove(), arg.isAttachedToDOM = !1;
  }
  changeParent(arg) {
    arg.parent !== this && (arg.parent && arg.annotationElementId && (this.#d.addDeletedAnnotationElement(arg), Class_H.deleteAnnotationElement(arg), arg.annotationElementId = null), this.attach(arg), arg.parent?.detach(arg), arg.setParent(this), arg.div && arg.isAttachedToDOM && (arg.div.remove(), this.div.append(arg.div)));
  }
  add(arg) {
    if (!(arg.parent === this && arg.isAttachedToDOM)) {
      if (this.changeParent(arg), this.#d.addEditor(arg), this.attach(arg), !arg.isAttachedToDOM) {
        const value = arg.render();
        this.div.append(value), arg.isAttachedToDOM = !0;
      }
      arg.fixAndSetPosition(), arg.onceAdded(!this.#l), this.#d.addToAnnotationStorage(arg), arg._reportTelemetry(arg.telemetryInitialData);
    }
  }
  moveEditorInDOM(arg) {
    if (!arg.isAttachedToDOM) return;
    const {
      activeElement
    } = document;
    arg.div.contains(activeElement) && !this.#r && (arg._focusEventsAllowed = !1, this.#r = setTimeout(() => {
      this.#r = null, arg.div.contains(document.activeElement) ? arg._focusEventsAllowed = !0 : (arg.div.addEventListener("focusin", () => {
        arg._focusEventsAllowed = !0;
      }, {
        once: !0,
        signal: this.#d._signal
      }), activeElement.focus());
    }, 0)), arg._structTreeParentId = this.#t?.moveElementInDOM(this.div, arg.div, arg.contentDiv, !0);
  }
  addOrRebuild(arg) {
    arg.needsToBeRebuilt() ? (arg.parent ||= this, arg.rebuild(), arg.show()) : this.add(arg);
  }
  addUndoableEditor(arg) {
    const cmd = () => arg._uiManager.rebuild(arg),
      undo = () => {
        arg.remove();
      };
    this.addCommands({
      cmd,
      undo,
      mustExec: !1
    });
  }
  getEditorByUID(arg) {
    for (const item of this.#n.values()) if (item.uid === arg) return item;
    return null;
  }
  get #b() {
    return AnnotationEditorLayer.#g.get(this.#d.getMode());
  }
  combinedSignal(arg) {
    return this.#d.combinedSignal(arg);
  }
  #w(arg) {
    const value = this.#b;
    return value ? new value.prototype.constructor(arg) : null;
  }
  canCreateNewEmptyEditor() {
    return this.#b?.canCreateNewEmptyEditor();
  }
  async pasteEditor(arg, arg2) {
    this.updateToolbar(arg), await this.#d.updateMode(arg.mode);
    const {
        offsetX,
        offsetY
      } = this.#A(),
      id = this.#d.getId(),
      value = this.#w({
        parent: this,
        id,
        x: offsetX,
        y: offsetY,
        uiManager: this.#d,
        isCentered: !0,
        ...arg2
      });
    value && this.add(value);
  }
  async deserialize(arg) {
    return (await AnnotationEditorLayer.#g.get(arg.annotationType ?? arg.annotationEditorType)?.deserialize(arg, this, this.#d)) || null;
  }
  createAndAddNewEditor(arg, isCentered, arg2 = {}) {
    const id = this.#d.getId(),
      value = this.#w({
        parent: this,
        id,
        x: arg.offsetX,
        y: arg.offsetY,
        uiManager: this.#d,
        isCentered,
        ...arg2
      });
    return value && this.add(value), value;
  }
  get boundingClientRect() {
    return this.div.getBoundingClientRect();
  }
  #A() {
    const {
        x: value,
        y: value2,
        width,
        height
      } = this.boundingClientRect,
      value3 = Math.max(0, value),
      value4 = Math.max(0, value2),
      value5 = Math.min(window.innerWidth, value + width),
      value6 = Math.min(window.innerHeight, value2 + height),
      value7 = (value3 + value5) / 2 - value,
      value8 = (value4 + value6) / 2 - value2,
      [offsetX, offsetY] = this.viewport.rotation % 180 === 0 ? [value7, value8] : [value8, value7];
    return {
      offsetX,
      offsetY
    };
  }
  addNewEditor(arg = {}) {
    this.createAndAddNewEditor(this.#A(), !0, arg);
  }
  setSelected(arg) {
    this.#d.setSelected(arg);
  }
  toggleSelected(arg) {
    this.#d.toggleSelected(arg);
  }
  unselect(arg) {
    this.#d.unselect(arg);
  }
  pointerup(arg) {
    const {
      isMac
    } = FeatureTest.platform;
    if (arg.button !== 0 || arg.ctrlKey && isMac || arg.target !== this.div || !this.#a || (this.#a = !1, this.#b?.isDrawer && this.#b.supportMultipleDrawings)) return;
    if (!this.#e) {
      this.#e = !0;
      return;
    }
    const mode = this.#d.getMode();
    if (mode === AnnotationEditorType.STAMP || mode === AnnotationEditorType.POPUP || mode === AnnotationEditorType.SIGNATURE) {
      this.#d.unselectAll();
      return;
    }
    this.createAndAddNewEditor(arg, !1);
  }
  pointerdown(arg) {
    if (this.#d.getMode() === AnnotationEditorType.HIGHLIGHT && this.enableTextSelection(), this.#a) {
      this.#a = !1;
      return;
    }
    const {
      isMac
    } = FeatureTest.platform;
    if (arg.button !== 0 || arg.ctrlKey && isMac || arg.target !== this.div) return;
    if (this.#a = !0, this.#b?.isDrawer) {
      this.startDrawingSession(arg);
      return;
    }
    const active = this.#d.getActive();
    this.#e = !active || active.isEmpty();
  }
  startDrawingSession(arg) {
    if (this.div.focus({
      preventScroll: !0
    }), this.#c) {
      this.#b.startDrawing(this, this.#d, !1, arg);
      return;
    }
    this.#d.setCurrentDrawingSession(this), this.#c = new AbortController();
    const signal = this.#d.combinedSignal(this.#c);
    this.div.addEventListener("blur", ({
      relatedTarget
    }) => {
      relatedTarget && !this.div.contains(relatedTarget) && (this.#u = null, this.commitOrRemove());
    }, {
      signal
    }), this.#b.startDrawing(this, this.#d, !1, arg);
  }
  pause(arg) {
    if (arg) {
      const {
        activeElement
      } = document;
      this.div.contains(activeElement) && (this.#u = activeElement);
      return;
    }
    this.#u && setTimeout(() => {
      this.#u?.focus(), this.#u = null;
    }, 0);
  }
  endDrawingSession(arg = !1) {
    return this.#c ? (this.#d.setCurrentDrawingSession(null), this.#c.abort(), this.#c = null, this.#u = null, this.#b.endDrawing(arg)) : null;
  }
  findNewParent(arg, arg2, arg3) {
    const parent = this.#d.findParent(arg2, arg3);
    return parent === null || parent === this ? !1 : (parent.changeParent(arg), !0);
  }
  commitOrRemove() {
    return this.#c ? (this.endDrawingSession(), !0) : !1;
  }
  onScaleChanging() {
    this.#c && this.#b.onScaleChangingWhenDrawing(this);
  }
  destroy() {
    this.commitOrRemove(), this.#d.getActive()?.parent === this && (this.#d.commitOrRemove(), this.#d.setActiveEditor(null)), this.#r && (clearTimeout(this.#r), this.#r = null);
    for (const item of this.#n.values()) this.#t?.removePointerInTextLayer(item.contentDiv), item.setParent(null), item.isAttachedToDOM = !1, item.div.remove();
    this.div = null, this.#n.clear(), this.#d.removeLayer(this);
  }
  #S() {
    for (const item of this.#n.values()) item.isEmpty() && item.remove();
  }
  async render({
    viewport
  }) {
    this.viewport = viewport, setLayerDimensions(this.div, viewport);
    for (const editor of this.#d.getEditors(this.pageIndex)) this.add(editor), editor.rebuild();
    await this.#d.findClonesForPage(this), this.div.hidden = this.isEmpty, this.updateMode();
  }
  update({
    viewport
  }) {
    this.#d.commitOrRemove(), this.#S();
    const rotation = this.viewport.rotation,
      rotation2 = viewport.rotation;
    if (this.viewport = viewport, setLayerDimensions(this.div, {
      rotation: rotation2
    }), rotation !== rotation2) for (const item of this.#n.values()) item.rotate(rotation2);
  }
  get pageDimensions() {
    const {
      pageWidth,
      pageHeight
    } = this.viewport.rawDims;
    return [pageWidth, pageHeight];
  }
  get scale() {
    return this.#d.viewParameters.realScale;
  }
}

const_vl();

function fn_sd(arg, arg2) {
  return arg === arg2 ? 0 : arg.compareDocumentPosition(arg2) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
}

function fn_Ws(arg) {
  return arg ? arg.nodeType === Node.ELEMENT_NODE ? arg.closest(".textLayer") : arg.parentElement?.closest(".textLayer") || null : null;
}

function fn_id(arg, arg2, arg3, arg4) {
  if (arg === arg3) return arg2 <= arg4;
  const value = arg.compareDocumentPosition(arg3);
  return value & Node.DOCUMENT_POSITION_FOLLOWING ? !0 : value & Node.DOCUMENT_POSITION_PRECEDING ? !1 : null;
}

function fn_On2(container, offset, arg) {
  if (container.nodeType !== Node.ELEMENT_NODE || !container.classList.contains("textLayer") || offset !== container.childNodes.length) return {
    container,
    offset
  };
  let container2 = container.lastChild;
  return container2?.nodeType === Node.ELEMENT_NODE && container2.classList.contains("endOfContent") && (container2 = container2.previousSibling), !container2 || !arg.contains(container2) ? null : container2.nodeType === Node.TEXT_NODE ? {
    container: container2,
    offset: container2.textContent.length
  } : {
    container: container2,
    offset: container2.childNodes.length
  };
}

export class DrawLayer {
  #t = null;
  #e = new Map();
  #s = null;
  #i = null;
  #r = null;
  #n = null;
  #a = new Map();
  static #o = 0;
  static #l = 0;
  static #c = null;
  static #u = new Set();
  static #h = !1;
  static #f = new Set();
  static #p = new WeakMap();
  constructor({
    filterFactory = null,
    pageColors = null,
    pageIndex,
    textLayer = null
  }) {
    if (this.pageIndex = pageIndex, this.#i = filterFactory, this.#r = pageColors, textLayer) {
      const value = DrawLayer.#p.get(textLayer);
      if (value?.selectionDiv && (value.selectionDiv.remove(), DrawLayer.#u.delete(value.selectionDiv)), DrawLayer.#p.set(textLayer, {
        drawLayer: this
      }), DrawLayer.#f.add(textLayer), this.#s = textLayer, this.#n = new MutationObserver(arg => {
        if (!(!this.#t || !this.#s?.isConnected || !DrawLayer.#d())) {
          for (const {
            addedNodes
          } of arg) for (const addedNode of addedNodes) if (addedNode.nodeType === Node.ELEMENT_NODE && addedNode.classList.contains("endOfContent")) {
            DrawLayer.#v();
            return;
          }
        }
      }), this.#n.observe(textLayer, {
        childList: !0
      }), DrawLayer.#c === null) {
        DrawLayer.#c = new AbortController();
        const {
          signal
        } = DrawLayer.#c;
        document.addEventListener("selectionchange", DrawLayer.#v.bind(DrawLayer), {
          signal
        }), document.addEventListener("pointerdown", () => {
          DrawLayer.#h = !0;
        }, {
          signal
        }), document.addEventListener("pointerup", () => {
          DrawLayer.#h = !1;
        }, {
          signal
        }), window.addEventListener("blur", () => {
          DrawLayer.#h = !1;
        }, {
          signal
        });
      }
    }
  }
  setParent(arg) {
    if (!this.#t) {
      this.#t = arg, this.#s?.isConnected && DrawLayer.#d() && DrawLayer.#v();
      return;
    }
    if (this.#t !== arg) {
      if (this.#e.size > 0) for (const item of this.#e.values()) item.remove(), arg.append(item);
      this.#t = arg;
    }
  }
  static #m(arg) {
    const value = this.#p.get(arg);
    value?.selectionDiv && (value.selectionDiv.remove(), this.#u.delete(value.selectionDiv), value.selectionDiv = null, value.path = null);
  }
  static #d() {
    const selection = document.getSelection();
    return !!selection && !selection.isCollapsed;
  }
  static #g() {
    return this.#f.keys().filter(item => item.isConnected).toArray().sort(fn_sd);
  }
  static #v() {
    const selection = document.getSelection();
    if (!selection || selection.isCollapsed) {
      for (const item of this.#u) item.remove();
      this.#u.clear();
      return;
    }
    const weakMap = new WeakMap(),
      value = this.#g(),
      list = [];
    for (let count = 0, rangeCount = selection.rangeCount; count < rangeCount; count++) {
      const rangeAt = selection.getRangeAt(count);
      if (rangeAt.collapsed) continue;
      let {
          startContainer,
          startOffset,
          endContainer,
          endOffset
        } = rangeAt,
        value2 = fn_Ws(startContainer),
        value3 = fn_Ws(endContainer);
      const value4 = value2 === null,
        value5 = value3 === null;
      if (this.#h && value4 !== value5) return;
      if (selection.rangeCount === 1) {
        const {
            anchorNode,
            anchorOffset,
            focusNode,
            focusOffset
          } = selection,
          value8 = fn_Ws(anchorNode),
          value9 = fn_Ws(focusNode),
          value10 = fn_id(anchorNode, anchorOffset, focusNode, focusOffset);
        value8 && value9 && value10 !== null && (value10 ? (startContainer = anchorNode, startOffset = anchorOffset, value2 = value8, endContainer = focusNode, endOffset = focusOffset, value3 = value9) : (startContainer = focusNode, startOffset = focusOffset, value2 = value9, endContainer = anchorNode, endOffset = anchorOffset, value3 = value8));
      }
      const value6 = value.filter(item => rangeAt.intersectsNode(item));
      if (value6.length === 0) continue;
      let value7 = !1;
      if (value2 || (value2 = value6[0], startContainer = value2, startOffset = 0, value7 = !0), value3 || (value3 = value6.at(-1), endContainer = value3, endOffset = value3.childNodes.length, value7 = !0), endContainer.nodeType === Node.ELEMENT_NODE) {
        if (endContainer.classList.contains("endOfContent")) {
          const previousSibling = endContainer.previousSibling;
          if (!previousSibling) continue;
          endContainer = previousSibling, endOffset = previousSibling.nodeType === Node.TEXT_NODE ? previousSibling.textContent.length : previousSibling.childNodes.length;
        } else if (endContainer.classList.contains("textLayer") && endContainer.childNodes.length === endOffset) {
          const value8 = fn_On2(endContainer, endOffset, value3);
          if (!value8) continue;
          endContainer = value8.container, endOffset = value8.offset;
        }
      }
      if (startContainer.nodeType === Node.ELEMENT_NODE) {
        const value8 = fn_On2(startContainer, startOffset, value2);
        if (!value8) continue;
        startContainer = value8.container, startOffset = value8.offset;
      }
      if (value2 === value3 && !value7 && value6.includes(value2)) {
        list.push([rangeAt, value2]);
        continue;
      }
      for (const item of value6) {
        const firstChild = item.firstChild;
        if (!firstChild) continue;
        const range = document.createRange();
        if (item === value2 ? range.setStart(startContainer, startOffset) : range.setStartBefore(firstChild), item === value3) range.setEnd(endContainer, endOffset);else {
          const lastChild = item.lastChild;
          if (!lastChild) continue;
          if (lastChild.nodeType === Node.ELEMENT_NODE && lastChild.classList.contains("endOfContent")) {
            const previousSibling = lastChild.previousSibling;
            if (!previousSibling) continue;
            range.setEndAfter(previousSibling);
          } else range.setEndAfter(lastChild);
        }
        range.collapsed || list.push([range, item]);
      }
    }
    const set2 = new Set(list.map(item => item[1]));
    for (const item of this.#f) set2.has(item) || this.#m(item);
    for (const [item, item2] of list) {
      const value2 = DrawLayer.#p.get(item2);
      if (!value2) continue;
      let value3 = weakMap.get(item2);
      if (!value3) {
        const boundingClientRect = item2.getBoundingClientRect();
        value3 = (arg, arg2, arg3, arg4) => ({
          x: (arg - boundingClientRect.x) / boundingClientRect.width,
          y: (arg2 - boundingClientRect.y) / boundingClientRect.height,
          width: arg3 / boundingClientRect.width,
          height: arg4 / boundingClientRect.height
        }), weakMap.set(item2, value3);
      }
      const list2 = [];
      for (let {
        x: clientRect,
        y: clientRect2,
        width,
        height
      } of item.getClientRects()) width === 0 || height === 0 || ({
        x: clientRect,
        y: clientRect2,
        width,
        height
      } = value3(clientRect, clientRect2, width, height), !(width === 1 && height === 1) && list2.push(`M${clientRect} ${clientRect2} h${width} v${height} h-${width} Z`));
      if (list2.length === 0) continue;
      const drawLayer = value2.drawLayer;
      let selectionDiv = value2.selectionDiv,
        path = value2.path;
      if (!selectionDiv) {
        const value4 = `clip_selection_${DrawLayer.#l++}`;
        selectionDiv = document.createElement("div"), selectionDiv.className = "selection", selectionDiv.style.clipPath = `url(#${value4})`;
        const value5 = drawLayer.#i?.createSelectionStyle(drawLayer.#r);
        if (value5) for (const [item3, item4] of Object.entries(value5)) selectionDiv.style.setProperty(item3, item4);
        const value6 = DrawLayer._svgFactory.create(1, 1, !0);
        value6.setAttribute("aria-hidden", "true"), value6.setAttribute("width", "100%"), value6.setAttribute("height", "100%");
        const element = DrawLayer._svgFactory.createElement("clipPath");
        element.setAttribute("id", value4), element.setAttribute("clipPathUnits", "objectBoundingBox"), path = DrawLayer._svgFactory.createElement("path"), element.append(path), value6.append(element), selectionDiv.append(value6), value2.path = path, value2.selectionDiv = selectionDiv;
      }
      drawLayer.#t && selectionDiv.parentNode !== drawLayer.#t && (drawLayer.#t.append(selectionDiv), this.#u.add(selectionDiv)), path.setAttribute("d", list2.join(" "));
    }
  }
  static get _svgFactory() {
    return shadow(this, "_svgFactory", new DOMSVGFactory());
  }
  static #y(arg, [arg2, arg3, arg4, arg5]) {
    const {
      style
    } = arg;
    style.top = `${100 * arg3}%`, style.left = `${100 * arg2}%`, style.width = `${100 * arg4}%`, style.height = `${100 * arg5}%`;
  }
  #b() {
    const value = DrawLayer._svgFactory.create(1, 1, !0);
    return this.#t.append(value), value.setAttribute("aria-hidden", "true"), value;
  }
  #w(arg, arg2) {
    const element = DrawLayer._svgFactory.createElement("clipPath");
    arg.append(element);
    const value = `clip_${arg2}`;
    element.setAttribute("id", value), element.setAttribute("clipPathUnits", "objectBoundingBox");
    const element2 = DrawLayer._svgFactory.createElement("use");
    return element.append(element2), element2.setAttribute("href", `#${arg2}`), element2.classList.add("clip"), value;
  }
  #A(arg, arg2) {
    for (const [item, item2] of Object.entries(arg2)) item2 === null ? arg.removeAttribute(item) : arg.setAttribute(item, item2);
  }
  draw(arg, arg2 = !1, arg3 = !1) {
    const id = DrawLayer.#o++,
      value = this.#b(),
      element = DrawLayer._svgFactory.createElement("defs");
    value.append(element);
    const element2 = DrawLayer._svgFactory.createElement("path");
    element.append(element2);
    const value2 = `path_${id}`;
    element2.setAttribute("id", value2), element2.setAttribute("vector-effect", "non-scaling-stroke"), arg2 && this.#a.set(id, element2);
    const value3 = arg3 ? this.#w(element, value2) : null,
      element3 = DrawLayer._svgFactory.createElement("use");
    return value.append(element3), element3.setAttribute("href", `#${value2}`), this.updateProperties(value, arg), this.#e.set(id, value), {
      id,
      clipPathId: `url(#${value3})`
    };
  }
  drawOutline(arg, arg2) {
    const value = DrawLayer.#o++,
      value2 = this.#b(),
      element = DrawLayer._svgFactory.createElement("defs");
    value2.append(element);
    const element2 = DrawLayer._svgFactory.createElement("path");
    element.append(element2);
    const value3 = `path_${value}`;
    element2.setAttribute("id", value3), element2.setAttribute("vector-effect", "non-scaling-stroke");
    let value4;
    if (arg2) {
      const element4 = DrawLayer._svgFactory.createElement("mask");
      element.append(element4), value4 = `mask_${value}`, element4.setAttribute("id", value4), element4.setAttribute("maskUnits", "objectBoundingBox");
      const element5 = DrawLayer._svgFactory.createElement("rect");
      element4.append(element5), element5.setAttribute("width", "1"), element5.setAttribute("height", "1"), element5.setAttribute("fill", "white");
      const element6 = DrawLayer._svgFactory.createElement("use");
      element4.append(element6), element6.setAttribute("href", `#${value3}`), element6.setAttribute("stroke", "none"), element6.setAttribute("fill", "black"), element6.setAttribute("fill-rule", "nonzero"), element6.classList.add("mask");
    }
    const element3 = DrawLayer._svgFactory.createElement("use");
    value2.append(element3), element3.setAttribute("href", `#${value3}`), value4 && element3.setAttribute("mask", `url(#${value4})`);
    const value5 = element3.cloneNode();
    return value2.append(value5), element3.classList.add("mainOutline"), value5.classList.add("secondaryOutline"), this.updateProperties(value2, arg), this.#e.set(value, value2), value;
  }
  finalizeDraw(arg, arg2) {
    this.#a.delete(arg), this.updateProperties(arg, arg2);
  }
  updateProperties(arg, arg2) {
    if (!arg2) return;
    const {
        root,
        bbox,
        rootClass,
        path
      } = arg2,
      value = typeof arg == "number" ? this.#e.get(arg) : arg;
    if (value) {
      if (root && this.#A(value, root), bbox && DrawLayer.#y(value, bbox), rootClass) {
        const {
          classList
        } = value;
        for (const [item, item2] of Object.entries(rootClass)) classList.toggle(item, item2);
      }
      if (path) {
        const firstElementChild = value.firstElementChild.firstElementChild;
        this.#A(firstElementChild, path);
      }
    }
  }
  updateParent(arg, arg2) {
    if (arg2 === this) return;
    const value = this.#e.get(arg);
    value && (arg2.#t.append(value), this.#e.delete(arg), arg2.#e.set(arg, value));
  }
  remove(arg) {
    this.#a.delete(arg), this.#t !== null && (this.#e.get(arg).remove(), this.#e.delete(arg));
  }
  destroy() {
    this.#t = null;
    for (const item of this.#e.values()) item.remove();
    this.#e.clear(), this.#a.clear(), this.#n?.disconnect(), this.#n = null, this.#s && (DrawLayer.#p.get(this.#s)?.drawLayer === this && (DrawLayer.#m(this.#s), DrawLayer.#p.delete(this.#s), DrawLayer.#f.delete(this.#s), DrawLayer.#f.size === 0 && (DrawLayer.#c?.abort(), DrawLayer.#c = null, DrawLayer.#h = !1)), this.#s = null);
  }
}

function fn_zs(arg) {
  return `${(arg * 100).toFixed(2)}%`;
}

export class TextLayerImages {
  #t = [];
  #e = new Map();
  #s = null;
  #i = 0;
  #r = 0;
  #n = 0;
  static #a = null;
  constructor(arg, arg2, arg3, arg4) {
    this.#i = arg, this.#t = arg2, this.#r = arg3.rawDims.pageWidth, this.#n = arg3.rawDims.pageHeight, this.#s = arg4;
  }
  render() {
    const element = document.createElement("div");
    element.className = "textLayerImages";
    for (let count = 0; count < this.#t.length; count += 6) {
      const value = this.#o(this.#t.subarray(count, count + 6));
      value && element.append(value);
    }
    return element.addEventListener("contextmenu", event => {
      if (!(event.target instanceof HTMLCanvasElement)) return;
      const target = event.target,
        value = this.#e.get(target);
      if (!value) return;
      const value2 = TextLayerImages.#a?.deref();
      if (value2 === target) return;
      value2 && (value2.width = 0, value2.height = 0), TextLayerImages.#a = new WeakRef(target);
      const {
          inverseTransform,
          x1,
          y1,
          width,
          height
        } = value,
        value3 = this.#s(),
        value4 = Math.ceil(x1 * value3.width),
        value5 = Math.ceil(y1 * value3.height),
        value6 = Math.floor((x1 + width / this.#r) * value3.width),
        value7 = Math.floor((y1 + height / this.#n) * value3.height);
      target.width = value6 - value4, target.height = value7 - value5;
      const context = target.getContext("2d");
      context.setTransform(...inverseTransform), context.translate(-value4, -value5), context.drawImage(value3, 0, 0);
    }), element;
  }
  #o([x1, y1, arg, arg2, arg3, arg4]) {
    const width = Math.hypot((arg3 - x1) * this.#r, (arg4 - y1) * this.#n),
      height = Math.hypot((arg - x1) * this.#r, (arg2 - y1) * this.#n);
    if (width < this.#i || height < this.#i) return null;
    const list = [(arg3 - x1) * this.#r / width, (arg4 - y1) * this.#n / width, (arg - x1) * this.#r / height, (arg2 - y1) * this.#n / height, 0, 0],
      inverseTransform = Util.inverseTransform(list),
      element = document.createElement("canvas");
    return element.className = "textLayerImagePlaceholder", element.width = 0, element.height = 0, Object.assign(element.style, {
      opacity: 0,
      position: "absolute",
      left: fn_zs(x1),
      top: fn_zs(y1),
      width: fn_zs(width / this.#r),
      height: fn_zs(height / this.#n),
      transformOrigin: "0% 0%",
      transform: `matrix(${list.join(",")})`
    }), this.#e.set(element, {
      inverseTransform,
      width,
      height,
      x1,
      y1
    }), element;
  }
}

globalThis._pdfjsTestingUtils = {
  HighlightOutliner
}, globalThis.pdfjsLib = {
  AbortException,
  AnnotationEditorLayer,
  AnnotationEditorParamsType,
  AnnotationEditorType,
  AnnotationEditorUIManager,
  AnnotationLayer,
  AnnotationMode,
  AnnotationType,
  applyOpacity,
  build,
  ColorPicker,
  createValidAbsoluteUrl,
  CSSConstants,
  DOMSVGFactory,
  DrawLayer,
  FeatureTest,
  fetchData,
  findContrastColor,
  getDocument,
  getFilenameFromUrl,
  getPdfFilenameFromUrl,
  getRGB,
  getRGBA,
  getUuid,
  GlobalWorkerOptions,
  ImageKind,
  InvalidPDFException,
  isDataScheme,
  isPdfFile,
  isValidExplicitDest,
  makeArr,
  makeMap,
  makeObj,
  makeSet,
  MathClamp,
  noContextMenu,
  normalizeUnicode,
  OPS,
  OutputScale,
  PasswordException,
  PasswordResponses,
  PDFDataRangeTransport,
  PDFDateString,
  PDFWorker,
  PermissionFlag,
  PixelsPerInch,
  RenderingCancelledException,
  renderRichText,
  ResponseException,
  setLayerDimensions,
  shadow,
  SignatureExtractor,
  stopEvent,
  SupportedImageMimeTypes: set,
  TextLayer,
  TextLayerImages,
  TouchManager,
  updateUrlHash,
  Util,
  VerbosityLevel,
  version: version2,
  XfaLayer
};
