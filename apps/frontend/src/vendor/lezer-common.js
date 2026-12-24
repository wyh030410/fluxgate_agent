

export const const_mt = 1024;

let const_Ve = 0;

class Class_L {
  constructor(from, to) {
    this.from = from, this.to = to;
  }
}

export class Class_A {
  constructor(arg = {}) {
    this.id = const_Ve++, this.perNode = !!arg.perNode, this.deserialize = arg.deserialize || (() => {
      throw new Error("This node type doesn't define a deserialize function");
    }), this.combine = arg.combine || null;
  }
  add(arg) {
    if (this.perNode) throw new RangeError("Can't add per-node props to node types");
    return typeof arg != "function" && (arg = Class_W.match(arg)), arg2 => {
      let value = arg(arg2);
      return value === void 0 ? null : [this, value];
    };
  }
}

Class_A.closedBy = new Class_A({
  deserialize: arg => arg.split(" ")
}), Class_A.openedBy = new Class_A({
  deserialize: arg => arg.split(" ")
}), Class_A.group = new Class_A({
  deserialize: arg => arg.split(" ")
}), Class_A.isolate = new Class_A({
  deserialize: arg => {
    if (arg && arg != "rtl" && arg != "ltr" && arg != "auto") throw new RangeError("Invalid value for isolate: " + arg);
    return arg || "auto";
  }
}), Class_A.contextHash = new Class_A({
  perNode: !0
}), Class_A.lookAhead = new Class_A({
  perNode: !0
}), Class_A.mounted = new Class_A({
  perNode: !0
});

class Class_ie {
  constructor(tree, overlay, parser, bracketed = !1) {
    this.tree = tree, this.overlay = overlay, this.parser = parser, this.bracketed = bracketed;
  }
  static get(arg) {
    return arg && arg.props && arg.props[Class_A.mounted.id];
  }
}

const const_Se = Object.create(null);

export class Class_W {
  constructor(name, props, id, flags = 0) {
    this.name = name, this.props = props, this.id = id, this.flags = flags;
  }
  static define(arg) {
    let value = arg.props && arg.props.length ? Object.create(null) : const_Se,
      value2 = (arg.top ? 1 : 0) | (arg.skipped ? 2 : 0) | (arg.error ? 4 : 0) | (arg.name == null ? 8 : 0),
      value3 = new Class_W(arg.name || "", value, arg.id, value2);
    if (arg.props) {
      for (let prop of arg.props) if (Array.isArray(prop) || (prop = prop(value3)), prop) {
        if (prop[0].perNode) throw new RangeError("Can't store a per-node prop on a node type");
        value[prop[0].id] = prop[1];
      }
    }
    return value3;
  }
  prop(arg) {
    return this.props[arg.id];
  }
  get isTop() {
    return (this.flags & 1) > 0;
  }
  get isSkipped() {
    return (this.flags & 2) > 0;
  }
  get isError() {
    return (this.flags & 4) > 0;
  }
  get isAnonymous() {
    return (this.flags & 8) > 0;
  }
  is(arg) {
    if (typeof arg == "string") {
      if (this.name == arg) return !0;
      let value = this.prop(Class_A.group);
      return value ? value.indexOf(arg) > -1 : !1;
    }
    return this.id == arg;
  }
  static match(arg) {
    let value = Object.create(null);
    for (let value2 in arg) for (let item of value2.split(" ")) value[item] = arg[value2];
    return arg2 => {
      for (let value2 = arg2.prop(Class_A.group), value3 = -1; value3 < (value2 ? value2.length : 0); value3++) {
        let value4 = value[value3 < 0 ? arg2.name : value2[value3]];
        if (value4) return value4;
      }
    };
  }
}

Class_W.none = new Class_W("", Object.create(null), 0, 8);

export class Class_Fe {
  constructor(types) {
    this.types = types;
    for (let count = 0; count < types.length; count++) if (types[count].id != count) throw new RangeError("Node type ids should correspond to array positions when creating a node set");
  }
  extend(...arg) {
    let list = [];
    for (let type of this.types) {
      let value = null;
      for (let item of arg) {
        let value2 = item(type);
        if (value2) {
          value || (value = Object.assign({}, type.props));
          let value3 = value2[1],
            value4 = value2[0];
          value4.combine && value4.id in value && (value3 = value4.combine(value[value4.id], value3)), value[value4.id] = value3;
        }
      }
      list.push(value ? new Class_W(type.name, value, type.id, type.flags) : type);
    }
    return new Class_Fe(list);
  }
}

const weakMap = new WeakMap();

const weakMap2 = new WeakMap();

export var const_w;

(function (arg) {
  arg[arg.ExcludeBuffers = 1] = "ExcludeBuffers", arg[arg.IncludeAnonymous = 2] = "IncludeAnonymous", arg[arg.IgnoreMounts = 4] = "IgnoreMounts", arg[arg.IgnoreOverlays = 8] = "IgnoreOverlays", arg[arg.EnterBracketed = 16] = "EnterBracketed";
})(const_w || (const_w = {}));

export class Class_j {
  constructor(type, children, positions, length, arg) {
    if (this.type = type, this.children = children, this.positions = positions, this.length = length, this.props = null, arg && arg.length) {
      this.props = Object.create(null);
      for (let [item, item2] of arg) this.props[typeof item == "number" ? item : item.id] = item2;
    }
  }
  toString() {
    let value = Class_ie.get(this);
    if (value && !value.overlay) return value.tree.toString();
    let value2 = "";
    for (let item of this.children) {
      let string2 = item.toString();
      string2 && (value2 && (value2 += ","), value2 += string2);
    }
    return this.type.name ? (/\W/.test(this.type.name) && !this.type.isError ? JSON.stringify(this.type.name) : this.type.name) + (value2.length ? "(" + value2 + ")" : "") : value2;
  }
  cursor(arg = 0) {
    return new Class_me(this.topNode, arg);
  }
  cursorAt(arg, arg2 = 0, arg3 = 0) {
    let value = weakMap.get(this) || this.topNode,
      value2 = new Class_me(value);
    return value2.moveTo(arg, arg2), weakMap.set(this, value2._tree), value2;
  }
  get topNode() {
    return new Class_T(this, 0, 0, null);
  }
  resolve(arg, arg2 = 0) {
    let value = fn_oe(weakMap.get(this) || this.topNode, arg, arg2, !1);
    return weakMap.set(this, value), value;
  }
  resolveInner(arg, arg2 = 0) {
    let value = fn_oe(weakMap2.get(this) || this.topNode, arg, arg2, !0);
    return weakMap2.set(this, value), value;
  }
  resolveStack(arg, arg2 = 0) {
    return fn_Xe2(this, arg, arg2);
  }
  iterate(arg) {
    let {
        enter,
        leave,
        from = 0,
        to = this.length
      } = arg,
      mode = arg.mode || 0,
      value = (mode & const_w.IncludeAnonymous) > 0;
    for (let value2 = this.cursor(mode | const_w.IncludeAnonymous);;) {
      let value3 = !1;
      if (value2.from <= to && value2.to >= from && (!value && value2.type.isAnonymous || enter(value2) !== !1)) {
        if (value2.firstChild()) continue;
        value3 = !0;
      }
      for (; value3 && leave && (value || !value2.type.isAnonymous) && leave(value2), !value2.nextSibling();) {
        if (!value2.parent()) return;
        value3 = !0;
      }
    }
  }
  prop(arg) {
    return arg.perNode ? this.props ? this.props[arg.id] : void 0 : this.type.prop(arg);
  }
  get propValues() {
    let list = [];
    if (this.props) for (let value in this.props) list.push([+value, this.props[value]]);
    return list;
  }
  balance(arg = {}) {
    return this.children.length <= 8 ? this : fn_Ae(Class_W.none, this.children, this.positions, 0, this.children.length, 0, this.length, (arg2, arg3, arg4) => new Class_j(this.type, arg2, arg3, arg4, this.propValues), arg.makeTree || ((arg2, arg3, arg4) => new Class_j(Class_W.none, arg2, arg3, arg4)));
  }
  static build(arg) {
    return fn_Ye(arg);
  }
}

Class_j.empty = new Class_j(Class_W.none, [], [], 0);

class Class_we {
  constructor(buffer, index) {
    this.buffer = buffer, this.index = index;
  }
  get id() {
    return this.buffer[this.index - 4];
  }
  get start() {
    return this.buffer[this.index - 3];
  }
  get end() {
    return this.buffer[this.index - 2];
  }
  get size() {
    return this.buffer[this.index - 1];
  }
  get pos() {
    return this.index;
  }
  next() {
    this.index -= 4;
  }
  fork() {
    return new Class_we(this.buffer, this.index);
  }
}

class Class_Z {
  constructor(buffer, length, set) {
    this.buffer = buffer, this.length = length, this.set = set;
  }
  get type() {
    return Class_W.none;
  }
  toString() {
    let list = [];
    for (let count = 0; count < this.buffer.length;) list.push(this.childString(count)), count = this.buffer[count + 3];
    return list.join(",");
  }
  childString(arg) {
    let value = this.buffer[arg],
      value2 = this.buffer[arg + 3],
      value3 = this.set.types[value],
      name = value3.name;
    if (/\W/.test(name) && !value3.isError && (name = JSON.stringify(name)), arg += 4, value2 == arg) return name;
    let list = [];
    for (; arg < value2;) list.push(this.childString(arg)), arg = this.buffer[arg + 3];
    return name + "(" + list.join(",") + ")";
  }
  findChild(arg, arg2, arg3, arg4, arg5) {
    let {
        buffer
      } = this,
      value = -1;
    for (let value2 = arg; value2 != arg2 && !(fn_De(arg5, arg4, buffer[value2 + 1], buffer[value2 + 2]) && (value = value2, arg3 > 0)); value2 = buffer[value2 + 3]);
    return value;
  }
  slice(arg, arg2, arg3) {
    let buffer = this.buffer,
      uint16Array = new Uint16Array(arg2 - arg),
      count = 0;
    for (let value = arg, count2 = 0; value < arg2;) {
      uint16Array[count2++] = buffer[value++], uint16Array[count2++] = buffer[value++] - arg3;
      let value2 = uint16Array[count2++] = buffer[value++] - arg3;
      uint16Array[count2++] = buffer[value++] - arg, count = Math.max(count, value2);
    }
    return new Class_Z(uint16Array, count, this.set);
  }
}

function fn_De(arg, arg2, arg3, arg4) {
  switch (arg) {
    case -2:
      return arg3 < arg2;
    case -1:
      return arg4 >= arg2 && arg3 < arg2;
    case 0:
      return arg3 < arg2 && arg4 > arg2;
    case 1:
      return arg3 <= arg2 && arg4 > arg2;
    case 2:
      return arg4 > arg2;
    case 4:
      return !0;
  }
}

function fn_oe(arg, arg2, arg3, arg4) {
  for (var value; arg.from == arg.to || (arg3 < 1 ? arg.from >= arg2 : arg.from > arg2) || (arg3 > -1 ? arg.to <= arg2 : arg.to < arg2);) {
    let value3 = !arg4 && arg instanceof Class_T && arg.index < 0 ? null : arg.parent;
    if (!value3) return arg;
    arg = value3;
  }
  let value2 = arg4 ? 0 : const_w.IgnoreOverlays;
  if (arg4) for (let value3 = arg, parent = value3.parent; parent; value3 = parent, parent = value3.parent) value3 instanceof Class_T && value3.index < 0 && ((value = parent.enter(arg2, arg3, value2)) === null || value === void 0 ? void 0 : value.from) != value3.from && (arg = parent);
  for (;;) {
    let value3 = arg.enter(arg2, arg3, value2);
    if (!value3) return arg;
    arg = value3;
  }
}

class Class_Le {
  cursor(arg = 0) {
    return new Class_me(this, arg);
  }
  getChild(arg, arg2 = null, arg3 = null) {
    let value = fn__e(this, arg, arg2, arg3);
    return value.length ? value[0] : null;
  }
  getChildren(arg, arg2 = null, arg3 = null) {
    return fn__e(this, arg, arg2, arg3);
  }
  resolve(arg, arg2 = 0) {
    return fn_oe(this, arg, arg2, !1);
  }
  resolveInner(arg, arg2 = 0) {
    return fn_oe(this, arg, arg2, !0);
  }
  matchContext(arg) {
    return fn_xe(this.parent, arg);
  }
  enterUnfinishedNodesBefore(arg) {
    let prevSibling = this.childBefore(arg),
      value = this;
    for (; prevSibling;) {
      let lastChild = prevSibling.lastChild;
      if (!lastChild || lastChild.to != prevSibling.to) break;
      lastChild.type.isError && lastChild.from == lastChild.to ? (value = prevSibling, prevSibling = lastChild.prevSibling) : prevSibling = lastChild;
    }
    return value;
  }
  get node() {
    return this;
  }
  get next() {
    return this.parent;
  }
}

class Class_T extends Class_Le {
  constructor(_tree, from, index, _parent) {
    super(), this._tree = _tree, this.from = from, this.index = index, this._parent = _parent;
  }
  get type() {
    return this._tree.type;
  }
  get name() {
    return this._tree.type.name;
  }
  get to() {
    return this.from + this._tree.length;
  }
  nextChild(arg, arg2, arg3, arg4, arg5 = 0) {
    for (let _parent = this;;) {
      for (let {
          children,
          positions
        } = _parent._tree, value = arg2 > 0 ? children.length : -1; arg != value; arg += arg2) {
        let value2 = children[arg],
          value3 = positions[arg] + _parent.from,
          value4;
        if (!(!(arg5 & const_w.EnterBracketed && value2 instanceof Class_j && (value4 = Class_ie.get(value2)) && !value4.overlay && value4.bracketed && arg3 >= value3 && arg3 <= value3 + value2.length) && !fn_De(arg4, arg3, value3, value3 + value2.length))) {
          if (value2 instanceof Class_Z) {
            if (arg5 & const_w.ExcludeBuffers) continue;
            let child = value2.findChild(0, value2.buffer.length, arg2, arg3 - value3, arg4);
            if (child > -1) return new Class_V(new Class_Ge(_parent, value2, arg, value3), null, child);
          } else if (arg5 & const_w.IncludeAnonymous || !value2.type.isAnonymous || fn_ve(value2)) {
            let value5;
            if (!(arg5 & const_w.IgnoreMounts) && (value5 = Class_ie.get(value2)) && !value5.overlay) return new Class_T(value5.tree, value3, arg, _parent);
            let value6 = new Class_T(value2, value3, arg, _parent);
            return arg5 & const_w.IncludeAnonymous || !value6.type.isAnonymous ? value6 : value6.nextChild(arg2 < 0 ? value2.children.length - 1 : 0, arg2, arg3, arg4, arg5);
          }
        }
      }
      if (arg5 & const_w.IncludeAnonymous || !_parent.type.isAnonymous || (_parent.index >= 0 ? arg = _parent.index + arg2 : arg = arg2 < 0 ? -1 : _parent._parent._tree.children.length, _parent = _parent._parent, !_parent)) return null;
    }
  }
  get firstChild() {
    return this.nextChild(0, 1, 0, 4);
  }
  get lastChild() {
    return this.nextChild(this._tree.children.length - 1, -1, 0, 4);
  }
  childAfter(arg) {
    return this.nextChild(0, 1, arg, 2);
  }
  childBefore(arg) {
    return this.nextChild(this._tree.children.length - 1, -1, arg, -2);
  }
  prop(arg) {
    return this._tree.prop(arg);
  }
  enter(arg, arg2, arg3 = 0) {
    let value;
    if (!(arg3 & const_w.IgnoreOverlays) && (value = Class_ie.get(this._tree)) && value.overlay) {
      let value2 = arg - this.from,
        value3 = arg3 & const_w.EnterBracketed && value.bracketed;
      for (let {
        from,
        to
      } of value.overlay) if ((arg2 > 0 || value3 ? from <= value2 : from < value2) && (arg2 < 0 || value3 ? to >= value2 : to > value2)) return new Class_T(value.tree, value.overlay[0].from + this.from, -1, this);
    }
    return this.nextChild(0, 1, arg, arg2, arg3);
  }
  nextSignificantParent() {
    let _parent = this;
    for (; _parent.type.isAnonymous && _parent._parent;) _parent = _parent._parent;
    return _parent;
  }
  get parent() {
    return this._parent ? this._parent.nextSignificantParent() : null;
  }
  get nextSibling() {
    return this._parent && this.index >= 0 ? this._parent.nextChild(this.index + 1, 1, 0, 4) : null;
  }
  get prevSibling() {
    return this._parent && this.index >= 0 ? this._parent.nextChild(this.index - 1, -1, 0, 4) : null;
  }
  get tree() {
    return this._tree;
  }
  toTree() {
    return this._tree;
  }
  toString() {
    return this._tree.toString();
  }
}

function fn__e(arg, arg2, arg3, arg4) {
  let value = arg.cursor(),
    list = [];
  if (!value.firstChild()) return list;
  if (arg3 != null) {
    for (let value2 = !1; !value2;) if (value2 = value.type.is(arg3), !value.nextSibling()) return list;
  }
  for (;;) {
    if (arg4 != null && value.type.is(arg4)) return list;
    if (value.type.is(arg2) && list.push(value.node), !value.nextSibling()) return arg4 == null ? list : [];
  }
}

function fn_xe(arg, arg2, arg3 = arg2.length - 1) {
  for (let parent = arg; arg3 >= 0; parent = parent.parent) {
    if (!parent) return !1;
    if (!parent.type.isAnonymous) {
      if (arg2[arg3] && arg2[arg3] != parent.name) return !1;
      arg3--;
    }
  }
  return !0;
}

class Class_Ge {
  constructor(parent, buffer, index, start) {
    this.parent = parent, this.buffer = buffer, this.index = index, this.start = start;
  }
}

class Class_V extends Class_Le {
  get name() {
    return this.type.name;
  }
  get from() {
    return this.context.start + this.context.buffer.buffer[this.index + 1];
  }
  get to() {
    return this.context.start + this.context.buffer.buffer[this.index + 2];
  }
  constructor(context, _parent, index) {
    super(), this.context = context, this._parent = _parent, this.index = index, this.type = context.buffer.set.types[context.buffer.buffer[index]];
  }
  child(arg, arg2, arg3) {
    let {
        buffer
      } = this.context,
      child = buffer.findChild(this.index + 4, buffer.buffer[this.index + 3], arg, arg2 - this.context.start, arg3);
    return child < 0 ? null : new Class_V(this.context, this, child);
  }
  get firstChild() {
    return this.child(1, 0, 4);
  }
  get lastChild() {
    return this.child(-1, 0, 4);
  }
  childAfter(arg) {
    return this.child(1, arg, 2);
  }
  childBefore(arg) {
    return this.child(-1, arg, -2);
  }
  prop(arg) {
    return this.type.prop(arg);
  }
  enter(arg, arg2, arg3 = 0) {
    if (arg3 & const_w.ExcludeBuffers) return null;
    let {
        buffer
      } = this.context,
      child = buffer.findChild(this.index + 4, buffer.buffer[this.index + 3], arg2 > 0 ? 1 : -1, arg - this.context.start, arg2);
    return child < 0 ? null : new Class_V(this.context, this, child);
  }
  get parent() {
    return this._parent || this.context.parent.nextSignificantParent();
  }
  externalSibling(arg) {
    return this._parent ? null : this.context.parent.nextChild(this.context.index + arg, arg, 0, 4);
  }
  get nextSibling() {
    let {
        buffer
      } = this.context,
      value = buffer.buffer[this.index + 3];
    return value < (this._parent ? buffer.buffer[this._parent.index + 3] : buffer.buffer.length) ? new Class_V(this.context, this._parent, value) : this.externalSibling(1);
  }
  get prevSibling() {
    let {
        buffer
      } = this.context,
      value = this._parent ? this._parent.index + 4 : 0;
    return this.index == value ? this.externalSibling(-1) : new Class_V(this.context, this._parent, buffer.findChild(value, this.index, -1, 0, 4));
  }
  get tree() {
    return null;
  }
  toTree() {
    let list = [],
      list2 = [],
      {
        buffer
      } = this.context,
      value = this.index + 4,
      value2 = buffer.buffer[this.index + 3];
    if (value2 > value) {
      let value3 = buffer.buffer[this.index + 1];
      list.push(buffer.slice(value, value2, value3)), list2.push(0);
    }
    return new Class_j(this.type, list, list2, this.to - this.from);
  }
  toString() {
    return this.context.buffer.childString(this.index);
  }
}

function fn_He(arg) {
  if (!arg.length) return null;
  let count = 0,
    value = arg[0];
  for (let count2 = 1; count2 < arg.length; count2++) {
    let value4 = arg[count2];
    (value4.from > value.from || value4.to < value.to) && (value = value4, count = count2);
  }
  let value2 = value instanceof Class_T && value.index < 0 ? null : value.parent,
    value3 = arg.slice();
  return value2 ? value3[count] = value2 : value3.splice(count, 1), new Class_Qe(value3, value);
}

class Class_Qe {
  constructor(heads, node) {
    this.heads = heads, this.node = node;
  }
  get next() {
    return fn_He(this.heads);
  }
}

function fn_Xe2(arg, arg2, arg3) {
  let value = arg.resolveInner(arg2, arg3),
    value2 = null;
  for (let parent = value instanceof Class_T ? value : value.context.parent; parent; parent = parent.parent) if (parent.index < 0) {
    let parent2 = parent.parent;
    (value2 || (value2 = [value])).push(parent2.resolve(arg2, arg3)), parent = parent2;
  } else {
    let value3 = Class_ie.get(parent.tree);
    if (value3 && value3.overlay && value3.overlay[0].from <= arg2 && value3.overlay[value3.overlay.length - 1].to >= arg2) {
      let value4 = new Class_T(value3.tree, value3.overlay[0].from + parent.from, -1, parent);
      (value2 || (value2 = [value])).push(fn_oe(value4, arg2, arg3, !1));
    }
  }
  return value2 ? fn_He(value2) : value;
}

class Class_me {
  get name() {
    return this.type.name;
  }
  constructor(bufferNode, arg = 0) {
    if (this.buffer = null, this.stack = [], this.index = 0, this.bufferNode = null, this.mode = arg & ~const_w.EnterBracketed, bufferNode instanceof Class_T) this.yieldNode(bufferNode);else {
      this._tree = bufferNode.context.parent, this.buffer = bufferNode.context;
      for (let _parent = bufferNode._parent; _parent; _parent = _parent._parent) this.stack.unshift(_parent.index);
      this.bufferNode = bufferNode, this.yieldBuf(bufferNode.index);
    }
  }
  yieldNode(_tree) {
    return _tree ? (this._tree = _tree, this.type = _tree.type, this.from = _tree.from, this.to = _tree.to, !0) : !1;
  }
  yieldBuf(index, arg) {
    this.index = index;
    let {
      start,
      buffer
    } = this.buffer;
    return this.type = arg || buffer.set.types[buffer.buffer[index]], this.from = start + buffer.buffer[index + 1], this.to = start + buffer.buffer[index + 2], !0;
  }
  yield(arg) {
    return arg ? arg instanceof Class_T ? (this.buffer = null, this.yieldNode(arg)) : (this.buffer = arg.context, this.yieldBuf(arg.index, arg.type)) : !1;
  }
  toString() {
    return this.buffer ? this.buffer.buffer.childString(this.index) : this._tree.toString();
  }
  enterChild(arg, arg2, arg3) {
    if (!this.buffer) return this.yield(this._tree.nextChild(arg < 0 ? this._tree._tree.children.length - 1 : 0, arg, arg2, arg3, this.mode));
    let {
        buffer
      } = this.buffer,
      child = buffer.findChild(this.index + 4, buffer.buffer[this.index + 3], arg, arg2 - this.buffer.start, arg3);
    return child < 0 ? !1 : (this.stack.push(this.index), this.yieldBuf(child));
  }
  firstChild() {
    return this.enterChild(1, 0, 4);
  }
  lastChild() {
    return this.enterChild(-1, 0, 4);
  }
  childAfter(arg) {
    return this.enterChild(1, arg, 2);
  }
  childBefore(arg) {
    return this.enterChild(-1, arg, -2);
  }
  enter(arg, arg2, arg3 = this.mode) {
    return this.buffer ? arg3 & const_w.ExcludeBuffers ? !1 : this.enterChild(1, arg, arg2) : this.yield(this._tree.enter(arg, arg2, arg3));
  }
  parent() {
    if (!this.buffer) return this.yieldNode(this.mode & const_w.IncludeAnonymous ? this._tree._parent : this._tree.parent);
    if (this.stack.length) return this.yieldBuf(this.stack.pop());
    let value = this.mode & const_w.IncludeAnonymous ? this.buffer.parent : this.buffer.parent.nextSignificantParent();
    return this.buffer = null, this.yieldNode(value);
  }
  sibling(arg) {
    if (!this.buffer) return this._tree._parent ? this.yield(this._tree.index < 0 ? null : this._tree._parent.nextChild(this._tree.index + arg, arg, 0, 4, this.mode)) : !1;
    let {
        buffer
      } = this.buffer,
      value = this.stack.length - 1;
    if (arg < 0) {
      let value2 = value < 0 ? 0 : this.stack[value] + 4;
      if (this.index != value2) return this.yieldBuf(buffer.findChild(value2, this.index, -1, 0, 4));
    } else {
      let value2 = buffer.buffer[this.index + 3];
      if (value2 < (value < 0 ? buffer.buffer.length : buffer.buffer[this.stack[value] + 3])) return this.yieldBuf(value2);
    }
    return value < 0 ? this.yield(this.buffer.parent.nextChild(this.buffer.index + arg, arg, 0, 4, this.mode)) : !1;
  }
  nextSibling() {
    return this.sibling(1);
  }
  prevSibling() {
    return this.sibling(-1);
  }
  atLastNode(arg) {
    let index,
      _parent,
      {
        buffer
      } = this;
    if (buffer) {
      if (arg > 0) {
        if (this.index < buffer.buffer.buffer.length) return !1;
      } else for (let count = 0; count < this.index; count++) if (buffer.buffer.buffer[count + 3] < this.index) return !1;
      ({
        index,
        parent: _parent
      } = buffer);
    } else ({
      index,
      _parent
    } = this._tree);
    for (; _parent; {
      index,
      _parent
    } = _parent) if (index > -1) for (let value = index + arg, value2 = arg < 0 ? -1 : _parent._tree.children.length; value != value2; value += arg) {
      let value3 = _parent._tree.children[value];
      if (this.mode & const_w.IncludeAnonymous || value3 instanceof Class_Z || !value3.type.isAnonymous || fn_ve(value3)) return !1;
    }
    return !0;
  }
  move(arg, arg2) {
    if (arg2 && this.enterChild(arg, 0, 4)) return !0;
    for (;;) {
      if (this.sibling(arg)) return !0;
      if (this.atLastNode(arg) || !this.parent()) return !1;
    }
  }
  next(arg = !0) {
    return this.move(1, arg);
  }
  prev(arg = !0) {
    return this.move(-1, arg);
  }
  moveTo(arg, arg2 = 0) {
    for (; (this.from == this.to || (arg2 < 1 ? this.from >= arg : this.from > arg) || (arg2 > -1 ? this.to <= arg : this.to < arg)) && this.parent(););
    for (; this.enterChild(1, arg, arg2););
    return this;
  }
  get node() {
    if (!this.buffer) return this._tree;
    let bufferNode = this.bufferNode,
      value = null,
      count = 0;
    if (bufferNode && bufferNode.context == this.buffer) e: for (let index = this.index, length = this.stack.length; length >= 0;) {
      for (let _parent = bufferNode; _parent; _parent = _parent._parent) if (_parent.index == index) {
        if (index == this.index) return _parent;
        value = _parent, count = length + 1;
        break e;
      }
      index = this.stack[--length];
    }
    for (let value2 = count; value2 < this.stack.length; value2++) value = new Class_V(this.buffer, value, this.stack[value2]);
    return this.bufferNode = new Class_V(this.buffer, value, this.index);
  }
  get tree() {
    return this.buffer ? null : this._tree._tree;
  }
  iterate(arg, arg2) {
    for (let count = 0;;) {
      let isAnonymous = !1;
      if (this.type.isAnonymous || arg(this) !== !1) {
        if (this.firstChild()) {
          count++;
          continue;
        }
        this.type.isAnonymous || (isAnonymous = !0);
      }
      for (;;) {
        if (isAnonymous && arg2 && arg2(this), isAnonymous = this.type.isAnonymous, !count) return;
        if (this.nextSibling()) break;
        this.parent(), count--, isAnonymous = !0;
      }
    }
  }
  matchContext(arg) {
    if (!this.buffer) return fn_xe(this.node.parent, arg);
    let {
        buffer
      } = this.buffer,
      {
        types
      } = buffer.set;
    for (let value = arg.length - 1, value2 = this.stack.length - 1; value >= 0; value2--) {
      if (value2 < 0) return fn_xe(this._tree, arg, value);
      let value3 = types[buffer.buffer[this.stack[value2]]];
      if (!value3.isAnonymous) {
        if (arg[value] && arg[value] != value3.name) return !1;
        value--;
      }
    }
    return !0;
  }
}

function fn_ve(arg) {
  return arg.children.some(item => item instanceof Class_Z || !item.type.isAnonymous || fn_ve(item));
}

function fn_Ye(arg) {
  var length;
  let {
      buffer,
      nodeSet,
      maxBufferLength = 1024,
      reused = [],
      minRepeatType = nodeSet.types.length
    } = arg,
    value = Array.isArray(buffer) ? new Class_we(buffer, buffer.length) : buffer,
    types = nodeSet.types,
    count = 0,
    count2 = 0;
  function fn(arg2, arg3, arg4, arg5, arg6, arg7) {
    let {
        id,
        start,
        end,
        size
      } = value,
      value3 = count2,
      value4 = count;
    if (size < 0) if (value.next(), size == -1) {
      let value9 = reused[id];
      arg4.push(value9), arg5.push(start - arg2);
      return;
    } else if (size == -3) {
      count = id;
      return;
    } else if (size == -4) {
      count2 = id;
      return;
    } else throw new RangeError(`Unrecognized record size: ${size}`);
    let value5 = types[id],
      value6,
      value7,
      value8 = start - arg2;
    if (end - start <= maxBufferLength && (value7 = fn6(value.pos - arg3, arg6))) {
      let uint16Array = new Uint16Array(value7.size - value7.skip),
        value9 = value.pos - value7.size,
        length2 = uint16Array.length;
      for (; value.pos > value9;) length2 = fn7(value7.start, uint16Array, length2);
      value6 = new Class_Z(uint16Array, end - value7.start, nodeSet), value8 = value7.start - arg2;
    } else {
      let value9 = value.pos - size;
      value.next();
      let list3 = [],
        list4 = [],
        value10 = id >= minRepeatType ? id : -1,
        length2 = 0,
        start2 = end,
        value11 = value3;
      for (; value.pos > value9;) value10 >= 0 && value.id == value10 && value.size >= 0 ? (value.end <= start2 - maxBufferLength && (fn4(list3, list4, start, length2, value.end, start2, value10, value11, value4), length2 = list3.length, start2 = value.end, value11 = count2), value.next()) : arg7 > 2500 ? fn2(start, value9, list3, list4) : (value10 >= 0 && value.size == -1 && reused[value.id].type == nodeSet.types[value10] && (length2 < list3.length && fn4(list3, list4, start, length2, value.end, start2, value10, value11, value4), length2 = list3.length + 1, start2 = value.start, value11 = count2), fn(start, value9, list3, list4, value10, arg7 + 1));
      if (value10 >= 0 && length2 > 0 && length2 < list3.length && fn4(list3, list4, start, length2, start, start2, value10, value11, value4), list3.reverse(), list4.reverse(), value10 > -1 && length2 > 0) {
        let value12 = fn3(value5, value4);
        value6 = fn_Ae(value5, list3, list4, 0, list3.length, 0, end - start, value12, value12);
      } else value6 = fn5(value5, list3, list4, end - start, value3 - end, value4);
    }
    arg4.push(value6), arg5.push(value8);
  }
  function fn2(arg2, arg3, arg4, arg5) {
    let list3 = [],
      count3 = 0,
      value3 = -1;
    for (; value.pos > arg3;) {
      let {
        id,
        start,
        end,
        size
      } = value;
      if (size > 4) value.next();else {
        if (value3 > -1 && start < value3) break;
        value3 < 0 && (value3 = end - maxBufferLength), list3.push(id, start, end), count3++, value.next();
      }
    }
    if (count3) {
      let uint16Array = new Uint16Array(count3 * 4),
        value4 = list3[list3.length - 2];
      for (let value5 = list3.length - 3, count4 = 0; value5 >= 0; value5 -= 3) uint16Array[count4++] = list3[value5], uint16Array[count4++] = list3[value5 + 1] - value4, uint16Array[count4++] = list3[value5 + 2] - value4, uint16Array[count4++] = count4;
      arg4.push(new Class_Z(uint16Array, list3[2] - value4, nodeSet)), arg5.push(value4 - arg2);
    }
  }
  function fn3(arg2, arg3) {
    return (arg4, arg5, arg6) => {
      let count3 = 0,
        value3 = arg4.length - 1,
        value4,
        value5;
      if (value3 >= 0 && (value4 = arg4[value3]) instanceof Class_j) {
        if (!value3 && value4.type == arg2 && value4.length == arg6) return value4;
        (value5 = value4.prop(Class_A.lookAhead)) && (count3 = arg5[value3] + value4.length + value5 - arg6);
      }
      return fn5(arg2, arg4, arg5, arg6, count3, arg3);
    };
  }
  function fn4(arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10) {
    let list3 = [],
      list4 = [];
    for (; arg2.length > arg5;) list3.push(arg2.pop()), list4.push(arg3.pop() + arg4 - arg6);
    arg2.push(fn5(nodeSet.types[arg8], list3, list4, arg7 - arg6, arg9 - arg7, arg10)), arg3.push(arg6 - arg4);
  }
  function fn5(arg2, arg3, arg4, arg5, arg6, arg7, arg8) {
    if (arg7) {
      let list3 = [Class_A.contextHash, arg7];
      arg8 = arg8 ? [list3].concat(arg8) : [list3];
    }
    if (arg6 > 25) {
      let list3 = [Class_A.lookAhead, arg6];
      arg8 = arg8 ? [list3].concat(arg8) : [list3];
    }
    return new Class_j(arg2, arg3, arg4, arg5, arg8);
  }
  function fn6(arg2, arg3) {
    let value3 = value.fork(),
      size = 0,
      start = 0,
      skip = 0,
      value4 = value3.end - maxBufferLength,
      value5 = {
        size: 0,
        start: 0,
        skip: 0
      };
    e: for (let value6 = value3.pos - arg2; value3.pos > value6;) {
      let size2 = value3.size;
      if (value3.id == arg3 && size2 >= 0) {
        value5.size = size, value5.start = start, value5.skip = skip, skip += 4, size += 4, value3.next();
        continue;
      }
      let value7 = value3.pos - size2;
      if (size2 < 0 || value7 < value6 || value3.start < value4) break;
      let value8 = value3.id >= minRepeatType ? 4 : 0,
        start2 = value3.start;
      for (value3.next(); value3.pos > value7;) {
        if (value3.size < 0) {
          if (value3.size == -3 || value3.size == -4) value8 += 4;else break e;
        } else value3.id >= minRepeatType && (value8 += 4);
        value3.next();
      }
      start = start2, size += size2, skip += value8;
    }
    return (arg3 < 0 || size == arg2) && (value5.size = size, value5.start = start, value5.skip = skip), value5.size > 4 ? value5 : void 0;
  }
  function fn7(arg2, arg3, arg4) {
    let {
      id,
      start,
      end,
      size
    } = value;
    if (value.next(), size >= 0 && id < minRepeatType) {
      let value3 = arg4;
      if (size > 4) {
        let value4 = value.pos - (size - 4);
        for (; value.pos > value4;) arg4 = fn7(arg2, arg3, arg4);
      }
      arg3[--arg4] = value3, arg3[--arg4] = end - arg2, arg3[--arg4] = start - arg2, arg3[--arg4] = id;
    } else size == -3 ? count = id : size == -4 && (count2 = id);
    return arg4;
  }
  let list = [],
    list2 = [];
  for (; value.pos > 0;) fn(arg.start || 0, arg.bufferStart || 0, list, list2, -1, 0);
  let value2 = (length = arg.length) !== null && length !== void 0 ? length : list.length ? list2[0] + list[0].length : 0;
  return new Class_j(types[arg.topID], list.reverse(), list2.reverse(), value2);
}

const weakMap3 = new WeakMap();

function fn_ge(arg, arg2) {
  if (!arg.isAnonymous || arg2 instanceof Class_Z || arg2.type != arg) return 1;
  let value = weakMap3.get(arg2);
  if (value == null) {
    value = 1;
    for (let item of arg2.children) {
      if (item.type != arg || !(item instanceof Class_j)) {
        value = 1;
        break;
      }
      value += fn_ge(arg, item);
    }
    weakMap3.set(arg2, value);
  }
  return value;
}

function fn_Ae(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
  let count = 0;
  for (let value2 = arg4; value2 < arg5; value2++) count += fn_ge(arg, arg2[value2]);
  let value = Math.ceil(count * 1.5 / 8),
    list = [],
    list2 = [];
  function fn(arg10, arg11, arg12, arg13, arg14) {
    for (let value2 = arg12; value2 < arg13;) {
      let value3 = value2,
        value4 = arg11[value2],
        value5 = fn_ge(arg, arg10[value2]);
      for (value2++; value2 < arg13; value2++) {
        let value6 = fn_ge(arg, arg10[value2]);
        if (value5 + value6 >= value) break;
        value5 += value6;
      }
      if (value2 == value3 + 1) {
        if (value5 > value) {
          let value6 = arg10[value3];
          fn(value6.children, value6.positions, 0, value6.children.length, arg11[value3] + arg14);
          continue;
        }
        list.push(arg10[value3]);
      } else {
        let value6 = arg11[value2 - 1] + arg10[value2 - 1].length - value4;
        list.push(fn_Ae(arg, arg10, arg11, value3, value2, value4, value6, null, arg9));
      }
      list2.push(value4 + arg14 - arg6);
    }
  }
  return fn(arg2, arg3, arg4, arg5, 0), (arg8 || arg9)(list, list2, arg7);
}

export class Class_yt {
  constructor() {
    this.map = new WeakMap();
  }
  setBuffer(arg, arg2, arg3) {
    let map = this.map.get(arg);
    map || this.map.set(arg, map = new Map()), map.set(arg2, arg3);
  }
  getBuffer(arg, arg2) {
    let value = this.map.get(arg);
    return value && value.get(arg2);
  }
  set(arg, arg2) {
    arg instanceof Class_V ? this.setBuffer(arg.context.buffer, arg.index, arg2) : arg instanceof Class_T && this.map.set(arg.tree, arg2);
  }
  get(arg) {
    return arg instanceof Class_V ? this.getBuffer(arg.context.buffer, arg.index) : arg instanceof Class_T ? this.map.get(arg.tree) : void 0;
  }
  cursorSet(arg, arg2) {
    arg.buffer ? this.setBuffer(arg.buffer.buffer, arg.index, arg2) : this.map.set(arg.tree, arg2);
  }
  cursorGet(arg) {
    return arg.buffer ? this.getBuffer(arg.buffer.buffer, arg.index) : this.map.get(arg.tree);
  }
}

export class Class_ae {
  constructor(from, to, tree, offset, arg = !1, arg2 = !1) {
    this.from = from, this.to = to, this.tree = tree, this.offset = offset, this.open = (arg ? 1 : 0) | (arg2 ? 2 : 0);
  }
  get openStart() {
    return (this.open & 1) > 0;
  }
  get openEnd() {
    return (this.open & 2) > 0;
  }
  static addTree(arg, arg2 = [], arg3 = !1) {
    let list = [new Class_ae(0, arg.length, arg, 0, !1, arg3)];
    for (let item of arg2) item.to > arg.length && list.push(item);
    return list;
  }
  static applyChanges(arg, arg2, arg3 = 128) {
    if (!arg2.length) return arg;
    let list = [],
      count = 1,
      value = arg.length ? arg[0] : null;
    for (let count2 = 0, toA = 0, count3 = 0;; count2++) {
      let value2 = count2 < arg2.length ? arg2[count2] : null,
        value3 = value2 ? value2.fromA : 1e9;
      if (value3 - toA >= arg3) for (; value && value.from < value3;) {
        let value4 = value;
        if (toA >= value4.from || value3 <= value4.to || count3) {
          let value5 = Math.max(value4.from, toA) - count3,
            value6 = Math.min(value4.to, value3) - count3;
          value4 = value5 >= value6 ? null : new Class_ae(value5, value6, value4.tree, value4.offset + count3, value4.openStart || count2 > 0, value4.openEnd || !!value2);
        }
        if (value4 && list.push(value4), value.to > value3) break;
        value = count < arg.length ? arg[count++] : null;
      }
      if (!value2) break;
      toA = value2.toA, count3 = value2.toA - value2.toB;
    }
    return list;
  }
}

export class Class_bt {
  startParse(arg, arg2, arg3) {
    return typeof arg == "string" && (arg = new Class_Ze(arg)), arg3 = arg3 ? arg3.length ? arg3.map(item => new Class_L(item.from, item.to)) : [new Class_L(0, 0)] : [new Class_L(0, arg.length)], this.createParse(arg, arg2 || [], arg3);
  }
  parse(arg, arg2, arg3) {
    let value = this.startParse(arg, arg2, arg3);
    for (;;) {
      let value2 = value.advance();
      if (value2) return value2;
    }
  }
}

class Class_Ze {
  constructor(string2) {
    this.string = string2;
  }
  get length() {
    return this.string.length;
  }
  chunk(arg) {
    return this.string.slice(arg);
  }
  get lineChunks() {
    return !1;
  }
  read(arg, arg2) {
    return this.string.slice(arg, arg2);
  }
}

export function fn_xt(arg) {
  return (arg2, arg3, arg4, arg5) => new Class_rt(arg2, arg, arg3, arg4, arg5);
}

class Class_Ie2 {
  constructor(parser, parse, overlay, bracketed, target, from) {
    this.parser = parser, this.parse = parse, this.overlay = overlay, this.bracketed = bracketed, this.target = target, this.from = from;
  }
}

function fn_Me(arg) {
  if (!arg.length || arg.some(item => item.from >= item.to)) throw new RangeError("Invalid inner parse ranges given: " + JSON.stringify(arg));
}

class Class_et {
  constructor(parser, predicate, mounts, index, start, bracketed, target, prev) {
    this.parser = parser, this.predicate = predicate, this.mounts = mounts, this.index = index, this.start = start, this.bracketed = bracketed, this.target = target, this.prev = prev, this.depth = 0, this.ranges = [];
  }
}

const const_We = new Class_A({
  perNode: !0
});

class Class_tt {
  constructor(arg, cursor) {
    this.cursor = cursor, this.overlay = null, this.covered = null, this.fragmentCursor = new Class_st(arg);
  }
}

class Class_rt {
  constructor(baseParse, nest, input, fragments, ranges) {
    this.nest = nest, this.input = input, this.fragments = fragments, this.ranges = ranges, this.inner = [], this.innerDone = 0, this.baseTree = null, this.scan = null, this.stoppedAt = null, this.baseParse = baseParse;
  }
  advance() {
    if (this.baseParse) {
      let baseTree = this.baseParse.advance();
      if (!baseTree) return null;
      this.baseParse = null, this.baseTree = baseTree, this.scan = new Class_tt(this.fragments, new Class_me(new Class_T(baseTree, this.ranges[0].from, 0, null), const_w.IncludeAnonymous | const_w.IgnoreMounts));
    }
    if (this.scan) {
      if (!this.scanInner()) return null;
      if (this.scan = null, this.stoppedAt != null) for (let item of this.inner) item.parse.stopAt(this.stoppedAt);
    }
    if (this.innerDone == this.inner.length) {
      let baseTree = this.baseTree;
      return this.stoppedAt != null && (baseTree = new Class_j(baseTree.type, baseTree.children, baseTree.positions, baseTree.length, baseTree.propValues.concat([[const_We, this.stoppedAt]]))), baseTree;
    }
    let value = this.inner[this.innerDone],
      value2 = value.parse.advance();
    if (value2) {
      this.innerDone++;
      let props = Object.assign(Object.create(null), value.target.props);
      props[Class_A.mounted.id] = new Class_ie(value2, value.overlay, value.parser, value.bracketed), value.target.props = props;
    }
    return null;
  }
  get parsedPos() {
    if (this.baseParse) return 0;
    let from = this.input.length;
    if (this.scan) {
      from = this.scan.cursor.from;
      for (let overlay = this.scan.overlay; overlay; overlay = overlay.prev) from = Math.min(from, overlay.start);
    }
    for (let innerDone = this.innerDone; innerDone < this.inner.length; innerDone++) this.inner[innerDone].from < from && (from = Math.min(from, this.inner[innerDone].parse.parsedPos));
    return from;
  }
  stopAt(stoppedAt) {
    if (this.stoppedAt = stoppedAt, this.baseParse) this.baseParse.stopAt(stoppedAt);else for (let innerDone = this.innerDone; innerDone < this.inner.length; innerDone++) this.inner[innerDone].parse.stopAt(stoppedAt);
  }
  scanInner() {
    let scan = this.scan,
      {
        fragmentCursor,
        cursor
      } = scan,
      {
        overlay,
        covered
      } = scan,
      count = 0;
    e: for (let value, value2;;) {
      if (count >= 2e3) return scan.overlay = overlay, scan.covered = covered, !1;
      count++;
      let value3 = !0,
        value4;
      if (this.stoppedAt != null && cursor.from >= this.stoppedAt) value3 = !1;else if (fragmentCursor.hasNode(cursor)) {
        if (overlay) {
          let value5 = overlay.mounts.find(mount => mount.frag.from <= cursor.from && mount.frag.to >= cursor.to && mount.mount.overlay);
          if (value5) for (let item of value5.mount.overlay) {
            let from = item.from + value5.pos,
              to = item.to + value5.pos;
            from >= cursor.from && to <= cursor.to && !overlay.ranges.some(range => range.from < to && range.to > from) && overlay.ranges.push({
              from,
              to
            });
          }
        }
        value3 = !1;
      } else if (covered && (value2 = fn_it(covered.ranges, cursor.from, cursor.to))) value3 = value2 != 2;else if (!cursor.type.isAnonymous && (value = this.nest(cursor, this.input)) && (cursor.from < cursor.to || !value.overlay)) {
        cursor.tree || (fn_nt(cursor), overlay && overlay.depth++, covered && covered.depth++);
        let mounts = fragmentCursor.findMounts(cursor.from, value.parser);
        if (typeof value.overlay == "function") overlay = new Class_et(value.parser, value.overlay, mounts, this.inner.length, cursor.from, !!value.bracketed, cursor.tree, overlay);else {
          let ranges = fn_Oe2(this.ranges, value.overlay || (cursor.from < cursor.to ? [new Class_L(cursor.from, cursor.to)] : []));
          ranges.length && (fn_Me(ranges), count += 20), (ranges.length || !value.overlay) && this.inner.push(new Class_Ie2(value.parser, ranges.length ? value.parser.startParse(this.input, fn_Te(mounts, ranges), ranges) : value.parser.startParse(""), value.overlay ? value.overlay.map(item => new Class_L(item.from - cursor.from, item.to - cursor.from)) : null, !!value.bracketed, cursor.tree, ranges.length ? ranges[0].from : cursor.from)), value.overlay ? ranges.length && (covered = {
            ranges,
            depth: 0,
            prev: covered
          }) : value3 = !1;
        }
      } else if (overlay && (value4 = overlay.predicate(cursor)) && (value4 === !0 && (value4 = new Class_L(cursor.from, cursor.to)), value4.from < value4.to)) {
        let value5 = overlay.ranges.length - 1;
        value5 >= 0 && overlay.ranges[value5].to == value4.from ? overlay.ranges[value5] = {
          from: overlay.ranges[value5].from,
          to: value4.to
        } : overlay.ranges.push(value4);
      }
      if (value3 && cursor.firstChild()) overlay && overlay.depth++, covered && covered.depth++;else for (; !cursor.nextSibling();) {
        if (!cursor.parent()) break e;
        if (overlay && ! --overlay.depth) {
          let value5 = fn_Oe2(this.ranges, overlay.ranges);
          value5.length && (fn_Me(value5), count += 20, this.inner.splice(overlay.index, 0, new Class_Ie2(overlay.parser, overlay.parser.startParse(this.input, fn_Te(overlay.mounts, value5), value5), overlay.ranges.map(range => new Class_L(range.from - overlay.start, range.to - overlay.start)), overlay.bracketed, overlay.target, value5[0].from))), overlay = overlay.prev;
        }
        covered && ! --covered.depth && (covered = covered.prev);
      }
    }
    return !0;
  }
}

function fn_it(arg, arg2, arg3) {
  for (let item of arg) {
    if (item.from >= arg3) break;
    if (item.to > arg2) return item.from <= arg2 && item.to >= arg3 ? 2 : 1;
  }
  return 0;
}

function fn_Pe(arg, arg2, arg3, arg4, arg5, arg6) {
  if (arg2 < arg3) {
    let value = arg.buffer[arg2 + 1];
    arg4.push(arg.slice(arg2, arg3, value)), arg5.push(value - arg6);
  }
}

function fn_nt(arg) {
  let {
      node
    } = arg,
    list = [],
    buffer = node.context.buffer;
  do list.push(arg.index), arg.parent(); while (!arg.tree);
  let tree = arg.tree,
    value = tree.children.indexOf(buffer),
    value2 = tree.children[value],
    buffer2 = value2.buffer,
    list2 = [value];
  function fn(arg2, arg3, arg4, arg5, arg6, arg7) {
    let value3 = list[arg7],
      list3 = [],
      list4 = [];
    fn_Pe(value2, arg2, value3, list3, list4, arg5);
    let value4 = buffer2[value3 + 1],
      value5 = buffer2[value3 + 2];
    list2.push(list3.length);
    let value6 = arg7 ? fn(value3 + 4, buffer2[value3 + 3], value2.set.types[buffer2[value3]], value4, value5 - value4, arg7 - 1) : node.toTree();
    return list3.push(value6), list4.push(value4 - arg5), fn_Pe(value2, buffer2[value3 + 3], arg3, list3, list4, arg5), new Class_j(arg4, list3, list4, arg6);
  }
  tree.children[value] = fn(0, buffer2.length, Class_W.none, 0, value2.length, list.length - 1);
  for (let item of list2) {
    let value3 = arg.tree.children[item],
      value4 = arg.tree.positions[item];
    arg.yield(new Class_T(value3, value4 + arg.from, item, arg._tree));
  }
}

class Class_ze2 {
  constructor(arg, offset) {
    this.offset = offset, this.done = !1, this.cursor = arg.cursor(const_w.IncludeAnonymous | const_w.IgnoreMounts | const_w.ExcludeBuffers);
  }
  moveTo(arg) {
    let {
        cursor
      } = this,
      value = arg - this.offset;
    for (; !this.done && cursor.from < value;) if (!(cursor.to >= value && cursor.enter(value, 1, const_w.IncludeAnonymous | const_w.IgnoreMounts | const_w.IgnoreOverlays | const_w.ExcludeBuffers))) if (cursor.to <= value) cursor.next(!1) || (this.done = !0);else break;
  }
  hasNode(arg) {
    if (this.moveTo(arg.from), !this.done && this.cursor.from + this.offset == arg.from && this.cursor.tree) for (let tree = this.cursor.tree;;) {
      if (tree == arg.tree) return !0;
      if (tree.children.length && tree.positions[0] == 0 && tree.children[0] instanceof Class_j) tree = tree.children[0];else break;
    }
    return !1;
  }
}

function fn_Ee(arg) {
  let value = arg.tree.prop(const_We);
  return value == null ? arg.to : Math.min(arg.to, value - arg.offset);
}

class Class_st {
  constructor(fragments) {
    if (this.fragments = fragments, this.curTo = 0, this.fragI = 0, fragments.length) {
      let value = this.curFrag = fragments[0];
      this.curTo = fn_Ee(value), this.inner = new Class_ze2(value.tree, -value.offset);
    } else this.curFrag = this.inner = null;
  }
  hasNode(arg) {
    for (; this.curFrag && arg.from >= this.curTo;) this.nextFrag();
    return this.curFrag && this.curFrag.from <= arg.from && this.curTo >= arg.to && this.inner.hasNode(arg);
  }
  nextFrag() {
    if (this.fragI++, this.fragI == this.fragments.length) this.curFrag = this.inner = null;else {
      let value = this.curFrag = this.fragments[this.fragI];
      this.curTo = fn_Ee(value), this.inner = new Class_ze2(value.tree, -value.offset);
    }
  }
  findMounts(arg, arg2) {
    var tree;
    let list = [];
    if (this.inner) {
      this.inner.cursor.moveTo(arg, 1);
      for (let node = this.inner.cursor.node; node; node = node.parent) {
        let mount = (tree = node.tree) === null || tree === void 0 ? void 0 : tree.prop(Class_A.mounted);
        if (mount && mount.parser == arg2) for (let fragI = this.fragI; fragI < this.fragments.length; fragI++) {
          let frag = this.fragments[fragI];
          if (frag.from >= node.to) break;
          frag.tree == this.curFrag.tree && list.push({
            frag,
            pos: node.from - frag.offset,
            mount
          });
        }
      }
    }
    return list;
  }
}

function fn_Oe2(arg, arg2) {
  let value = null,
    value2 = arg2;
  for (let count = 1, count2 = 0; count < arg.length; count++) {
    let to = arg[count - 1].to,
      from = arg[count].from;
    for (; count2 < value2.length; count2++) {
      let value3 = value2[count2];
      if (value3.from >= from) break;
      value3.to <= to || (value || (value2 = value = arg2.slice()), value3.from < to ? (value[count2] = new Class_L(value3.from, to), value3.to > from && value.splice(count2 + 1, 0, new Class_L(from, value3.to))) : value3.to > from ? value[count2--] = new Class_L(from, value3.to) : value.splice(count2--, 1));
    }
  }
  return value2;
}

function fn_lt(arg, arg2, arg3, arg4) {
  let count = 0,
    count2 = 0,
    value = !1,
    value2 = !1,
    value3 = -1e9,
    list = [];
  for (;;) {
    let value4 = count == arg.length ? 1e9 : value ? arg[count].to : arg[count].from,
      value5 = count2 == arg2.length ? 1e9 : value2 ? arg2[count2].to : arg2[count2].from;
    if (value != value2) {
      let value6 = Math.max(value3, arg3),
        value7 = Math.min(value4, value5, arg4);
      value6 < value7 && list.push(new Class_L(value6, value7));
    }
    if (value3 = Math.min(value4, value5), value3 == 1e9) break;
    value4 == value3 && (value ? (value = !1, count++) : value = !0), value5 == value3 && (value2 ? (value2 = !1, count2++) : value2 = !0);
  }
  return list;
}

function fn_Te(arg, arg2) {
  let list = [];
  for (let {
    pos,
    mount,
    frag
  } of arg) {
    let value = pos + (mount.overlay ? mount.overlay[0].from : 0),
      value2 = value + mount.tree.length,
      value3 = Math.max(frag.from, value),
      value4 = Math.min(frag.to, value2);
    if (mount.overlay) {
      let value5 = mount.overlay.map(item => new Class_L(item.from + pos, item.to + pos)),
        value6 = fn_lt(arg2, value5, value3, value4);
      for (let count = 0, to = value3;; count++) {
        let value7 = count == value6.length,
          value8 = value7 ? value4 : value6[count].from;
        if (value8 > to && list.push(new Class_ae(to, value8, mount.tree, -value, frag.from >= to || frag.openStart, frag.to <= value8 || frag.openEnd)), value7) break;
        to = value6[count].to;
      }
    } else list.push(new Class_ae(value3, value4, mount.tree, -value, frag.from >= value || frag.openStart, frag.to <= value2 || frag.openEnd));
  }
  return list;
}

let const_ot = 0;

export class Tag2 {
  constructor(name, set, base, modified) {
    this.name = name, this.set = set, this.base = base, this.modified = modified, this.id = const_ot++;
  }
  toString() {
    let {
      name
    } = this;
    for (let item of this.modified) item.name && (name = `${item.name}(${name})`);
    return name;
  }
  static define(arg, arg2) {
    let value = typeof arg == "string" ? arg : "?";
    if (arg instanceof Tag2 && (arg2 = arg), arg2?.base) throw new Error("Can not derive from a modified tag");
    let value2 = new Tag2(value, [], null, []);
    if (value2.set.push(value2), arg2) for (let item of arg2.set) value2.set.push(item);
    return value2;
  }
  static defineModifier(arg) {
    let value = new Class_ye(arg);
    return arg2 => arg2.modified.indexOf(value) > -1 ? arg2 : Class_ye.get(arg2.base || arg2, arg2.modified.concat(value).sort((value2, value3) => value2.id - value3.id));
  }
}

let const_at = 0;

class Class_ye {
  constructor(name) {
    this.name = name, this.instances = [], this.id = const_at++;
  }
  static get(arg, arg2) {
    if (!arg2.length) return arg;
    let value = arg2[0].instances.find(instance => instance.base == arg && fn_ft(arg2, instance.modified));
    if (value) return value;
    let list = [],
      value2 = new Tag2(arg.name, list, arg, arg2);
    for (let item of arg2) item.instances.push(value2);
    let value3 = fn_ht(arg2);
    for (let item of arg.set) if (!item.modified.length) for (let item2 of value3) list.push(Class_ye.get(item, item2));
    return value2;
  }
}

function fn_ft(arg, arg2) {
  return arg.length == arg2.length && arg.every((item, index) => item == arg2[index]);
}

function fn_ht(arg) {
  let list = [[]];
  for (let count = 0; count < arg.length; count++) for (let count2 = 0, length = list.length; count2 < length; count2++) list.push(list[count2].concat(arg[count]));
  return list.sort((value, value2) => value2.length - value.length);
}

export function styleTags(arg) {
  let value = Object.create(null);
  for (let value2 in arg) {
    let value3 = arg[value2];
    Array.isArray(value3) || (value3 = [value3]);
    for (let item of value2.split(" ")) if (item) {
      let list = [],
        count = 2,
        value4 = item;
      for (let length = 0;;) {
        if (value4 == "..." && length > 0 && length + 3 == item.length) {
          count = 1;
          break;
        }
        let value8 = /^"(?:[^"\\]|\\.)*?"|[^\/!]+/.exec(value4);
        if (!value8) throw new RangeError("Invalid path: " + item);
        if (list.push(value8[0] == "*" ? "" : value8[0][0] == '"' ? JSON.parse(value8[0]) : value8[0]), length += value8[0].length, length == item.length) break;
        let value9 = item[length++];
        if (length == item.length && value9 == "!") {
          count = 0;
          break;
        }
        if (value9 != "/") throw new RangeError("Invalid path: " + item);
        value4 = item.slice(length);
      }
      let value5 = list.length - 1,
        value6 = list[value5];
      if (!value6) throw new RangeError("Invalid path: " + item);
      let value7 = new Class_fe2(value3, count, value5 > 0 ? list.slice(0, value5) : null);
      value[value6] = value7.sort(value[value6]);
    }
  }
  return const_Ue.add(value);
}

const const_Ue = new Class_A({
  combine(next, next2) {
    let value, value2, value3;
    for (; next || next2;) {
      if (!next || next2 && next.depth <= next2.depth ? (value3 = next2, next2 = next2.next) : (value3 = next, next = next.next), value && value.mode == value3.mode && !value3.context && !value.context) continue;
      let next3 = new Class_fe2(value3.tags, value3.mode, value3.context);
      value ? value.next = next3 : value2 = next3, value = next3;
    }
    return value2;
  }
});

class Class_fe2 {
  constructor(tags2, mode, context, next) {
    this.tags = tags2, this.mode = mode, this.context = context, this.next = next;
  }
  get opaque() {
    return this.mode == 0;
  }
  get inherit() {
    return this.mode == 1;
  }
  sort(next) {
    return !next || next.depth < this.depth ? (this.next = next, this) : (next.next = this.sort(next.next), next);
  }
  get depth() {
    return this.context ? this.context.length : 0;
  }
}

Class_fe2.empty = new Class_fe2([], 2, null);

export function tagHighlighter(arg, arg2) {
  let value = Object.create(null);
  for (let item of arg) if (!Array.isArray(item.tag)) value[item.tag.id] = item.class;else for (let item2 of item.tag) value[item2.id] = item.class;
  let {
    scope,
    all = null
  } = arg2 || {};
  return {
    style: arg3 => {
      let value2 = all;
      for (let item of arg3) for (let item2 of item.set) {
        let value3 = value[item2.id];
        if (value3) {
          value2 = value2 ? value2 + " " + value3 : value3;
          break;
        }
      }
      return value2;
    },
    scope
  };
}

function fn_ct(arg, arg2) {
  let value = null;
  for (let item of arg) {
    let value2 = item.style(arg2);
    value2 && (value = value ? value + " " + value2 : value2);
  }
  return value;
}

export function highlightTree(arg, arg2, arg3, arg4 = 0, arg5 = arg.length) {
  let value = new Class_dt(arg4, Array.isArray(arg2) ? arg2 : [arg2], arg3);
  value.highlightRange(arg.cursor(), arg4, arg5, "", value.highlighters), value.flush(arg5);
}

function highlightCode(arg, arg2, arg3, arg4, arg5, arg6 = 0, arg7 = arg.length) {
  let value = arg6;
  function fn(arg8, arg9) {
    if (!(arg8 <= value)) {
      for (let value2 = arg.slice(value, arg8), count = 0;;) {
        let value3 = value2.indexOf(`
`, count),
          value4 = value3 < 0 ? value2.length : value3;
        if (value4 > count && arg4(value2.slice(count, value4), arg9), value3 < 0) break;
        arg5(), count = value3 + 1;
      }
      value = arg8;
    }
  }
  highlightTree(arg2, arg3, (arg8, arg9, arg10) => {
    fn(arg8, ""), fn(arg9, arg10);
  }, arg6, arg7), fn(arg7, "");
}

class Class_dt {
  constructor(at, highlighters, span) {
    this.at = at, this.highlighters = highlighters, this.span = span, this.class = "";
  }
  startSpan(at, arg) {
    arg != this.class && (this.flush(at), at > this.at && (this.at = at), this.class = arg);
  }
  flush(arg) {
    arg > this.at && this.class && this.span(this.at, arg, this.class);
  }
  highlightRange(arg, arg2, arg3, arg4, arg5) {
    let {
      type,
      from,
      to
    } = arg;
    if (from >= arg3 || to <= arg2) return;
    type.isTop && (arg5 = this.highlighters.filter(highlighter => !highlighter.scope || highlighter.scope(type)));
    let value = arg4,
      styleTags2 = getStyleTags(arg) || Class_fe2.empty,
      value2 = fn_ct(arg5, styleTags2.tags);
    if (value2 && (value && (value += " "), value += value2, styleTags2.mode == 1 && (arg4 += (arg4 ? " " : "") + value2)), this.startSpan(Math.max(arg2, from), value), styleTags2.opaque) return;
    let tree = arg.tree && arg.tree.prop(Class_A.mounted);
    if (tree && tree.overlay) {
      let value3 = arg.node.enter(tree.overlay[0].from + from, 1),
        value4 = this.highlighters.filter(highlighter => !highlighter.scope || highlighter.scope(tree.tree.type)),
        value5 = arg.firstChild();
      for (let count = 0, value6 = from;; count++) {
        let value7 = count < tree.overlay.length ? tree.overlay[count] : null,
          value8 = value7 ? value7.from + from : to,
          value9 = Math.max(arg2, value6),
          value10 = Math.min(arg3, value8);
        if (value9 < value10 && value5) for (; arg.from < value10 && (this.highlightRange(arg, value9, value10, arg4, arg5), this.startSpan(Math.min(value10, arg.to), value), !(arg.to >= value8 || !arg.nextSibling())););
        if (!value7 || value8 > arg3) break;
        value6 = value7.to + from, value6 > arg2 && (this.highlightRange(value3.cursor(), Math.max(arg2, value7.from + from), Math.min(arg3, value6), "", value4), this.startSpan(Math.min(arg3, value6), value));
      }
      value5 && arg.parent();
    } else if (arg.firstChild()) {
      tree && (arg4 = "");
      do if (!(arg.to <= arg2)) {
        if (arg.from >= arg3) break;
        this.highlightRange(arg, arg2, arg3, arg4, arg5), this.startSpan(Math.min(arg3, arg.to), value);
      } while (arg.nextSibling());
      arg.parent();
    }
  }
}

function getStyleTags(arg) {
  let next = arg.type.prop(const_Ue);
  for (; next && next.context && !arg.matchContext(next.context);) next = next.next;
  return next || null;
}

const define = Tag2.define;

const comment = define();

const const_X = define();

const typeName = define(const_X);

const propertyName = define(const_X);

const literal = define();

const string = define(literal);

const number = define(literal);

const content = define();

const heading = define(content);

const keyword = define();

const operator = define();

const punctuation = define();

const bracket = define(punctuation);

const meta = define();

export const tags = {
  comment,
  lineComment: define(comment),
  blockComment: define(comment),
  docComment: define(comment),
  name: const_X,
  variableName: define(const_X),
  typeName,
  tagName: define(typeName),
  propertyName,
  attributeName: define(propertyName),
  className: define(const_X),
  labelName: define(const_X),
  namespace: define(const_X),
  macroName: define(const_X),
  literal,
  string,
  docString: define(string),
  character: define(string),
  attributeValue: define(string),
  number,
  integer: define(number),
  float: define(number),
  bool: define(literal),
  regexp: define(literal),
  escape: define(literal),
  color: define(literal),
  url: define(literal),
  keyword,
  self: define(keyword),
  null: define(keyword),
  atom: define(keyword),
  unit: define(keyword),
  modifier: define(keyword),
  operatorKeyword: define(keyword),
  controlKeyword: define(keyword),
  definitionKeyword: define(keyword),
  moduleKeyword: define(keyword),
  operator,
  derefOperator: define(operator),
  arithmeticOperator: define(operator),
  logicOperator: define(operator),
  bitwiseOperator: define(operator),
  compareOperator: define(operator),
  updateOperator: define(operator),
  definitionOperator: define(operator),
  typeOperator: define(operator),
  controlOperator: define(operator),
  punctuation,
  separator: define(punctuation),
  bracket,
  angleBracket: define(bracket),
  squareBracket: define(bracket),
  paren: define(bracket),
  brace: define(bracket),
  content,
  heading,
  heading1: define(heading),
  heading2: define(heading),
  heading3: define(heading),
  heading4: define(heading),
  heading5: define(heading),
  heading6: define(heading),
  contentSeparator: define(content),
  list: define(content),
  quote: define(content),
  emphasis: define(content),
  strong: define(content),
  link: define(content),
  monospace: define(content),
  strikethrough: define(content),
  inserted: define(),
  deleted: define(),
  changed: define(),
  invalid: define(),
  meta,
  documentMeta: define(meta),
  annotation: define(meta),
  processingInstruction: define(meta),
  definition: Tag2.defineModifier("definition"),
  constant: Tag2.defineModifier("constant"),
  function: Tag2.defineModifier("function"),
  standard: Tag2.defineModifier("standard"),
  local: Tag2.defineModifier("local"),
  special: Tag2.defineModifier("special")
};

for (let name in tags) {
  let value = tags[name];
  value instanceof Tag2 && (value.name = name);
}

export const classHighlighter = tagHighlighter([{
  tag: tags.link,
  class: "tok-link"
}, {
  tag: tags.heading,
  class: "tok-heading"
}, {
  tag: tags.emphasis,
  class: "tok-emphasis"
}, {
  tag: tags.strong,
  class: "tok-strong"
}, {
  tag: tags.keyword,
  class: "tok-keyword"
}, {
  tag: tags.atom,
  class: "tok-atom"
}, {
  tag: tags.bool,
  class: "tok-bool"
}, {
  tag: tags.url,
  class: "tok-url"
}, {
  tag: tags.labelName,
  class: "tok-labelName"
}, {
  tag: tags.inserted,
  class: "tok-inserted"
}, {
  tag: tags.deleted,
  class: "tok-deleted"
}, {
  tag: tags.literal,
  class: "tok-literal"
}, {
  tag: tags.string,
  class: "tok-string"
}, {
  tag: tags.number,
  class: "tok-number"
}, {
  tag: [tags.regexp, tags.escape, tags.special(tags.string)],
  class: "tok-string2"
}, {
  tag: tags.variableName,
  class: "tok-variableName"
}, {
  tag: tags.local(tags.variableName),
  class: "tok-variableName tok-local"
}, {
  tag: tags.definition(tags.variableName),
  class: "tok-variableName tok-definition"
}, {
  tag: tags.special(tags.variableName),
  class: "tok-variableName2"
}, {
  tag: tags.definition(tags.propertyName),
  class: "tok-propertyName tok-definition"
}, {
  tag: tags.typeName,
  class: "tok-typeName"
}, {
  tag: tags.namespace,
  class: "tok-namespace"
}, {
  tag: tags.className,
  class: "tok-className"
}, {
  tag: tags.macroName,
  class: "tok-macroName"
}, {
  tag: tags.propertyName,
  class: "tok-propertyName"
}, {
  tag: tags.operator,
  class: "tok-operator"
}, {
  tag: tags.comment,
  class: "tok-comment"
}, {
  tag: tags.meta,
  class: "tok-meta"
}, {
  tag: tags.invalid,
  class: "tok-invalid"
}, {
  tag: tags.punctuation,
  class: "tok-punctuation"
}]);

export const const_kt = Object.freeze(Object.defineProperty({
  __proto__: null,
  Tag: Tag2,
  classHighlighter,
  getStyleTags,
  highlightCode,
  highlightTree,
  styleTags,
  tagHighlighter,
  tags
}, Symbol.toStringTag, {
  value: "Module"
}));
