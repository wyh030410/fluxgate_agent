import { Class_A, Class_Fe, Class_W, Class_ae as Class_ae2, Class_bt, Class_j as Class_j2, const_mt as const_mt2, const_w, highlightTree, styleTags, tagHighlighter, tags } from "@/vendor/lezer-common.js";

var const_js = {};

class Class_ei {
  constructor(arg, stack, state, reducePos, pos, score, buffer, bufferBase, curContext, lookAhead = 0, parent) {
    this.p = arg, this.stack = stack, this.state = state, this.reducePos = reducePos, this.pos = pos, this.score = score, this.buffer = buffer, this.bufferBase = bufferBase, this.curContext = curContext, this.lookAhead = lookAhead, this.parent = parent;
  }
  toString() {
    return `[${this.stack.filter((item, index) => index % 3 == 0).concat(this.state)}]@${this.pos}${this.score ? "!" + this.score : ""}`;
  }
  static start(arg, arg2, arg3 = 0) {
    let context = arg.parser.context;
    return new Class_ei(arg, [], arg2, arg3, arg3, 0, [], 0, context ? new Class_Gs(context, context.start) : null, 0, null);
  }
  get context() {
    return this.curContext ? this.curContext.context : null;
  }
  pushState(state, arg) {
    this.stack.push(this.state, arg, this.bufferBase + this.buffer.length), this.state = state;
  }
  reduce(arg) {
    var value;
    let value2 = arg >> 19,
      value3 = arg & 65535,
      {
        parser
      } = this.p,
      value4 = this.reducePos < this.pos - 25 && this.setLookAhead(this.pos),
      score = parser.dynamicPrecedence(value3);
    if (score && (this.score += score), value2 == 0) {
      value3 < parser.minRepeatTerm && this.reducePos < this.pos && (this.reducePos = this.pos), this.pushState(parser.getGoto(this.state, value3, !0), this.reducePos), value3 < parser.minRepeatTerm && this.storeNode(value3, this.reducePos, this.reducePos, value4 ? 8 : 4, !0), this.reduceContext(value3, this.reducePos);
      return;
    }
    let value5 = this.stack.length - (value2 - 1) * 3 - (arg & 262144 ? 6 : 0),
      lastBigReductionStart = value5 ? this.stack[value5 - 2] : this.p.ranges[0].from;
    value3 < parser.minRepeatTerm && lastBigReductionStart == this.reducePos && this.reducePos < this.pos && (this.reducePos = this.pos);
    let lastBigReductionSize = this.reducePos - lastBigReductionStart;
    lastBigReductionSize >= 2e3 && !(!((value = this.p.parser.nodeSet.types[value3]) === null || value === void 0) && value.isAnonymous) && (lastBigReductionStart == this.p.lastBigReductionStart ? (this.p.bigReductionCount++, this.p.lastBigReductionSize = lastBigReductionSize) : this.p.lastBigReductionSize < lastBigReductionSize && (this.p.bigReductionCount = 1, this.p.lastBigReductionStart = lastBigReductionStart, this.p.lastBigReductionSize = lastBigReductionSize));
    let value6 = value5 ? this.stack[value5 - 1] : 0,
      value7 = this.bufferBase + this.buffer.length - value6;
    if (value3 < parser.minRepeatTerm || arg & 131072) {
      let value8 = parser.stateFlag(this.state, 1) ? this.pos : this.reducePos;
      this.storeNode(value3, lastBigReductionStart, value8, value7 + 4, !0);
    }
    if (arg & 262144) this.state = this.stack[value5];else {
      let value8 = this.stack[value5 - 3];
      this.state = parser.getGoto(value8, value3, !0);
    }
    for (; this.stack.length > value5;) this.stack.pop();
    this.reduceContext(value3, lastBigReductionStart);
  }
  storeNode(arg, arg2, arg3, arg4 = 4, arg5 = !1) {
    if (arg == 0 && (!this.stack.length || this.stack[this.stack.length - 1] < this.buffer.length + this.bufferBase)) {
      let length = this.buffer.length;
      if (length > 0 && this.buffer[length - 4] == 0 && this.buffer[length - 1] > -1) {
        if (arg2 == arg3) return;
        if (this.buffer[length - 2] >= arg2) {
          this.buffer[length - 2] = arg3;
          return;
        }
      }
    }
    if (!arg5 || this.pos == arg3) this.buffer.push(arg, arg2, arg3, arg4);else {
      let length = this.buffer.length;
      if (length > 0 && (this.buffer[length - 4] != 0 || this.buffer[length - 1] < 0)) {
        let value = !1;
        for (let value2 = length; value2 > 0 && this.buffer[value2 - 2] > arg3; value2 -= 4) if (this.buffer[value2 - 1] >= 0) {
          value = !0;
          break;
        }
        if (value) for (; length > 0 && this.buffer[length - 2] > arg3;) this.buffer[length] = this.buffer[length - 4], this.buffer[length + 1] = this.buffer[length - 3], this.buffer[length + 2] = this.buffer[length - 2], this.buffer[length + 3] = this.buffer[length - 1], length -= 4, arg4 > 4 && (arg4 -= 4);
      }
      this.buffer[length] = arg, this.buffer[length + 1] = arg2, this.buffer[length + 2] = arg3, this.buffer[length + 3] = arg4;
    }
  }
  shift(arg, arg2, arg3, pos) {
    if (arg & 131072) this.pushState(arg & 65535, this.pos);else if ((arg & 262144) == 0) {
      let value = arg,
        {
          parser
        } = this.p;
      this.pos = pos;
      let value2 = parser.stateFlag(value, 1);
      !value2 && (pos > arg3 || arg2 <= parser.maxNode) && (this.reducePos = pos), this.pushState(value, value2 ? arg3 : Math.min(arg3, this.reducePos)), this.shiftContext(arg2, arg3), arg2 <= parser.maxNode && this.buffer.push(arg2, arg3, pos, 4);
    } else this.pos = pos, this.shiftContext(arg2, arg3), arg2 <= this.p.parser.maxNode && this.buffer.push(arg2, arg3, pos, 4);
  }
  apply(arg, arg2, arg3, arg4) {
    arg & 65536 ? this.reduce(arg) : this.shift(arg, arg2, arg3, arg4);
  }
  useNode(arg, arg2, arg3) {
    let value = this.p.reused.length - 1;
    (value < 0 || this.p.reused[value] != arg) && (this.p.reused.push(arg), value++);
    let value2 = this.reducePos = this.pos = arg3 + arg.length;
    this.pushState(arg2, arg3), this.buffer.push(value, arg3, value2, -1), this.curContext && this.updateContext(this.curContext.tracker.reuse(this.curContext.context, arg, this, this.p.stream.reset(this.pos - arg.length)));
  }
  split() {
    let parent = this,
      length = parent.buffer.length;
    for (length && parent.buffer[length - 4] == 0 && (length -= 4); length > 0 && parent.buffer[length - 2] > parent.reducePos;) length -= 4;
    let value = parent.buffer.slice(length),
      value2 = parent.bufferBase + length;
    for (; parent && value2 == parent.bufferBase;) parent = parent.parent;
    return new Class_ei(this.p, this.stack.slice(), this.state, this.reducePos, this.pos, this.score, value, value2, this.curContext, this.lookAhead, parent);
  }
  recoverByDelete(arg, reducePos) {
    let value = arg <= this.p.parser.maxNode;
    value && this.storeNode(arg, this.pos, reducePos, 4), this.storeNode(0, this.pos, reducePos, value ? 8 : 4), this.pos = this.reducePos = reducePos, this.score -= 190;
  }
  canShift(arg) {
    for (let value = new Class_Oo(this);;) {
      let value2 = this.p.parser.stateSlot(value.state, 4) || this.p.parser.hasAction(value.state, arg);
      if (value2 == 0) return !1;
      if ((value2 & 65536) == 0) return !0;
      value.reduce(value2);
    }
  }
  recoverByInsert(arg) {
    if (this.stack.length >= 300) return [];
    let value = this.p.parser.nextStates(this.state);
    if (value.length > 8 || this.stack.length >= 120) {
      let list2 = [];
      for (let count = 0, value2; count < value.length; count += 2) (value2 = value[count + 1]) != this.state && this.p.parser.hasAction(value2, arg) && list2.push(value[count], value2);
      if (this.stack.length < 120) for (let count = 0; list2.length < 8 && count < value.length; count += 2) {
        let value2 = value[count + 1];
        list2.some((item, index) => index & 1 && item == value2) || list2.push(value[count], value2);
      }
      value = list2;
    }
    let list = [];
    for (let count = 0; count < value.length && list.length < 4; count += 2) {
      let value2 = value[count + 1];
      if (value2 == this.state) continue;
      let value3 = this.split();
      value3.pushState(value2, this.pos), value3.storeNode(0, value3.pos, value3.pos, 4, !0), value3.shiftContext(value[count], this.pos), value3.reducePos = this.pos, value3.score -= 200, list.push(value3);
    }
    return list;
  }
  forceReduce() {
    let {
        parser
      } = this.p,
      value = parser.stateSlot(this.state, 5);
    if ((value & 65536) == 0) return !1;
    if (!parser.validAction(this.state, value)) {
      let value2 = value >> 19,
        value3 = value & 65535,
        value4 = this.stack.length - value2 * 3;
      if (value4 < 0 || parser.getGoto(this.stack[value4], value3, !1) < 0) {
        let forcedReduction = this.findForcedReduction();
        if (forcedReduction == null) return !1;
        value = forcedReduction;
      }
      this.storeNode(0, this.pos, this.pos, 4, !0), this.score -= 100;
    }
    return this.reducePos = this.pos, this.reduce(value), !0;
  }
  findForcedReduction() {
    let {
        parser
      } = this.p,
      list = [],
      fn = (arg, arg2) => {
        if (!list.includes(arg)) return list.push(arg), parser.allActions(arg, arg3 => {
          if (!(arg3 & 393216)) if (arg3 & 65536) {
            let value = (arg3 >> 19) - arg2;
            if (value > 1) {
              let value2 = arg3 & 65535,
                value3 = this.stack.length - value * 3;
              if (value3 >= 0 && parser.getGoto(this.stack[value3], value2, !1) >= 0) return value << 19 | 65536 | value2;
            }
          } else {
            let value = fn(arg3, arg2 + 1);
            if (value != null) return value;
          }
        });
      };
    return fn(this.state, 0);
  }
  forceAll() {
    for (; !this.p.parser.stateFlag(this.state, 2);) if (!this.forceReduce()) {
      this.storeNode(0, this.pos, this.pos, 4, !0);
      break;
    }
    return this;
  }
  get deadEnd() {
    if (this.stack.length != 3) return !1;
    let {
      parser
    } = this.p;
    return parser.data[parser.stateSlot(this.state, 1)] == 65535 && !parser.stateSlot(this.state, 4);
  }
  restart() {
    this.storeNode(0, this.pos, this.pos, 4, !0), this.state = this.stack[0], this.stack.length = 0;
  }
  sameState(arg) {
    if (this.state != arg.state || this.stack.length != arg.stack.length) return !1;
    for (let count = 0; count < this.stack.length; count += 3) if (this.stack[count] != arg.stack[count]) return !1;
    return !0;
  }
  get parser() {
    return this.p.parser;
  }
  dialectEnabled(arg) {
    return this.p.parser.dialect.flags[arg];
  }
  shiftContext(arg, arg2) {
    this.curContext && this.updateContext(this.curContext.tracker.shift(this.curContext.context, arg, this, this.p.stream.reset(arg2)));
  }
  reduceContext(arg, arg2) {
    this.curContext && this.updateContext(this.curContext.tracker.reduce(this.curContext.context, arg, this, this.p.stream.reset(arg2)));
  }
  emitContext() {
    let value = this.buffer.length - 1;
    (value < 0 || this.buffer[value] != -3) && this.storeNode(this.curContext.hash, this.reducePos, this.reducePos, -3, !0);
  }
  emitLookAhead() {
    let value = this.buffer.length - 1;
    (value < 0 || this.buffer[value] != -4) && this.buffer.push(this.lookAhead, this.pos, this.pos, -4);
  }
  updateContext(arg) {
    if (arg != this.curContext.context) {
      let curContext = new Class_Gs(this.curContext.tracker, arg);
      curContext.hash != this.curContext.hash && this.emitContext(), this.curContext = curContext;
    }
  }
  setLookAhead(lookAhead) {
    return lookAhead <= this.lookAhead ? !1 : (this.emitLookAhead(), this.lookAhead = lookAhead, !0);
  }
  close() {
    this.curContext && this.curContext.tracker.strict && this.emitContext(), this.lookAhead > 0 && this.emitLookAhead();
  }
}

class Class_Gs {
  constructor(tracker, context) {
    this.tracker = tracker, this.context = context, this.hash = tracker.strict ? tracker.hash(context) : 0;
  }
}

class Class_Oo {
  constructor(start) {
    this.start = start, this.state = start.state, this.stack = start.stack, this.base = this.stack.length;
  }
  reduce(arg) {
    let value = arg & 65535,
      value2 = arg >> 19;
    value2 == 0 ? (this.stack == this.start.stack && (this.stack = this.stack.slice()), this.stack.push(this.state, 0, 0), this.base += 3) : this.base -= (value2 - 1) * 3;
    let goto = this.start.p.parser.getGoto(this.stack[this.base - 3], value, !0);
    this.state = goto;
  }
}

class Class_ii {
  constructor(stack, pos, index) {
    this.stack = stack, this.pos = pos, this.index = index, this.buffer = stack.buffer, this.index == 0 && this.maybeNext();
  }
  static create(arg, arg2 = arg.bufferBase + arg.buffer.length) {
    return new Class_ii(arg, arg2, arg2 - arg.bufferBase);
  }
  maybeNext() {
    let parent = this.stack.parent;
    parent != null && (this.index = this.stack.bufferBase - parent.bufferBase, this.stack = parent, this.buffer = parent.buffer);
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
  next() {
    this.index -= 4, this.pos -= 4, this.index == 0 && this.maybeNext();
  }
  fork() {
    return new Class_ii(this.stack, this.pos, this.index);
  }
}

function fn_pe(arg, arg2 = Uint16Array) {
  if (typeof arg != "string") return arg;
  let value = null;
  for (let count = 0, count2 = 0; count < arg.length;) {
    let count3 = 0;
    for (;;) {
      let value2 = arg.charCodeAt(count++),
        value3 = !1;
      if (value2 == 126) {
        count3 = 65535;
        break;
      }
      value2 >= 92 && value2--, value2 >= 34 && value2--;
      let value4 = value2 - 32;
      if (value4 >= 46 && (value4 -= 46, value3 = !0), count3 += value4, value3) break;
      count3 *= 46;
    }
    value ? value[count2++] = count3 : value = new arg2(count3);
  }
  return value;
}

class Class_Ue {
  constructor() {
    this.start = -1, this.value = -1, this.end = -1, this.extended = -1, this.lookAhead = 0, this.mask = 0, this.context = 0;
  }
}

const token = new Class_Ue();

class Class_Po {
  constructor(input, ranges) {
    this.input = input, this.ranges = ranges, this.chunk = "", this.chunkOff = 0, this.chunk2 = "", this.chunk2Pos = 0, this.next = -1, this.token = token, this.rangeIndex = 0, this.pos = this.chunkPos = ranges[0].from, this.range = ranges[0], this.end = ranges[ranges.length - 1].to, this.readNext();
  }
  resolveOffset(arg, arg2) {
    let range = this.range,
      rangeIndex = this.rangeIndex,
      value = this.pos + arg;
    for (; value < range.from;) {
      if (!rangeIndex) return null;
      let value2 = this.ranges[--rangeIndex];
      value -= range.from - value2.to, range = value2;
    }
    for (; arg2 < 0 ? value > range.to : value >= range.to;) {
      if (rangeIndex == this.ranges.length - 1) return null;
      let value2 = this.ranges[++rangeIndex];
      value += value2.from - range.to, range = value2;
    }
    return value;
  }
  clipPos(arg) {
    if (arg >= this.range.from && arg < this.range.to) return arg;
    for (let range of this.ranges) if (range.to > arg) return Math.max(arg, range.from);
    return this.end;
  }
  peek(arg) {
    let value = this.chunkOff + arg,
      chunk2Pos,
      value2;
    if (value >= 0 && value < this.chunk.length) chunk2Pos = this.pos + arg, value2 = this.chunk.charCodeAt(value);else {
      let value3 = this.resolveOffset(arg, 1);
      if (value3 == null) return -1;
      if (chunk2Pos = value3, chunk2Pos >= this.chunk2Pos && chunk2Pos < this.chunk2Pos + this.chunk2.length) value2 = this.chunk2.charCodeAt(chunk2Pos - this.chunk2Pos);else {
        let rangeIndex = this.rangeIndex,
          range = this.range;
        for (; range.to <= chunk2Pos;) range = this.ranges[++rangeIndex];
        this.chunk2 = this.input.chunk(this.chunk2Pos = chunk2Pos), chunk2Pos + this.chunk2.length > range.to && (this.chunk2 = this.chunk2.slice(0, range.to - chunk2Pos)), value2 = this.chunk2.charCodeAt(0);
      }
    }
    return chunk2Pos >= this.token.lookAhead && (this.token.lookAhead = chunk2Pos + 1), value2;
  }
  acceptToken(value, arg = 0) {
    let end = arg ? this.resolveOffset(arg, -1) : this.pos;
    if (end == null || end < this.token.start) throw new RangeError("Token end out of bounds");
    this.token.value = value, this.token.end = end;
  }
  acceptTokenTo(value, end) {
    this.token.value = value, this.token.end = end;
  }
  getChunk() {
    if (this.pos >= this.chunk2Pos && this.pos < this.chunk2Pos + this.chunk2.length) {
      let {
        chunk,
        chunkPos
      } = this;
      this.chunk = this.chunk2, this.chunkPos = this.chunk2Pos, this.chunk2 = chunk, this.chunk2Pos = chunkPos, this.chunkOff = this.pos - this.chunkPos;
    } else {
      this.chunk2 = this.chunk, this.chunk2Pos = this.chunkPos;
      let value = this.input.chunk(this.pos),
        value2 = this.pos + value.length;
      this.chunk = value2 > this.range.to ? value.slice(0, this.range.to - this.pos) : value, this.chunkPos = this.pos, this.chunkOff = 0;
    }
  }
  readNext() {
    return this.chunkOff >= this.chunk.length && (this.getChunk(), this.chunkOff == this.chunk.length) ? this.next = -1 : this.next = this.chunk.charCodeAt(this.chunkOff);
  }
  advance(chunkOff = 1) {
    for (this.chunkOff += chunkOff; this.pos + chunkOff >= this.range.to;) {
      if (this.rangeIndex == this.ranges.length - 1) return this.setDone();
      chunkOff -= this.range.to - this.pos, this.range = this.ranges[++this.rangeIndex], this.pos = this.range.from;
    }
    return this.pos += chunkOff, this.pos >= this.token.lookAhead && (this.token.lookAhead = this.pos + 1), this.readNext();
  }
  setDone() {
    return this.pos = this.chunkPos = this.end, this.range = this.ranges[this.rangeIndex = this.ranges.length - 1], this.chunk = "", this.next = -1;
  }
  reset(start, token2) {
    if (token2 ? (this.token = token2, token2.start = start, token2.lookAhead = start + 1, token2.value = token2.extended = -1) : this.token = token, this.pos != start) {
      if (this.pos = start, start == this.end) return this.setDone(), this;
      for (; start < this.range.from;) this.range = this.ranges[--this.rangeIndex];
      for (; start >= this.range.to;) this.range = this.ranges[++this.rangeIndex];
      start >= this.chunkPos && start < this.chunkPos + this.chunk.length ? this.chunkOff = start - this.chunkPos : (this.chunk = "", this.chunkOff = 0), this.readNext();
    }
    return this;
  }
  read(arg, arg2) {
    if (arg >= this.chunkPos && arg2 <= this.chunkPos + this.chunk.length) return this.chunk.slice(arg - this.chunkPos, arg2 - this.chunkPos);
    if (arg >= this.chunk2Pos && arg2 <= this.chunk2Pos + this.chunk2.length) return this.chunk2.slice(arg - this.chunk2Pos, arg2 - this.chunk2Pos);
    if (arg >= this.range.from && arg2 <= this.range.to) return this.input.read(arg, arg2);
    let value = "";
    for (let range of this.ranges) {
      if (range.from >= arg2) break;
      range.to > arg && (value += this.input.read(Math.max(range.from, arg), Math.min(range.to, arg2)));
    }
    return value;
  }
}

class Class_Yt {
  constructor(data, id) {
    this.data = data, this.id = id;
  }
  token(arg, arg2) {
    let {
      parser
    } = arg2.p;
    fn_Zn(this.data, arg, arg2, this.id, parser.data, parser.tokenPrecTable);
  }
}

Class_Yt.prototype.contextual = Class_Yt.prototype.fallback = Class_Yt.prototype.extend = !1;

export class Class_Ro {
  constructor(arg, precTable, elseToken) {
    this.precTable = precTable, this.elseToken = elseToken, this.data = typeof arg == "string" ? fn_pe(arg) : arg;
  }
  token(arg, arg2) {
    let pos = arg.pos,
      count = 0;
    for (;;) {
      let value = arg.next < 0,
        value2 = arg.resolveOffset(1, 1);
      if (fn_Zn(this.data, arg, arg2, 0, this.data, this.precTable), arg.token.value > -1) break;
      if (this.elseToken == null) return;
      if (value || count++, value2 == null) break;
      arg.reset(value2, arg.token);
    }
    count && (arg.reset(pos, arg.token), arg.acceptToken(this.elseToken, count));
  }
}

Class_Ro.prototype.contextual = Class_Yt.prototype.fallback = Class_Yt.prototype.extend = !1;

export class Class_qa {
  constructor(token2, arg = {}) {
    this.token = token2, this.contextual = !!arg.contextual, this.fallback = !!arg.fallback, this.extend = !!arg.extend;
  }
}

function fn_Zn(arg, arg2, arg3, arg4, arg5, arg6) {
  let count = 0,
    value = 1 << arg4,
    {
      dialect
    } = arg3.p.parser;
  t: for (; (value & arg[count]) != 0;) {
    let value2 = arg[count + 1];
    for (let value4 = count + 3; value4 < value2; value4 += 2) if ((arg[value4 + 1] & value) > 0) {
      let value5 = arg[value4];
      if (dialect.allows(value5) && (arg2.token.value == -1 || arg2.token.value == value5 || fn_Bo(value5, arg2.token.value, arg5, arg6))) {
        arg2.acceptToken(value5);
        break;
      }
    }
    let next = arg2.next,
      count2 = 0,
      value3 = arg[count + 2];
    if (arg2.next < 0 && value3 > count2 && arg[value2 + value3 * 3 - 3] == 65535) {
      count = arg[value2 + value3 * 3 - 1];
      continue t;
    }
    for (; count2 < value3;) {
      let value4 = count2 + value3 >> 1,
        value5 = value2 + value4 + (value4 << 1),
        value6 = arg[value5],
        value7 = arg[value5 + 1] || 65536;
      if (next < value6) value3 = value4;else if (next >= value7) count2 = value4 + 1;else {
        count = arg[value5 + 2], arg2.advance();
        continue t;
      }
    }
    break;
  }
}

function fn_Ys(arg, arg2, arg3) {
  for (let value = arg2, value2; (value2 = arg[value]) != 65535; value++) if (value2 == arg3) return value - arg2;
  return -1;
}

function fn_Bo(arg, arg2, arg3, arg4) {
  let value = fn_Ys(arg3, arg4, arg2);
  return value < 0 || fn_Ys(arg3, arg4, arg) < value;
}

const const_J = typeof process < "u" && const_js && /\bparse\b/.test(const_js.LOG);

let const_Ai = null;

function fn_Xs(arg, arg2, arg3) {
  let value = arg.cursor(const_w.IncludeAnonymous);
  for (value.moveTo(arg2);;) if (!(arg3 < 0 ? value.childBefore(arg2) : value.childAfter(arg2))) for (;;) {
    if ((arg3 < 0 ? value.to < arg2 : value.from > arg2) && !value.type.isError) return arg3 < 0 ? Math.max(0, Math.min(value.to - 1, arg2 - 25)) : Math.min(arg.length, Math.max(value.from + 1, arg2 + 25));
    if (arg3 < 0 ? value.prevSibling() : value.nextSibling()) break;
    if (!value.parent()) return arg3 < 0 ? 0 : arg.length;
  }
}

class Class_Lo {
  constructor(fragments, minRepeat) {
    this.fragments = fragments, this.minRepeat = minRepeat, this.i = 0, this.fragment = null, this.safeFrom = -1, this.safeTo = -1, this.trees = [], this.start = [], this.index = [], this.lastRepeat = null, this.lastRepeatPos = -1, this.nextFragment();
  }
  nextFragment() {
    let value = this.fragment = this.i == this.fragments.length ? null : this.fragments[this.i++];
    if (value) {
      for (this.safeFrom = value.openStart ? fn_Xs(value.tree, value.from + value.offset, 1) - value.offset : value.from, this.safeTo = value.openEnd ? fn_Xs(value.tree, value.to + value.offset, -1) - value.offset : value.to; this.trees.length;) this.trees.pop(), this.start.pop(), this.index.pop();
      this.trees.push(value.tree), this.start.push(-value.offset), this.index.push(0), this.nextStart = this.safeFrom;
    } else this.nextStart = 1e9;
  }
  nodeAt(arg) {
    if (arg < this.nextStart) return null;
    for (; this.fragment && this.safeTo <= arg;) this.nextFragment();
    if (!this.fragment) return null;
    for (;;) {
      let value = this.trees.length - 1;
      if (value < 0) return this.nextFragment(), null;
      if (arg < this.safeFrom) return null;
      let value2 = this.trees[value],
        value3 = this.index[value];
      if (value3 == value2.children.length) {
        this.trees.pop(), this.start.pop(), this.index.pop();
        continue;
      }
      let lastRepeat = value2.children[value3],
        lastRepeatPos = this.start[value] + value2.positions[value3];
      if (lastRepeatPos > arg) return this.nextStart = lastRepeatPos, null;
      if (lastRepeat instanceof Class_j2) {
        let value4 = lastRepeatPos > this.lastRepeatPos && lastRepeat.type.id >= this.minRepeat;
        if (lastRepeatPos == arg || value4) {
          let value5 = lastRepeatPos + lastRepeat.length,
            value6;
          if (lastRepeatPos >= this.safeFrom && value5 <= this.safeTo && (!(value6 = lastRepeat.prop(Class_A.lookAhead)) || value5 + value6 < this.fragment.to) && (value4 && (this.lastRepeat = lastRepeat, this.lastRepeatPos = lastRepeatPos), lastRepeatPos == arg)) return lastRepeat;
        }
        this.index[value]++, lastRepeatPos + lastRepeat.length >= Math.max(this.safeFrom, arg) && (this.trees.push(lastRepeat), this.start.push(lastRepeatPos), this.index.push(0));
      } else this.index[value]++, this.nextStart = lastRepeatPos + lastRepeat.length;
    }
  }
}

class Class_Eo {
  constructor(arg, stream) {
    this.stream = stream, this.tokens = [], this.mainToken = null, this.actions = [], this.tokens = arg.tokenizers.map(tokenizer => new Class_Ue());
  }
  getActions(arg) {
    let count = 0,
      mainToken = null,
      {
        parser
      } = arg.p,
      {
        tokenizers
      } = parser,
      mask = parser.stateSlot(arg.state, 3),
      context = arg.curContext ? arg.curContext.hash : 0,
      count2 = 0;
    for (let count3 = 0; count3 < tokenizers.length; count3++) {
      if ((1 << count3 & mask) == 0) continue;
      let value = tokenizers[count3],
        value2 = this.tokens[count3];
      if (!(mainToken && !value.fallback) && ((value.contextual || value2.start != arg.pos || value2.mask != mask || value2.context != context) && (this.updateCachedToken(value2, value, arg), value2.mask = mask, value2.context = context), value2.lookAhead > value2.end + 25 && (count2 = Math.max(value2.lookAhead, count2)), value2.value != 0)) {
        let value3 = count;
        if (value2.extended > -1 && (count = this.addActions(arg, value2.extended, value2.end, count)), count = this.addActions(arg, value2.value, value2.end, count), !value.extend && (mainToken = value2, count > value3)) break;
      }
    }
    for (; this.actions.length > count;) this.actions.pop();
    return count2 && arg.setLookAhead(count2), !mainToken && arg.pos == this.stream.end && (mainToken = new Class_Ue(), mainToken.value = arg.p.parser.eofTerm, mainToken.start = mainToken.end = arg.pos, count = this.addActions(arg, mainToken.value, mainToken.end, count)), this.mainToken = mainToken, this.actions;
  }
  getMainToken(arg) {
    if (this.mainToken) return this.mainToken;
    let value = new Class_Ue(),
      {
        pos,
        p: value2
      } = arg;
    return value.start = pos, value.end = Math.min(pos + 1, value2.stream.end), value.value = pos == value2.stream.end ? value2.parser.eofTerm : 0, value;
  }
  updateCachedToken(arg, arg2, arg3) {
    let value = this.stream.clipPos(arg3.pos);
    if (arg2.token(this.stream.reset(value, arg), arg3), arg.value > -1) {
      let {
        parser
      } = arg3.p;
      for (let count = 0; count < parser.specialized.length; count++) if (parser.specialized[count] == arg.value) {
        let value2 = parser.specializers[count](this.stream.read(arg.start, arg.end), arg3);
        if (value2 >= 0 && arg3.p.parser.dialect.allows(value2 >> 1)) {
          (value2 & 1) == 0 ? arg.value = value2 >> 1 : arg.extended = value2 >> 1;
          break;
        }
      }
    } else arg.value = 0, arg.end = this.stream.clipPos(value + 1);
  }
  putAction(arg, arg2, arg3, arg4) {
    for (let count = 0; count < arg4; count += 3) if (this.actions[count] == arg) return arg4;
    return this.actions[arg4++] = arg, this.actions[arg4++] = arg2, this.actions[arg4++] = arg3, arg4;
  }
  addActions(arg, arg2, arg3, arg4) {
    let {
        state
      } = arg,
      {
        parser
      } = arg.p,
      {
        data
      } = parser;
    for (let count = 0; count < 2; count++) for (let value = parser.stateSlot(state, count ? 2 : 1);; value += 3) {
      if (data[value] == 65535) if (data[value + 1] == 1) value = fn_gt(data, value + 2);else {
        arg4 == 0 && data[value + 1] == 2 && (arg4 = this.putAction(fn_gt(data, value + 2), arg2, arg3, arg4));
        break;
      }
      data[value] == arg2 && (arg4 = this.putAction(fn_gt(data, value + 1), arg2, arg3, arg4));
    }
    return arg4;
  }
}

class Class_Io {
  constructor(parser, input, arg, ranges) {
    this.parser = parser, this.input = input, this.ranges = ranges, this.recovering = 0, this.nextStackID = 9812, this.minStackPos = 0, this.reused = [], this.stoppedAt = null, this.lastBigReductionStart = -1, this.lastBigReductionSize = 0, this.bigReductionCount = 0, this.stream = new Class_Po(input, ranges), this.tokens = new Class_Eo(parser, this.stream), this.topTerm = parser.top[1];
    let {
      from
    } = ranges[0];
    this.stacks = [Class_ei.start(this, parser.top[0], from)], this.fragments = arg.length && this.stream.end - from > parser.bufferLength * 4 ? new Class_Lo(arg, parser.minRepeatTerm) : null;
  }
  get parsedPos() {
    return this.minStackPos;
  }
  advance() {
    let stacks = this.stacks,
      minStackPos = this.minStackPos,
      value = this.stacks = [],
      value2,
      value3;
    if (this.bigReductionCount > 300 && stacks.length == 1) {
      let [value4] = stacks;
      for (; value4.forceReduce() && value4.stack.length && value4.stack[value4.stack.length - 2] >= this.lastBigReductionStart;);
      this.bigReductionCount = this.lastBigReductionSize = 0;
    }
    for (let count = 0; count < stacks.length; count++) {
      let value4 = stacks[count];
      for (;;) {
        if (this.tokens.mainToken = null, value4.pos > minStackPos) value.push(value4);else {
          if (this.advanceStack(value4, value, stacks)) continue;
          {
            value2 || (value2 = [], value3 = []), value2.push(value4);
            let mainToken = this.tokens.getMainToken(value4);
            value3.push(mainToken.value, mainToken.end);
          }
        }
        break;
      }
    }
    if (!value.length) {
      let value4 = value2 && fn_Wo(value2);
      if (value4) return const_J && console.log("Finish with " + this.stackID(value4)), this.stackToTree(value4);
      if (this.parser.strict) throw const_J && value2 && console.log("Stuck with token " + (this.tokens.mainToken ? this.parser.getName(this.tokens.mainToken.value) : "none")), new SyntaxError("No parse at " + minStackPos);
      this.recovering || (this.recovering = 5);
    }
    if (this.recovering && value2) {
      let value4 = this.stoppedAt != null && value2[0].pos > this.stoppedAt ? value2[0] : this.runRecovery(value2, value3, value);
      if (value4) return const_J && console.log("Force-finish " + this.stackID(value4)), this.stackToTree(value4.forceAll());
    }
    if (this.recovering) {
      let value4 = this.recovering == 1 ? 1 : this.recovering * 3;
      if (value.length > value4) for (value.sort((value5, value6) => value6.score - value5.score); value.length > value4;) value.pop();
      value.some(item => item.reducePos > minStackPos) && this.recovering--;
    } else if (value.length > 1) {
      t: for (let count = 0; count < value.length - 1; count++) {
        let value4 = value[count];
        for (let value5 = count + 1; value5 < value.length; value5++) {
          let value6 = value[value5];
          if (value4.sameState(value6) || value4.buffer.length > 500 && value6.buffer.length > 500) if ((value4.score - value6.score || value4.buffer.length - value6.buffer.length) > 0) value.splice(value5--, 1);else {
            value.splice(count--, 1);
            continue t;
          }
        }
      }
      value.length > 12 && (value.sort((value4, value5) => value5.score - value4.score), value.splice(12, value.length - 12));
    }
    this.minStackPos = value[0].pos;
    for (let count = 1; count < value.length; count++) value[count].pos < this.minStackPos && (this.minStackPos = value[count].pos);
    return null;
  }
  stopAt(stoppedAt) {
    if (this.stoppedAt != null && this.stoppedAt < stoppedAt) throw new RangeError("Can't move stoppedAt forward");
    this.stoppedAt = stoppedAt;
  }
  tryReuse(arg, arg2, arg3, arg4) {
    if (!arg3) return null;
    let curContext = arg.curContext && arg.curContext.tracker.strict,
      value = curContext ? arg.curContext.hash : 0;
    for (; arg3;) {
      let value2 = this.parser.nodeSet.types[arg3.type.id] != arg3.type ? -1 : this.parser.getGoto(arg.state, arg3.type.id);
      if (value2 > -1 && arg3.length && (!curContext || (arg3.prop(Class_A.contextHash) || 0) == value)) return arg.useNode(arg3, value2, arg2), arg3;
      if (arg3.children.length == 0 || arg3.positions[0] > 0) break;
      let value3 = arg3.children[0];
      if (value3 instanceof Class_j2 && (!arg4 || value3.type.id >= this.parser.minRepeatTerm)) arg3 = value3;else break;
    }
    return null;
  }
  advanceStack(arg, arg2, arg3) {
    let pos = arg.pos,
      {
        parser
      } = this,
      value = const_J ? this.stackID(arg) + " -> " : "";
    if (this.stoppedAt != null && pos > this.stoppedAt) return arg.forceReduce() ? arg : null;
    if (this.fragments) {
      let value3 = arg.reducePos < pos && arg.buffer.length && arg.buffer[arg.buffer.length - 2] <= arg.reducePos && this.fragments.lastRepeatPos == arg.reducePos && this.tryReuse(arg, arg.reducePos, this.fragments.lastRepeat, !0) || this.tryReuse(arg, pos, this.fragments.nodeAt(pos), !1);
      if (value3) return const_J && console.log(value + this.stackID(arg) + ` (via reuse of ${parser.getName(value3.type.id)})`), !0;
    }
    let value2 = parser.stateSlot(arg.state, 4);
    if (value2 > 0) return arg.reduce(value2), const_J && console.log(value + this.stackID(arg) + ` (via always-reduce ${parser.getName(value2 & 65535)})`), !0;
    if (arg.stack.length >= 8400) for (; arg.stack.length > 6e3 && arg.forceReduce(););
    let actions = this.tokens.getActions(arg);
    for (let count = 0; count < actions.length;) {
      let value3 = actions[count++],
        value4 = actions[count++],
        value5 = actions[count++],
        value6 = count == actions.length || !arg3,
        value7 = value6 ? arg : arg.split(),
        mainToken = this.tokens.mainToken;
      if (value7.apply(value3, value4, mainToken ? mainToken.start : value7.pos, value5), const_J && console.log(value + this.stackID(value7) + ` (via ${(value3 & 65536) == 0 ? "shift" : `reduce of ${parser.getName(value3 & 65535)}`} for ${parser.getName(value4)} @ ${pos}${value7 == arg ? "" : ", split"})`), value6) return !0;
      value7.pos > pos ? arg2.push(value7) : arg3.push(value7);
    }
    return !1;
  }
  advanceFully(arg, arg2) {
    let pos = arg.pos;
    for (;;) {
      if (!this.advanceStack(arg, null, null)) return !1;
      if (arg.pos > pos) return fn_Js(arg, arg2), !0;
    }
  }
  runRecovery(arg, arg2, arg3) {
    let value = null,
      value2 = !1;
    for (let count = 0; count < arg.length; count++) {
      let value3 = arg[count],
        value4 = arg2[count << 1],
        value5 = arg2[(count << 1) + 1],
        value6 = const_J ? this.stackID(value3) + " -> " : "";
      if (value3.deadEnd && (value2 || (value2 = !0, value3.restart(), const_J && console.log(value6 + this.stackID(value3) + " (restarted)"), this.advanceFully(value3, arg3)))) continue;
      let value7 = value3.split(),
        value8 = value6;
      for (let count2 = 0; count2 < 10 && value7.forceReduce() && (const_J && console.log(value8 + this.stackID(value7) + " (via force-reduce)"), !this.advanceFully(value7, arg3)); count2++) const_J && (value8 = this.stackID(value7) + " -> ");
      for (let item of value3.recoverByInsert(value4)) const_J && console.log(value6 + this.stackID(item) + " (via recover-insert)"), this.advanceFully(item, arg3);
      this.stream.end > value3.pos ? (value5 == value3.pos && (value5++, value4 = 0), value3.recoverByDelete(value4, value5), const_J && console.log(value6 + this.stackID(value3) + ` (via recover-delete ${this.parser.getName(value4)})`), fn_Js(value3, arg3)) : (!value || value.score < value7.score) && (value = value7);
    }
    return value;
  }
  stackToTree(arg) {
    return arg.close(), Class_j2.build({
      buffer: Class_ii.create(arg),
      nodeSet: this.parser.nodeSet,
      topID: this.topTerm,
      maxBufferLength: this.parser.bufferLength,
      reused: this.reused,
      start: this.ranges[0].from,
      length: arg.pos - this.ranges[0].from,
      minRepeatType: this.parser.minRepeatTerm
    });
  }
  stackID(arg) {
    let value = (const_Ai || (const_Ai = new WeakMap())).get(arg);
    return value || const_Ai.set(arg, value = String.fromCodePoint(this.nextStackID++)), value + arg;
  }
}

function fn_Js(arg, arg2) {
  for (let count = 0; count < arg2.length; count++) {
    let value = arg2[count];
    if (value.pos == arg.pos && value.sameState(arg)) {
      arg2[count].score < arg.score && (arg2[count] = arg);
      return;
    }
  }
  arg2.push(arg);
}

class Class_No {
  constructor(source, flags, disabled) {
    this.source = source, this.flags = flags, this.disabled = disabled;
  }
  allows(arg) {
    return !this.disabled || this.disabled[arg] == 0;
  }
}

const fn_Mi = arg => arg;

export class Class_Sa {
  constructor(arg) {
    this.start = arg.start, this.shift = arg.shift || fn_Mi, this.reduce = arg.reduce || fn_Mi, this.reuse = arg.reuse || fn_Mi, this.hash = arg.hash || (() => 0), this.strict = arg.strict !== !1;
  }
}

export class Class_ji extends Class_bt {
  constructor(arg) {
    if (super(), this.wrappers = [], arg.version != 14) throw new RangeError(`Parser version (${arg.version}) doesn't match runtime version (14)`);
    let value = arg.nodeNames.split(" ");
    this.minRepeatTerm = value.length;
    for (let count = 0; count < arg.repeatNodeCount; count++) value.push("");
    let value2 = Object.keys(arg.topRules).map(item => arg.topRules[item][1]),
      list = [];
    for (let count = 0; count < value.length; count++) list.push([]);
    function fn(arg2, arg3, arg4) {
      list[arg2].push([arg3, arg3.deserialize(String(arg4))]);
    }
    if (arg.nodeProps) for (let nodeProp of arg.nodeProps) {
      let value4 = nodeProp[0];
      typeof value4 == "string" && (value4 = Class_A[value4]);
      for (let count = 1; count < nodeProp.length;) {
        let value5 = nodeProp[count++];
        if (value5 >= 0) fn(value5, value4, nodeProp[count++]);else {
          let value6 = nodeProp[count + -value5];
          for (let value7 = -value5; value7 > 0; value7--) fn(nodeProp[count++], value4, value6);
          count++;
        }
      }
    }
    this.nodeSet = new Class_Fe(value.map((item, id) => Class_W.define({
      name: id >= this.minRepeatTerm ? void 0 : item,
      id,
      props: list[id],
      top: value2.indexOf(id) > -1,
      error: id == 0,
      skipped: arg.skippedNodes && arg.skippedNodes.indexOf(id) > -1
    }))), arg.propSources && (this.nodeSet = this.nodeSet.extend(...arg.propSources)), this.strict = !1, this.bufferLength = const_mt2;
    let value3 = fn_pe(arg.tokenData);
    this.context = arg.context, this.specializerSpecs = arg.specialized || [], this.specialized = new Uint16Array(this.specializerSpecs.length);
    for (let count = 0; count < this.specializerSpecs.length; count++) this.specialized[count] = this.specializerSpecs[count].term;
    this.specializers = this.specializerSpecs.map(fn_Qs), this.states = fn_pe(arg.states, Uint32Array), this.data = fn_pe(arg.stateData), this.goto = fn_pe(arg.goto), this.maxTerm = arg.maxTerm, this.tokenizers = arg.tokenizers.map(tokenizer => typeof tokenizer == "number" ? new Class_Yt(value3, tokenizer) : tokenizer), this.topRules = arg.topRules, this.dialects = arg.dialects || {}, this.dynamicPrecedences = arg.dynamicPrecedences || null, this.tokenPrecTable = arg.tokenPrec, this.termNames = arg.termNames || null, this.maxNode = this.nodeSet.types.length - 1, this.dialect = this.parseDialect(), this.top = this.topRules[Object.keys(this.topRules)[0]];
  }
  createParse(arg, arg2, arg3) {
    let value = new Class_Io(this, arg, arg2, arg3);
    for (let wrapper of this.wrappers) value = wrapper(value, arg, arg2, arg3);
    return value;
  }
  getGoto(arg, arg2, arg3 = !1) {
    let goto = this.goto;
    if (arg2 >= goto[0]) return -1;
    for (let value = goto[arg2 + 1];;) {
      let value2 = goto[value++],
        value3 = value2 & 1,
        value4 = goto[value++];
      if (value3 && arg3) return value4;
      for (let value5 = value + (value2 >> 1); value < value5; value++) if (goto[value] == arg) return value4;
      if (value3) return -1;
    }
  }
  hasAction(arg, arg2) {
    let data = this.data;
    for (let count = 0; count < 2; count++) for (let value = this.stateSlot(arg, count ? 2 : 1), value2;; value += 3) {
      if ((value2 = data[value]) == 65535) if (data[value + 1] == 1) value2 = data[value = fn_gt(data, value + 2)];else {
        if (data[value + 1] == 2) return fn_gt(data, value + 2);
        break;
      }
      if (value2 == arg2 || value2 == 0) return fn_gt(data, value + 1);
    }
    return 0;
  }
  stateSlot(arg, arg2) {
    return this.states[arg * 6 + arg2];
  }
  stateFlag(arg, arg2) {
    return (this.stateSlot(arg, 0) & arg2) > 0;
  }
  validAction(arg, arg2) {
    return !!this.allActions(arg, arg3 => arg3 == arg2 ? !0 : null);
  }
  allActions(arg, arg2) {
    let value = this.stateSlot(arg, 4),
      value2 = value ? arg2(value) : void 0;
    for (let value3 = this.stateSlot(arg, 1); value2 == null; value3 += 3) {
      if (this.data[value3] == 65535) if (this.data[value3 + 1] == 1) value3 = fn_gt(this.data, value3 + 2);else break;
      value2 = arg2(fn_gt(this.data, value3 + 1));
    }
    return value2;
  }
  nextStates(arg) {
    let list = [];
    for (let value = this.stateSlot(arg, 1);; value += 3) {
      if (this.data[value] == 65535) if (this.data[value + 1] == 1) value = fn_gt(this.data, value + 2);else break;
      if ((this.data[value + 2] & 1) == 0) {
        let value2 = this.data[value + 1];
        list.some((item, index) => index & 1 && item == value2) || list.push(this.data[value], value2);
      }
    }
    return list;
  }
  configure(arg) {
    let value = Object.assign(Object.create(Class_ji.prototype), this);
    if (arg.props && (value.nodeSet = this.nodeSet.extend(...arg.props)), arg.top) {
      let top = this.topRules[arg.top];
      if (!top) throw new RangeError(`Invalid top rule name ${arg.top}`);
      value.top = top;
    }
    return arg.tokenizers && (value.tokenizers = this.tokenizers.map(tokenizer => {
      let value2 = arg.tokenizers.find(tokenizer2 => tokenizer2.from == tokenizer);
      return value2 ? value2.to : tokenizer;
    })), arg.specializers && (value.specializers = this.specializers.slice(), value.specializerSpecs = this.specializerSpecs.map((specializerSpec, index) => {
      let value2 = arg.specializers.find(specializer => specializer.from == specializerSpec.external);
      if (!value2) return specializerSpec;
      let value3 = Object.assign(Object.assign({}, specializerSpec), {
        external: value2.to
      });
      return value.specializers[index] = fn_Qs(value3), value3;
    })), arg.contextTracker && (value.context = arg.contextTracker), arg.dialect && (value.dialect = this.parseDialect(arg.dialect)), arg.strict != null && (value.strict = arg.strict), arg.wrap && (value.wrappers = value.wrappers.concat(arg.wrap)), arg.bufferLength != null && (value.bufferLength = arg.bufferLength), value;
  }
  hasWrappers() {
    return this.wrappers.length > 0;
  }
  getName(arg) {
    return this.termNames ? this.termNames[arg] : String(arg <= this.maxNode && this.nodeSet.types[arg].name || arg);
  }
  get eofTerm() {
    return this.maxNode + 1;
  }
  get topNode() {
    return this.nodeSet.types[this.top[1]];
  }
  dynamicPrecedence(arg) {
    let dynamicPrecedences = this.dynamicPrecedences;
    return dynamicPrecedences == null ? 0 : dynamicPrecedences[arg] || 0;
  }
  parseDialect(arg) {
    let value = Object.keys(this.dialects),
      value2 = value.map(() => !1);
    if (arg) for (let item of arg.split(" ")) {
      let value3 = value.indexOf(item);
      value3 >= 0 && (value2[value3] = !0);
    }
    let uint8Array = null;
    for (let count = 0; count < value.length; count++) if (!value2[count]) for (let value3 = this.dialects[value[count]], value4; (value4 = this.data[value3++]) != 65535;) (uint8Array || (uint8Array = new Uint8Array(this.maxTerm + 1)))[value4] = 1;
    return new Class_No(arg, value2, uint8Array);
  }
  static deserialize(arg) {
    return new Class_ji(arg);
  }
}

function fn_gt(arg, arg2) {
  return arg[arg2] | arg[arg2 + 1] << 16;
}

function fn_Wo(arg) {
  let value = null;
  for (let item of arg) {
    let stoppedAt = item.p.stoppedAt;
    (item.pos == item.p.stream.end || stoppedAt != null && item.pos > stoppedAt) && item.p.parser.stateFlag(item.state, 2) && (!value || value.score < item.score) && (value = item);
  }
  return value;
}

function fn_Qs(arg) {
  if (arg.external) {
    let value = arg.extend ? 1 : 0;
    return (arg2, arg3) => arg.external(arg2, arg3) << 1 | value;
  }
  return arg.get;
}

let const_Gi = [];

let const__n = [];

(() => {
  let value = "lc,34,7n,7,7b,19,,,,2,,2,,,20,b,1c,l,g,,2t,7,2,6,2,2,,4,z,,u,r,2j,b,1m,9,9,,o,4,,9,,3,,5,17,3,1n,9,16,o,,x,1i,3,,i,,7,a,2,t,3,1k,,,7,2,2,2,3,9,,a,2,q,,2,3,1k,,,5,4,2,2,3,3,,u,2,3,,b,3,1k,,,8,,3,,3,k,2,m,6,,3,1k,,,7,2,2,2,3,7,3,a,2,u,,1n,5,3,3,,4,9,,14,5,1j,,,7,,3,,4,7,2,b,2,t,3,1k,,,7,,3,,4,7,2,b,2,f,,c,4,1j,2,,7,,3,,4,9,,a,2,t,3,1y,,4,6,,,,8,i,2,1p,,,8,c,8,2q,,,a,b,7,21,2,r,,,,,,4,2,1d,k,,2,5,b,,10,9,,2u,b,,6,n,4,4,3,g,4,d,,,3,6,,f,,jj,3,qa,4,s,3,t,2,u,2,1s,w,9,,19,3,,,39,2,y,,3a,c,4,c,63,5,1l,a,,,,,2,o,2,,1c,1a,2,c,k,5,1b,h,12,9,c,3,u,d,1k,e,1c,k,48,3,,l,4,,6,,2,3,5i,1s,ek,,5f,x,2da,3,3x,,2o,w,fe,6,2x,2,n9w,4,,a,w,2,28,2,7k,,3,,4,,n,5,4,,2b,2,1e,i,q,i,d,,12,8,p,d,18,4,1b,e,10,,1v,e,c,,8,2,1a,,1f,,,3,2,2,5,2,,,15,5,5,2,6k,8,,2,fn4,,kh,g,g,g,a6,2,gt,,6a,,45,5,1ae,3,,2,5,4,14,3,4,,4l,2,fx,4,1t,5,8t,2,25,6,1y,b,1d,4,3e,3,1h,f,15,,2,2,a,4,19,b,7,,1p,3,10,e,g,2,18,,c,3,1c,e,8,4,,2,2k,c,6,,2,,4d,c,l,4,1j,2,,7,2,2,2,3,9,,a,2,2,7,3,5,1v,9,,,2,,,4,,5,,,e,2,2a,i,n,,29,k,6j,7,2,9,r,2,2a,h,2y,d,2t,3,2,a,74,f,6t,6,,2,2,4,,,,2,3x,7,2,7,3,,s,a,14,7,,4,8,,9,b,1a,g,5i,8,5j,8,,8,2a,m,,e,3e,6,3,,,2,,7,,,1u,5,,2,,5,9n,4,9,2,,,1c,7,3,5,n,,44l,,6,f,8ug,i,1xc,5,1n,7,t4,,,1j,7,4,29,,b,2,f57,2,3mp,1a,2,n,f2,5,3,6,8,8,2,7,u,4,44,3,1iz,1j,4,1e,8,,e,,m,5,,f,11s,7,,h,2,7,,2,,5,2s,,4g,7,af,,1p,4,e4,4,72,2,6r,,2,,7,2,5,,d6,7,31,7,240,5".split(",").map(item => item ? parseInt(item, 36) : 1);
  for (let count = 0, count2 = 0; count < value.length; count++) (count % 2 ? const__n : const_Gi).push(count2 = count2 + value[count]);
})();

function fn_Ho(arg) {
  if (arg < 768) return !1;
  for (let count = 0, length = const_Gi.length;;) {
    let value = count + length >> 1;
    if (arg < const_Gi[value]) length = value;else if (arg >= const__n[value]) count = value + 1;else return !0;
    if (count == length) return !1;
  }
}

function fn_Zs(arg) {
  return arg >= 127462 && arg <= 127487;
}

const const__s = 8205;

function fn_Fo(arg, arg2, arg3 = !0, arg4 = !0) {
  return (arg3 ? fn_tr : fn_Vo)(arg, arg2, arg4);
}

function fn_tr(arg, arg2, arg3) {
  if (arg2 == arg.length) return arg2;
  arg2 && fn_er(arg.charCodeAt(arg2)) && fn_ir(arg.charCodeAt(arg2 - 1)) && arg2--;
  let value = fn_Ti(arg, arg2);
  for (arg2 += fn_tn(value); arg2 < arg.length;) {
    let value2 = fn_Ti(arg, arg2);
    if (value == const__s || value2 == const__s || arg3 && fn_Ho(value2)) arg2 += fn_tn(value2), value = value2;else if (fn_Zs(value2)) {
      let count = 0,
        value3 = arg2 - 2;
      for (; value3 >= 0 && fn_Zs(fn_Ti(arg, value3));) count++, value3 -= 2;
      if (count % 2 == 0) break;
      arg2 += 2;
    } else break;
  }
  return arg2;
}

function fn_Vo(arg, arg2, arg3) {
  for (; arg2 > 1;) {
    let value = fn_tr(arg, arg2 - 2, arg3);
    if (value < arg2) return value;
    arg2--;
  }
  return 0;
}

function fn_Ti(arg, arg2) {
  let value = arg.charCodeAt(arg2);
  if (!fn_ir(value) || arg2 + 1 == arg.length) return value;
  let value2 = arg.charCodeAt(arg2 + 1);
  return fn_er(value2) ? (value - 55296 << 10) + (value2 - 56320) + 65536 : value;
}

function fn_er(arg) {
  return arg >= 56320 && arg < 57344;
}

function fn_ir(arg) {
  return arg >= 55296 && arg < 56320;
}

function fn_tn(arg) {
  return arg < 65536 ? 1 : 2;
}

export class Class_O {
  lineAt(arg) {
    if (arg < 0 || arg > this.length) throw new RangeError(`Invalid position ${arg} in document of length ${this.length}`);
    return this.lineInner(arg, !1, 1, 0);
  }
  line(arg) {
    if (arg < 1 || arg > this.lines) throw new RangeError(`Invalid line number ${arg} in ${this.lines}-line document`);
    return this.lineInner(arg, !0, 1, 0);
  }
  replace(arg, arg2, arg3) {
    [arg, arg2] = fn_te(this, arg, arg2);
    let list = [];
    return this.decompose(0, arg, list, 2), arg3.length && arg3.decompose(0, arg3.length, list, 3), this.decompose(arg2, this.length, list, 1), Class_ht.from(list, this.length - (arg2 - arg) + arg3.length);
  }
  append(arg) {
    return this.replace(this.length, this.length, arg);
  }
  slice(arg, arg2 = this.length) {
    [arg, arg2] = fn_te(this, arg, arg2);
    let list = [];
    return this.decompose(arg, arg2, list, 0), Class_ht.from(list, arg2 - arg);
  }
  eq(arg) {
    if (arg == this) return !0;
    if (arg.length != this.length || arg.lines != this.lines) return !1;
    let value = this.scanIdentical(arg, 1),
      value2 = this.length - this.scanIdentical(arg, -1),
      value3 = new Class_be(this),
      value4 = new Class_be(arg);
    for (let value5 = value, length = value;;) {
      if (value3.next(value5), value4.next(value5), value5 = 0, value3.lineBreak != value4.lineBreak || value3.done != value4.done || value3.value != value4.value) return !1;
      if (length += value3.value.length, value3.done || length >= value2) return !0;
    }
  }
  iter(arg = 1) {
    return new Class_be(this, arg);
  }
  iterRange(arg, arg2 = this.length) {
    return new Class_sr(this, arg, arg2);
  }
  iterLines(arg, arg2) {
    let value;
    if (arg == null) value = this.iter();else {
      arg2 == null && (arg2 = this.lines + 1);
      let from = this.line(arg).from;
      value = this.iterRange(from, Math.max(from, arg2 == this.lines + 1 ? this.length : arg2 <= 1 ? 0 : this.line(arg2 - 1).to));
    }
    return new Class_nr(value);
  }
  toString() {
    return this.sliceString(0);
  }
  toJSON() {
    let list = [];
    return this.flatten(list), list;
  }
  constructor() {}
  static of(arg) {
    if (arg.length == 0) throw new RangeError("A document must have at least one line");
    return arg.length == 1 && !arg[0] ? Class_O.empty : arg.length <= 32 ? new Class_N(arg) : Class_ht.from(Class_N.split(arg, []));
  }
}

class Class_N extends Class_O {
  constructor(text, length = fn_zo(text)) {
    super(), this.text = text, this.length = length;
  }
  get lines() {
    return this.text.length;
  }
  get children() {
    return null;
  }
  lineInner(arg, arg2, arg3, arg4) {
    for (let count = 0;; count++) {
      let value = this.text[count],
        value2 = arg4 + value.length;
      if ((arg2 ? arg3 : value2) >= arg) return new Class_Ko(arg4, value2, arg3, value);
      arg4 = value2 + 1, arg3++;
    }
  }
  decompose(arg, arg2, arg3, arg4) {
    let value = arg <= 0 && arg2 >= this.length ? this : new Class_N(fn_en(this.text, arg, arg2), Math.min(arg2, this.length) - Math.max(0, arg));
    if (arg4 & 1) {
      let value2 = arg3.pop(),
        value3 = fn_Ye(value.text, value2.text.slice(), 0, value.length);
      if (value3.length <= 32) arg3.push(new Class_N(value3, value2.length + value.length));else {
        let value4 = value3.length >> 1;
        arg3.push(new Class_N(value3.slice(0, value4)), new Class_N(value3.slice(value4)));
      }
    } else arg3.push(value);
  }
  replace(arg, arg2, arg3) {
    if (!(arg3 instanceof Class_N)) return super.replace(arg, arg2, arg3);
    [arg, arg2] = fn_te(this, arg, arg2);
    let value = fn_Ye(this.text, fn_Ye(arg3.text, fn_en(this.text, 0, arg)), arg2),
      value2 = this.length + arg3.length - (arg2 - arg);
    return value.length <= 32 ? new Class_N(value, value2) : Class_ht.from(Class_N.split(value, []), value2);
  }
  sliceString(arg, arg2 = this.length, arg3 = `
`) {
    [arg, arg2] = fn_te(this, arg, arg2);
    let value = "";
    for (let count = 0, count2 = 0; count <= arg2 && count2 < this.text.length; count2++) {
      let value2 = this.text[count2],
        value3 = count + value2.length;
      count > arg && count2 && (value += arg3), arg < value3 && arg2 > count && (value += value2.slice(Math.max(0, arg - count), arg2 - count)), count = value3 + 1;
    }
    return value;
  }
  flatten(arg) {
    for (let item of this.text) arg.push(item);
  }
  scanIdentical() {
    return 0;
  }
  static split(arg, arg2) {
    let list = [],
      value = -1;
    for (let item of arg) list.push(item), value += item.length + 1, list.length == 32 && (arg2.push(new Class_N(list, value)), list = [], value = -1);
    return value > -1 && arg2.push(new Class_N(list, value)), arg2;
  }
}

class Class_ht extends Class_O {
  constructor(children, length) {
    super(), this.children = children, this.length = length, this.lines = 0;
    for (let item of children) this.lines += item.lines;
  }
  lineInner(arg, arg2, arg3, arg4) {
    for (let count = 0;; count++) {
      let value = this.children[count],
        value2 = arg4 + value.length,
        value3 = arg3 + value.lines - 1;
      if ((arg2 ? value3 : value2) >= arg) return value.lineInner(arg, arg2, arg3, arg4);
      arg4 = value2 + 1, arg3 = value3 + 1;
    }
  }
  decompose(arg, arg2, arg3, arg4) {
    for (let count = 0, count2 = 0; count2 <= arg2 && count < this.children.length; count++) {
      let value = this.children[count],
        value2 = count2 + value.length;
      if (arg <= value2 && arg2 >= count2) {
        let value3 = arg4 & ((count2 <= arg ? 1 : 0) | (value2 >= arg2 ? 2 : 0));
        count2 >= arg && value2 <= arg2 && !value3 ? arg3.push(value) : value.decompose(arg - count2, arg2 - count2, arg3, value3);
      }
      count2 = value2 + 1;
    }
  }
  replace(arg, arg2, arg3) {
    if ([arg, arg2] = fn_te(this, arg, arg2), arg3.lines < this.lines) for (let count = 0, count2 = 0; count < this.children.length; count++) {
      let value = this.children[count],
        value2 = count2 + value.length;
      if (arg >= count2 && arg2 <= value2) {
        let value3 = value.replace(arg - count2, arg2 - count2, arg3),
          value4 = this.lines - value.lines + value3.lines;
        if (value3.lines < value4 >> 4 && value3.lines > value4 >> 6) {
          let value5 = this.children.slice();
          return value5[count] = value3, new Class_ht(value5, this.length - (arg2 - arg) + arg3.length);
        }
        return super.replace(count2, value2, value3);
      }
      count2 = value2 + 1;
    }
    return super.replace(arg, arg2, arg3);
  }
  sliceString(arg, arg2 = this.length, arg3 = `
`) {
    [arg, arg2] = fn_te(this, arg, arg2);
    let value = "";
    for (let count = 0, count2 = 0; count < this.children.length && count2 <= arg2; count++) {
      let value2 = this.children[count],
        value3 = count2 + value2.length;
      count2 > arg && count && (value += arg3), arg < value3 && arg2 > count2 && (value += value2.sliceString(arg - count2, arg2 - count2, arg3)), count2 = value3 + 1;
    }
    return value;
  }
  flatten(arg) {
    for (let item of this.children) item.flatten(arg);
  }
  scanIdentical(arg, arg2) {
    if (!(arg instanceof Class_ht)) return 0;
    let count = 0,
      [value, value2, value3, value4] = arg2 > 0 ? [0, 0, this.children.length, arg.children.length] : [this.children.length - 1, arg.children.length - 1, -1, -1];
    for (;; value += arg2, value2 += arg2) {
      if (value == value3 || value2 == value4) return count;
      let value5 = this.children[value],
        value6 = arg.children[value2];
      if (value5 != value6) return count + value5.scanIdentical(value6, arg2);
      count += value5.length + 1;
    }
  }
  static from(arg, arg2 = arg.reduce((total, item) => total + item.length + 1, -1)) {
    let lines = 0;
    for (let item of arg) lines += item.lines;
    if (lines < 32) {
      let list3 = [];
      for (let item of arg) item.flatten(list3);
      return new Class_N(list3, arg2);
    }
    let value = Math.max(32, lines >> 5),
      value2 = value << 1,
      value3 = value >> 1,
      list = [],
      lines2 = 0,
      value4 = -1,
      list2 = [];
    function fn(arg3) {
      let value5;
      if (arg3.lines > value2 && arg3 instanceof Class_ht) for (let item of arg3.children) fn(item);else arg3.lines > value3 && (lines2 > value3 || !lines2) ? (fn2(), list.push(arg3)) : arg3 instanceof Class_N && lines2 && (value5 = list2[list2.length - 1]) instanceof Class_N && arg3.lines + value5.lines <= 32 ? (lines2 += arg3.lines, value4 += arg3.length + 1, list2[list2.length - 1] = new Class_N(value5.text.concat(arg3.text), value5.length + 1 + arg3.length)) : (lines2 + arg3.lines > value && fn2(), lines2 += arg3.lines, value4 += arg3.length + 1, list2.push(arg3));
    }
    function fn2() {
      lines2 != 0 && (list.push(list2.length == 1 ? list2[0] : Class_ht.from(list2, value4)), value4 = -1, lines2 = list2.length = 0);
    }
    for (let item of arg) fn(item);
    return fn2(), list.length == 1 ? list[0] : new Class_ht(list, arg2);
  }
}

Class_O.empty = new Class_N([""], 0);

function fn_zo(arg) {
  let value = -1;
  for (let item of arg) value += item.length + 1;
  return value;
}

function fn_Ye(arg, arg2, arg3 = 0, arg4 = 1e9) {
  for (let count = 0, count2 = 0, value = !0; count2 < arg.length && count <= arg4; count2++) {
    let value2 = arg[count2],
      value3 = count + value2.length;
    value3 >= arg3 && (value3 > arg4 && (value2 = value2.slice(0, arg4 - count)), count < arg3 && (value2 = value2.slice(arg3 - count)), value ? (arg2[arg2.length - 1] += value2, value = !1) : arg2.push(value2)), count = value3 + 1;
  }
  return arg2;
}

function fn_en(arg, arg2, arg3) {
  return fn_Ye(arg, [""], arg2, arg3);
}

class Class_be {
  constructor(arg, dir = 1) {
    this.dir = dir, this.done = !1, this.lineBreak = !1, this.value = "", this.nodes = [arg], this.offsets = [dir > 0 ? 1 : (arg instanceof Class_N ? arg.text.length : arg.children.length) << 1];
  }
  nextInner(length, arg) {
    for (this.done = this.lineBreak = !1;;) {
      let value = this.nodes.length - 1,
        value2 = this.nodes[value],
        value3 = this.offsets[value],
        value4 = value3 >> 1,
        value5 = value2 instanceof Class_N ? value2.text.length : value2.children.length;
      if (value4 == (arg > 0 ? value5 : 0)) {
        if (value == 0) return this.done = !0, this.value = "", this;
        arg > 0 && this.offsets[value - 1]++, this.nodes.pop(), this.offsets.pop();
      } else if ((value3 & 1) == (arg > 0 ? 0 : 1)) {
        if (this.offsets[value] += arg, length == 0) return this.lineBreak = !0, this.value = `
`, this;
        length--;
      } else if (value2 instanceof Class_N) {
        let value6 = value2.text[value4 + (arg < 0 ? -1 : 0)];
        if (this.offsets[value] += arg, value6.length > Math.max(0, length)) return this.value = length == 0 ? value6 : arg > 0 ? value6.slice(length) : value6.slice(0, value6.length - length), this;
        length -= value6.length;
      } else {
        let value6 = value2.children[value4 + (arg < 0 ? -1 : 0)];
        length > value6.length ? (length -= value6.length, this.offsets[value] += arg) : (arg < 0 && this.offsets[value]--, this.nodes.push(value6), this.offsets.push(arg > 0 ? 1 : (value6 instanceof Class_N ? value6.text.length : value6.children.length) << 1));
      }
    }
  }
  next(length = 0) {
    return length < 0 && (this.nextInner(-length, -this.dir), length = this.value.length), this.nextInner(length, this.dir);
  }
}

class Class_sr {
  constructor(arg, arg2, arg3) {
    this.value = "", this.done = !1, this.cursor = new Class_be(arg, arg2 > arg3 ? -1 : 1), this.pos = arg2 > arg3 ? arg.length : 0, this.from = Math.min(arg2, arg3), this.to = Math.max(arg2, arg3);
  }
  nextInner(arg, arg2) {
    if (arg2 < 0 ? this.pos <= this.from : this.pos >= this.to) return this.value = "", this.done = !0, this;
    arg += Math.max(0, arg2 < 0 ? this.pos - this.to : this.from - this.pos);
    let value = arg2 < 0 ? this.pos - this.from : this.to - this.pos;
    arg > value && (arg = value), value -= arg;
    let {
      value: value2
    } = this.cursor.next(arg);
    return this.pos += (value2.length + arg) * arg2, this.value = value2.length <= value ? value2 : arg2 < 0 ? value2.slice(value2.length - value) : value2.slice(0, value), this.done = !this.value, this;
  }
  next(arg = 0) {
    return arg < 0 ? arg = Math.max(arg, this.from - this.pos) : arg > 0 && (arg = Math.min(arg, this.to - this.pos)), this.nextInner(arg, this.cursor.dir);
  }
  get lineBreak() {
    return this.cursor.lineBreak && this.value != "";
  }
}

class Class_nr {
  constructor(inner) {
    this.inner = inner, this.afterBreak = !0, this.value = "", this.done = !1;
  }
  next(arg = 0) {
    let {
      done,
      lineBreak,
      value
    } = this.inner.next(arg);
    return done && this.afterBreak ? (this.value = "", this.afterBreak = !1) : done ? (this.done = !0, this.value = "") : lineBreak ? this.afterBreak ? this.value = "" : (this.afterBreak = !0, this.next()) : (this.value = value, this.afterBreak = !1), this;
  }
  get lineBreak() {
    return !1;
  }
}

typeof Symbol < "u" && (Class_O.prototype[Symbol.iterator] = function () {
  return this.iter();
}, Class_be.prototype[Symbol.iterator] = Class_sr.prototype[Symbol.iterator] = Class_nr.prototype[Symbol.iterator] = function () {
  return this;
});

class Class_Ko {
  constructor(from, to, number, text) {
    this.from = from, this.to = to, this.number = number, this.text = text;
  }
  get length() {
    return this.to - this.from;
  }
}

function fn_te(arg, arg2, arg3) {
  return arg2 = Math.max(0, Math.min(arg.length, arg2)), [arg2, Math.max(arg2, Math.min(arg.length, arg3))];
}

export function fn_it(arg, arg2, arg3 = !0, arg4 = !0) {
  return fn_Fo(arg, arg2, arg3, arg4);
}

function fn_qo(arg) {
  return arg >= 56320 && arg < 57344;
}

function fn_So(arg) {
  return arg >= 55296 && arg < 56320;
}

function fn_jo(arg, arg2) {
  let value = arg.charCodeAt(arg2);
  if (!fn_So(value) || arg2 + 1 == arg.length) return value;
  let value2 = arg.charCodeAt(arg2 + 1);
  return fn_qo(value2) ? (value - 55296 << 10) + (value2 - 56320) + 65536 : value;
}

function fn_Go(arg) {
  return arg < 65536 ? 1 : 2;
}

const const_Ui = /\r\n?|\n/;

export var const_Z = function (arg) {
  return arg[arg.Simple = 0] = "Simple", arg[arg.TrackDel = 1] = "TrackDel", arg[arg.TrackBefore = 2] = "TrackBefore", arg[arg.TrackAfter = 3] = "TrackAfter", arg;
}(const_Z || (const_Z = {}));

export class Class_xt {
  constructor(sections) {
    this.sections = sections;
  }
  get length() {
    let count = 0;
    for (let count2 = 0; count2 < this.sections.length; count2 += 2) count += this.sections[count2];
    return count;
  }
  get newLength() {
    let count = 0;
    for (let count2 = 0; count2 < this.sections.length; count2 += 2) {
      let value = this.sections[count2 + 1];
      count += value < 0 ? this.sections[count2] : value;
    }
    return count;
  }
  get empty() {
    return this.sections.length == 0 || this.sections.length == 2 && this.sections[1] < 0;
  }
  iterGaps(arg) {
    for (let count = 0, count2 = 0, count3 = 0; count < this.sections.length;) {
      let value = this.sections[count++],
        value2 = this.sections[count++];
      value2 < 0 ? (arg(count2, count3, value), count3 += value) : count3 += value2, count2 += value;
    }
  }
  iterChangedRanges(arg, arg2 = !1) {
    fn_Yi(this, arg, arg2);
  }
  get invertedDesc() {
    let list = [];
    for (let count = 0; count < this.sections.length;) {
      let value = this.sections[count++],
        value2 = this.sections[count++];
      value2 < 0 ? list.push(value, value2) : list.push(value2, value);
    }
    return new Class_xt(list);
  }
  composeDesc(arg) {
    return this.empty ? arg : arg.empty ? this : fn_rr(this, arg);
  }
  mapDesc(arg, arg2 = !1) {
    return arg.empty ? this : fn_Xi(this, arg, arg2);
  }
  mapPos(arg, arg2 = -1, arg3 = const_Z.Simple) {
    let count = 0,
      count2 = 0;
    for (let count3 = 0; count3 < this.sections.length;) {
      let value = this.sections[count3++],
        value2 = this.sections[count3++],
        value3 = count + value;
      if (value2 < 0) {
        if (value3 > arg) return count2 + (arg - count);
        count2 += value;
      } else {
        if (arg3 != const_Z.Simple && value3 >= arg && (arg3 == const_Z.TrackDel && count < arg && value3 > arg || arg3 == const_Z.TrackBefore && count < arg || arg3 == const_Z.TrackAfter && value3 > arg)) return null;
        if (value3 > arg || value3 == arg && arg2 < 0 && !value) return arg == count || arg2 < 0 ? count2 : count2 + value2;
        count2 += value2;
      }
      count = value3;
    }
    if (arg > count) throw new RangeError(`Position ${arg} is out of range for changeset of length ${count}`);
    return count2;
  }
  touchesRange(arg, arg2 = arg) {
    for (let count = 0, count2 = 0; count < this.sections.length && count2 <= arg2;) {
      let value = this.sections[count++],
        value2 = this.sections[count++],
        value3 = count2 + value;
      if (value2 >= 0 && count2 <= arg2 && value3 >= arg) return count2 < arg && value3 > arg2 ? "cover" : !0;
      count2 = value3;
    }
    return !1;
  }
  toString() {
    let value = "";
    for (let count = 0; count < this.sections.length;) {
      let value2 = this.sections[count++],
        value3 = this.sections[count++];
      value += (value ? " " : "") + value2 + (value3 >= 0 ? ":" + value3 : "");
    }
    return value;
  }
  toJSON() {
    return this.sections;
  }
  static fromJSON(arg) {
    if (!Array.isArray(arg) || arg.length % 2 || arg.some(item => typeof item != "number")) throw new RangeError("Invalid JSON representation of ChangeDesc");
    return new Class_xt(arg);
  }
  static create(arg) {
    return new Class_xt(arg);
  }
}

export class Class_F extends Class_xt {
  constructor(arg, inserted) {
    super(arg), this.inserted = inserted;
  }
  apply(arg) {
    if (this.length != arg.length) throw new RangeError("Applying change set to a document with the wrong length");
    return fn_Yi(this, (arg2, arg3, arg4, arg5, arg6) => arg = arg.replace(arg4, arg4 + (arg3 - arg2), arg6), !1), arg;
  }
  mapDesc(arg, arg2 = !1) {
    return fn_Xi(this, arg, arg2, !0);
  }
  invert(arg) {
    let value = this.sections.slice(),
      list = [];
    for (let count = 0, count2 = 0; count < value.length; count += 2) {
      let value2 = value[count],
        value3 = value[count + 1];
      if (value3 >= 0) {
        value[count] = value3, value[count + 1] = value2;
        let value4 = count >> 1;
        for (; list.length < value4;) list.push(Class_O.empty);
        list.push(value2 ? arg.slice(count2, count2 + value2) : Class_O.empty);
      }
      count2 += value2;
    }
    return new Class_F(value, list);
  }
  compose(arg) {
    return this.empty ? arg : arg.empty ? this : fn_rr(this, arg, !0);
  }
  map(arg, arg2 = !1) {
    return arg.empty ? this : fn_Xi(this, arg, arg2, !0);
  }
  iterChanges(arg, arg2 = !1) {
    fn_Yi(this, arg, arg2);
  }
  get desc() {
    return Class_xt.create(this.sections);
  }
  filter(arg) {
    let list = [],
      list2 = [],
      list3 = [],
      value = new Class_Se(this);
    t: for (let count = 0, count2 = 0;;) {
      let value2 = count == arg.length ? 1e9 : arg[count++];
      for (; count2 < value2 || count2 == value2 && value.len == 0;) {
        if (value.done) break t;
        let value4 = Math.min(value.len, value2 - count2);
        fn_S(list3, value4, -1);
        let value5 = value.ins == -1 ? -1 : value.off == 0 ? value.ins : 0;
        fn_S(list, value4, value5), value5 > 0 && fn_Mt(list2, list, value.text), value.forward(value4), count2 += value4;
      }
      let value3 = arg[count++];
      for (; count2 < value3;) {
        if (value.done) break t;
        let value4 = Math.min(value.len, value3 - count2);
        fn_S(list, value4, -1), fn_S(list3, value4, value.ins == -1 ? -1 : value.off == 0 ? value.ins : 0), value.forward(value4), count2 += value4;
      }
    }
    return {
      changes: new Class_F(list, list2),
      filtered: Class_xt.create(list3)
    };
  }
  toJSON() {
    let list = [];
    for (let count = 0; count < this.sections.length; count += 2) {
      let value = this.sections[count],
        value2 = this.sections[count + 1];
      value2 < 0 ? list.push(value) : value2 == 0 ? list.push([value]) : list.push([value].concat(this.inserted[count >> 1].toJSON()));
    }
    return list;
  }
  static of(arg, arg2, arg3) {
    let list = [],
      list2 = [],
      count = 0,
      value = null;
    function fn(arg4 = !1) {
      if (!arg4 && !list.length) return;
      count < arg2 && fn_S(list, arg2 - count, -1);
      let value2 = new Class_F(list, list2);
      value = value ? value.compose(value2.map(value)) : value2, list = [], list2 = [], count = 0;
    }
    function fn2(arg4) {
      if (Array.isArray(arg4)) for (let item of arg4) fn2(item);else if (arg4 instanceof Class_F) {
        if (arg4.length != arg2) throw new RangeError(`Mismatched change set length (got ${arg4.length}, expected ${arg2})`);
        fn(), value = value ? value.compose(arg4.map(value)) : arg4;
      } else {
        let {
          from,
          to = from,
          insert
        } = arg4;
        if (from > to || from < 0 || to > arg2) throw new RangeError(`Invalid change range ${from} to ${to} (in doc of length ${arg2})`);
        let value2 = insert ? typeof insert == "string" ? Class_O.of(insert.split(arg3 || const_Ui)) : insert : Class_O.empty,
          length = value2.length;
        if (from == to && length == 0) return;
        from < count && fn(), from > count && fn_S(list, from - count, -1), fn_S(list, to - from, length), fn_Mt(list2, list, value2), count = to;
      }
    }
    return fn2(arg), fn(!value), value;
  }
  static empty(arg) {
    return new Class_F(arg ? [arg, -1] : [], []);
  }
  static fromJSON(arg) {
    if (!Array.isArray(arg)) throw new RangeError("Invalid JSON representation of ChangeSet");
    let list = [],
      list2 = [];
    for (let count = 0; count < arg.length; count++) {
      let value = arg[count];
      if (typeof value == "number") list.push(value, -1);else {
        if (!Array.isArray(value) || typeof value[0] != "number" || value.some((item, index) => index && typeof item != "string")) throw new RangeError("Invalid JSON representation of ChangeSet");
        if (value.length == 1) list.push(value[0], 0);else {
          for (; list2.length < count;) list2.push(Class_O.empty);
          list2[count] = Class_O.of(value.slice(1)), list.push(value[0], list2[count].length);
        }
      }
    }
    return new Class_F(list, list2);
  }
  static createSet(arg, arg2) {
    return new Class_F(arg, arg2);
  }
}

function fn_S(arg, arg2, arg3, arg4 = !1) {
  if (arg2 == 0 && arg3 <= 0) return;
  let value = arg.length - 2;
  value >= 0 && arg3 <= 0 && arg3 == arg[value + 1] ? arg[value] += arg2 : value >= 0 && arg2 == 0 && arg[value] == 0 ? arg[value + 1] += arg3 : arg4 ? (arg[value] += arg2, arg[value + 1] += arg3) : arg.push(arg2, arg3);
}

function fn_Mt(arg, arg2, arg3) {
  if (arg3.length == 0) return;
  let value = arg2.length - 2 >> 1;
  if (value < arg.length) arg[arg.length - 1] = arg[arg.length - 1].append(arg3);else {
    for (; arg.length < value;) arg.push(Class_O.empty);
    arg.push(arg3);
  }
}

function fn_Yi(arg, arg2, arg3) {
  let inserted = arg.inserted;
  for (let count = 0, count2 = 0, count3 = 0; count3 < arg.sections.length;) {
    let value = arg.sections[count3++],
      value2 = arg.sections[count3++];
    if (value2 < 0) count += value, count2 += value;else {
      let value3 = count,
        value4 = count2,
        empty = Class_O.empty;
      for (; value3 += value, value4 += value2, value2 && inserted && (empty = empty.append(inserted[count3 - 2 >> 1])), !(arg3 || count3 == arg.sections.length || arg.sections[count3 + 1] < 0);) value = arg.sections[count3++], value2 = arg.sections[count3++];
      arg2(count, value3, count2, value4, empty), count = value3, count2 = value4;
    }
  }
}

function fn_Xi(arg, arg2, arg3, arg4 = !1) {
  let list = [],
    value = arg4 ? [] : null,
    value2 = new Class_Se(arg),
    value3 = new Class_Se(arg2);
  for (let value4 = -1;;) {
    if (value2.done && value3.len || value3.done && value2.len) throw new Error("Mismatched change set lengths");
    if (value2.ins == -1 && value3.ins == -1) {
      let value5 = Math.min(value2.len, value3.len);
      fn_S(list, value5, -1), value2.forward(value5), value3.forward(value5);
    } else if (value3.ins >= 0 && (value2.ins < 0 || value4 == value2.i || value2.off == 0 && (value3.len < value2.len || value3.len == value2.len && !arg3))) {
      let len = value3.len;
      for (fn_S(list, value3.ins, -1); len;) {
        let value5 = Math.min(value2.len, len);
        value2.ins >= 0 && value4 < value2.i && value2.len <= value5 && (fn_S(list, 0, value2.ins), value && fn_Mt(value, list, value2.text), value4 = value2.i), value2.forward(value5), len -= value5;
      }
      value3.next();
    } else if (value2.ins >= 0) {
      let count = 0,
        len = value2.len;
      for (; len;) if (value3.ins == -1) {
        let value5 = Math.min(len, value3.len);
        count += value5, len -= value5, value3.forward(value5);
      } else if (value3.ins == 0 && value3.len < len) len -= value3.len, value3.next();else break;
      fn_S(list, count, value4 < value2.i ? value2.ins : 0), value && value4 < value2.i && fn_Mt(value, list, value2.text), value4 = value2.i, value2.forward(value2.len - len);
    } else {
      if (value2.done && value3.done) return value ? Class_F.createSet(list, value) : Class_xt.create(list);
      throw new Error("Mismatched change set lengths");
    }
  }
}

function fn_rr(arg, arg2, arg3 = !1) {
  let list = [],
    value = arg3 ? [] : null,
    value2 = new Class_Se(arg),
    value3 = new Class_Se(arg2);
  for (let value4 = !1;;) {
    if (value2.done && value3.done) return value ? Class_F.createSet(list, value) : Class_xt.create(list);
    if (value2.ins == 0) fn_S(list, value2.len, 0, value4), value2.next();else if (value3.len == 0 && !value3.done) fn_S(list, 0, value3.ins, value4), value && fn_Mt(value, list, value3.text), value3.next();else {
      if (value2.done || value3.done) throw new Error("Mismatched change set lengths");
      {
        let value5 = Math.min(value2.len2, value3.len),
          length = list.length;
        if (value2.ins == -1) {
          let value6 = value3.ins == -1 ? -1 : value3.off ? 0 : value3.ins;
          fn_S(list, value5, value6, value4), value && value6 && fn_Mt(value, list, value3.text);
        } else value3.ins == -1 ? (fn_S(list, value2.off ? 0 : value2.len, value5, value4), value && fn_Mt(value, list, value2.textBit(value5))) : (fn_S(list, value2.off ? 0 : value2.len, value3.off ? 0 : value3.ins, value4), value && !value3.off && fn_Mt(value, list, value3.text));
        value4 = (value2.ins > value5 || value3.ins >= 0 && value3.len > value5) && (value4 || list.length > length), value2.forward2(value5), value3.forward(value5);
      }
    }
  }
}

class Class_Se {
  constructor(set2) {
    this.set = set2, this.i = 0, this.next();
  }
  next() {
    let {
      sections
    } = this.set;
    this.i < sections.length ? (this.len = sections[this.i++], this.ins = sections[this.i++]) : (this.len = 0, this.ins = -2), this.off = 0;
  }
  get done() {
    return this.ins == -2;
  }
  get len2() {
    return this.ins < 0 ? this.len : this.ins;
  }
  get text() {
    let {
        inserted
      } = this.set,
      value = this.i - 2 >> 1;
    return value >= inserted.length ? Class_O.empty : inserted[value];
  }
  textBit(arg) {
    let {
        inserted
      } = this.set,
      value = this.i - 2 >> 1;
    return value >= inserted.length && !arg ? Class_O.empty : inserted[value].slice(this.off, arg == null ? void 0 : this.off + arg);
  }
  forward(len) {
    len == this.len ? this.next() : (this.len -= len, this.off += len);
  }
  forward2(ins) {
    this.ins == -1 ? this.forward(ins) : ins == this.ins ? this.next() : (this.ins -= ins, this.off += ins);
  }
}

class Class_Ct {
  constructor(from, to, flags, goalColumn) {
    this.from = from, this.to = to, this.flags = flags, this.goalColumn = goalColumn;
  }
  get anchor() {
    return this.flags & 32 ? this.to : this.from;
  }
  get head() {
    return this.flags & 32 ? this.from : this.to;
  }
  get empty() {
    return this.from == this.to;
  }
  get assoc() {
    return this.flags & 8 ? -1 : this.flags & 16 ? 1 : 0;
  }
  get undirectional() {
    return (this.flags & 64) > 0;
  }
  get bidiLevel() {
    let value = this.flags & 7;
    return value == 7 ? null : value;
  }
  map(arg, arg2 = -1) {
    let value, value2;
    return this.empty ? value = value2 = arg.mapPos(this.from, arg2) : (value = arg.mapPos(this.from, 1), value2 = arg.mapPos(this.to, -1)), value == this.from && value2 == this.to ? this : new Class_Ct(value, value2, this.flags, this.goalColumn);
  }
  extend(arg, arg2 = arg, arg3 = 0) {
    if (arg <= this.anchor && arg2 >= this.anchor) return Class_w.range(arg, arg2, void 0, void 0, arg3);
    let value = Math.abs(arg - this.anchor) > Math.abs(arg2 - this.anchor) ? arg : arg2;
    return Class_w.range(this.anchor, value, void 0, void 0, arg3);
  }
  eq(arg, arg2 = !1) {
    return this.anchor == arg.anchor && this.head == arg.head && this.goalColumn == arg.goalColumn && (!arg2 || !this.empty || this.assoc == arg.assoc);
  }
  toJSON() {
    return {
      anchor: this.anchor,
      head: this.head
    };
  }
  static fromJSON(arg) {
    if (!arg || typeof arg.anchor != "number" || typeof arg.head != "number") throw new RangeError("Invalid JSON representation for SelectionRange");
    return Class_w.range(arg.anchor, arg.head);
  }
  static create(arg, arg2, arg3, arg4) {
    return new Class_Ct(arg, arg2, arg3, arg4);
  }
}

export class Class_w {
  constructor(ranges, mainIndex) {
    this.ranges = ranges, this.mainIndex = mainIndex;
  }
  map(arg, arg2 = -1) {
    return arg.empty ? this : Class_w.create(this.ranges.map(range => range.map(arg, arg2)), this.mainIndex);
  }
  eq(arg, arg2 = !1) {
    if (this.ranges.length != arg.ranges.length || this.mainIndex != arg.mainIndex) return !1;
    for (let count = 0; count < this.ranges.length; count++) if (!this.ranges[count].eq(arg.ranges[count], arg2)) return !1;
    return !0;
  }
  get main() {
    return this.ranges[this.mainIndex];
  }
  asSingle() {
    return this.ranges.length == 1 ? this : new Class_w([this.main], 0);
  }
  addRange(arg, arg2 = !0) {
    return Class_w.create([arg].concat(this.ranges), arg2 ? 0 : this.mainIndex + 1);
  }
  replaceRange(arg, arg2 = this.mainIndex) {
    let value = this.ranges.slice();
    return value[arg2] = arg, Class_w.create(value, this.mainIndex);
  }
  toJSON() {
    return {
      ranges: this.ranges.map(range => range.toJSON()),
      main: this.mainIndex
    };
  }
  static fromJSON(arg) {
    if (!arg || !Array.isArray(arg.ranges) || typeof arg.main != "number" || arg.main >= arg.ranges.length) throw new RangeError("Invalid JSON representation for EditorSelection");
    return new Class_w(arg.ranges.map(range => Class_Ct.fromJSON(range)), arg.main);
  }
  static single(arg, arg2 = arg) {
    return new Class_w([Class_w.range(arg, arg2)], 0);
  }
  static create(arg, arg2 = 0) {
    if (arg.length == 0) throw new RangeError("A selection needs at least one range");
    for (let to = 0, count = 0; count < arg.length; count++) {
      let value = arg[count];
      if (value.empty ? value.from <= to : value.from < to) return Class_w.normalized(arg.slice(), arg2);
      to = value.to;
    }
    return new Class_w(arg, arg2);
  }
  static cursor(arg, arg2 = 0, arg3, arg4) {
    return Class_Ct.create(arg, arg, (arg2 == 0 ? 0 : arg2 < 0 ? 8 : 16) | (arg3 == null ? 7 : Math.min(6, arg3)), arg4);
  }
  static range(arg, arg2, arg3, arg4, arg5) {
    let value = arg4 == null ? 7 : Math.min(6, arg4);
    return !arg5 && arg != arg2 && (arg5 = arg2 < arg ? 1 : -1), arg5 && (value |= arg5 < 0 ? 8 : 16), arg2 < arg ? Class_Ct.create(arg2, arg, value | 32, arg3) : Class_Ct.create(arg, arg2, value, arg3);
  }
  static undirectionalRange(arg, arg2) {
    return Class_Ct.create(arg, arg2, 64, void 0);
  }
  static normalized(arg, arg2 = 0) {
    let value = arg[arg2];
    arg.sort((value2, value3) => value2.from - value3.from), arg2 = arg.indexOf(value);
    for (let count = 1; count < arg.length; count++) {
      let value2 = arg[count],
        value3 = arg[count - 1];
      if (value2.empty ? value2.from <= value3.to : value2.from < value3.to) {
        let from = value3.from,
          value4 = Math.max(value2.to, value3.to);
        count <= arg2 && arg2--, arg.splice(--count, 2, value2.anchor > value2.head ? Class_w.range(value4, from) : Class_w.range(from, value4));
      }
    }
    return new Class_w(arg, arg2);
  }
}

function fn_or(arg, arg2) {
  for (let range of arg.ranges) if (range.to > arg2) throw new RangeError("Selection points outside of document");
}

let const_Ps = 0;

export class Class_y {
  constructor(combine, compareInput, compare, isStatic, arg) {
    this.combine = combine, this.compareInput = compareInput, this.compare = compare, this.isStatic = isStatic, this.id = const_Ps++, this.default = combine([]), this.extensions = typeof arg == "function" ? arg(this) : arg;
  }
  get reader() {
    return this;
  }
  static define(arg = {}) {
    return new Class_y(arg.combine || (arg2 => arg2), arg.compareInput || ((arg2, arg3) => arg2 === arg3), arg.compare || (arg.combine ? (arg2, arg3) => arg2 === arg3 : fn_Rs), !!arg.static, arg.enables);
  }
  of(arg) {
    return new Class_Xe([], this, 0, arg);
  }
  compute(arg, arg2) {
    if (this.isStatic) throw new Error("Can't compute a static facet");
    return new Class_Xe(arg, this, 1, arg2);
  }
  computeN(arg, arg2) {
    if (this.isStatic) throw new Error("Can't compute a static facet");
    return new Class_Xe(arg, this, 2, arg2);
  }
  from(arg, arg2) {
    return arg2 || (arg2 = arg3 => arg3), this.compute([arg], arg3 => arg2(arg3.field(arg)));
  }
}

function fn_Rs(arg, arg2) {
  return arg == arg2 || arg.length == arg2.length && arg.every((item, index) => item === arg2[index]);
}

class Class_Xe {
  constructor(dependencies, facet, type, value) {
    this.dependencies = dependencies, this.facet = facet, this.type = type, this.value = value, this.id = const_Ps++;
  }
  dynamicSlot(arg) {
    var value;
    let value2 = this.value,
      compareInput = this.facet.compareInput,
      id = this.id,
      value3 = arg[id] >> 1,
      value4 = this.type == 2,
      value5 = !1,
      value6 = !1,
      list = [];
    for (let dependency of this.dependencies) dependency == "doc" ? value5 = !0 : dependency == "selection" ? value6 = !0 : (((value = arg[dependency.id]) !== null && value !== void 0 ? value : 1) & 1) == 0 && list.push(arg[dependency.id]);
    return {
      create(arg2) {
        return arg2.values[value3] = value2(arg2), 1;
      },
      update(arg2, arg3) {
        if (value5 && arg3.docChanged || value6 && (arg3.docChanged || arg3.selection) || fn_Ji(arg2, list)) {
          let value7 = value2(arg2);
          if (value4 ? !fn_sn(value7, arg2.values[value3], compareInput) : !compareInput(value7, arg2.values[value3])) return arg2.values[value3] = value7, 1;
        }
        return 0;
      },
      reconfigure: (arg2, arg3) => {
        let value7,
          value8 = arg3.config.address[id];
        if (value8 != null) {
          let value9 = fn_ni(arg3, value8);
          if (this.dependencies.every(dependency => dependency instanceof Class_y ? arg3.facet(dependency) === arg2.facet(dependency) : dependency instanceof Class_zt ? arg3.field(dependency, !1) == arg2.field(dependency, !1) : !0) || (value4 ? fn_sn(value7 = value2(arg2), value9, compareInput) : compareInput(value7 = value2(arg2), value9))) return arg2.values[value3] = value9, 0;
        } else value7 = value2(arg2);
        return arg2.values[value3] = value7, 1;
      }
    };
  }
  get extension() {
    return this;
  }
}

function fn_sn(arg, arg2, arg3) {
  if (arg.length != arg2.length) return !1;
  for (let count = 0; count < arg.length; count++) if (!arg3(arg[count], arg2[count])) return !1;
  return !0;
}

function fn_Ji(arg, arg2) {
  let value = !1;
  for (let item of arg2) fn_we(arg, item) & 1 && (value = !0);
  return value;
}

function fn_Uo(arg, arg2, arg3) {
  let value = arg3.map(item => arg[item.id]),
    value2 = arg3.map(item => item.type),
    value3 = value.filter(item => !(item & 1)),
    value4 = arg[arg2.id] >> 1;
  function fn(arg4) {
    let list = [];
    for (let count = 0; count < value.length; count++) {
      let value5 = fn_ni(arg4, value[count]);
      if (value2[count] == 2) for (let item of value5) list.push(item);else list.push(value5);
    }
    return arg2.combine(list);
  }
  return {
    create(arg4) {
      for (let item of value) fn_we(arg4, item);
      return arg4.values[value4] = fn(arg4), 1;
    },
    update(arg4, arg5) {
      if (!fn_Ji(arg4, value3)) return 0;
      let value5 = fn(arg4);
      return arg2.compare(value5, arg4.values[value4]) ? 0 : (arg4.values[value4] = value5, 1);
    },
    reconfigure(arg4, arg5) {
      let value5 = fn_Ji(arg4, value),
        value6 = arg5.config.facets[arg2.id],
        value7 = arg5.facet(arg2);
      if (value6 && !value5 && fn_Rs(arg3, value6)) return arg4.values[value4] = value7, 0;
      let value8 = fn(arg4);
      return arg2.compare(value8, value7) ? (arg4.values[value4] = value7, 0) : (arg4.values[value4] = value8, 1);
    }
  };
}

const const_Ie = Class_y.define({
  static: !0
});

export class Class_zt {
  constructor(id, createF, updateF, compareF, spec) {
    this.id = id, this.createF = createF, this.updateF = updateF, this.compareF = compareF, this.spec = spec, this.provides = void 0;
  }
  static define(arg) {
    let value = new Class_zt(const_Ps++, arg.create, arg.update, arg.compare || ((arg2, arg3) => arg2 === arg3), arg);
    return arg.provide && (value.provides = arg.provide(value)), value;
  }
  create(arg) {
    return (arg.facet(const_Ie).find(item => item.field == this)?.create || this.createF)(arg);
  }
  slot(arg) {
    let value = arg[this.id] >> 1;
    return {
      create: arg2 => (arg2.values[value] = this.create(arg2), 1),
      update: (arg2, arg3) => {
        let value2 = arg2.values[value],
          value3 = this.updateF(value2, arg3);
        return this.compareF(value2, value3) ? 0 : (arg2.values[value] = value3, 1);
      },
      reconfigure: (arg2, arg3) => {
        let value2 = arg2.facet(const_Ie),
          value3 = arg3.facet(const_Ie),
          value4;
        return (value4 = value2.find(item => item.field == this)) && value4 != value3.find(item => item.field == this) ? (arg2.values[value] = value4.create(arg2), 1) : arg3.config.address[this.id] != null ? (arg2.values[value] = arg3.field(this), 0) : (arg2.values[value] = this.create(arg2), 1);
      }
    };
  }
  init(create) {
    return [this, const_Ie.of({
      field: this,
      create
    })];
  }
  get extension() {
    return this;
  }
}

const const_Et = {
  lowest: 4,
  low: 3,
  default: 2,
  high: 1,
  highest: 0
};

function fn_ce(arg) {
  return arg2 => new Class_lr(arg2, arg);
}

export const const_mi = {
  highest: fn_ce(const_Et.highest),
  high: fn_ce(const_Et.high),
  default: fn_ce(const_Et.default),
  low: fn_ce(const_Et.low),
  lowest: fn_ce(const_Et.lowest)
};

class Class_lr {
  constructor(inner, prec) {
    this.inner = inner, this.prec = prec;
  }
  get extension() {
    return this;
  }
}

class Class_bi {
  of(arg) {
    return new Class_Qi(this, arg);
  }
  reconfigure(extension) {
    return Class_bi.reconfigure.of({
      compartment: this,
      extension
    });
  }
  get(arg) {
    return arg.config.compartments.get(this);
  }
}

class Class_Qi {
  constructor(compartment, inner) {
    this.compartment = compartment, this.inner = inner;
  }
  get extension() {
    return this;
  }
}

class Class_si {
  constructor(base, compartments, dynamicSlots, address, staticValues, facets) {
    for (this.base = base, this.compartments = compartments, this.dynamicSlots = dynamicSlots, this.address = address, this.staticValues = staticValues, this.facets = facets, this.statusTemplate = []; this.statusTemplate.length < dynamicSlots.length;) this.statusTemplate.push(0);
  }
  staticFacet(arg) {
    let value = this.address[arg.id];
    return value == null ? arg.default : this.staticValues[value >> 1];
  }
  static resolve(arg, arg2, arg3) {
    let list = [],
      value = Object.create(null),
      map2 = new Map();
    for (let item of fn_Yo(arg, arg2, map2)) item instanceof Class_zt ? list.push(item) : (value[item.facet.id] || (value[item.facet.id] = [])).push(item);
    let value2 = Object.create(null),
      list2 = [],
      list3 = [];
    for (let item of list) value2[item.id] = list3.length << 1, list3.push(arg4 => item.slot(arg4));
    let facets = arg3?.config.facets;
    for (let value4 in value) {
      let value5 = value[value4],
        facet = value5[0].facet,
        value6 = facets && facets[value4] || [];
      if (value5.every(item => item.type == 0)) {
        if (value2[facet.id] = list2.length << 1 | 1, fn_Rs(value6, value5)) list2.push(arg3.facet(facet));else {
          let value7 = facet.combine(value5.map(item => item.value));
          list2.push(arg3 && facet.compare(value7, arg3.facet(facet)) ? arg3.facet(facet) : value7);
        }
      } else {
        for (let item of value5) item.type == 0 ? (value2[item.id] = list2.length << 1 | 1, list2.push(item.value)) : (value2[item.id] = list3.length << 1, list3.push(arg4 => item.dynamicSlot(arg4)));
        value2[facet.id] = list3.length << 1, list3.push(arg4 => fn_Uo(arg4, facet, value5));
      }
    }
    let value3 = list3.map(item => item(value2));
    return new Class_si(arg, map2, value3, value2, list2, value);
  }
}

function fn_Yo(arg, arg2, arg3) {
  let list = [[], [], [], [], []],
    map2 = new Map();
  function fn(arg4, arg5) {
    let value = map2.get(arg4);
    if (value != null) {
      if (value <= arg5) return;
      let value2 = list[value].indexOf(arg4);
      value2 > -1 && list[value].splice(value2, 1), arg4 instanceof Class_Qi && arg3.delete(arg4.compartment);
    }
    if (map2.set(arg4, arg5), Array.isArray(arg4)) for (let item of arg4) fn(item, arg5);else if (arg4 instanceof Class_Qi) {
      if (arg3.has(arg4.compartment)) throw new RangeError("Duplicate use of compartment in extensions");
      let value2 = arg2.get(arg4.compartment) || arg4.inner;
      arg3.set(arg4.compartment, value2), fn(value2, arg5);
    } else if (arg4 instanceof Class_lr) fn(arg4.inner, arg4.prec);else if (arg4 instanceof Class_zt) list[arg5].push(arg4), arg4.provides && fn(arg4.provides, arg5);else if (arg4 instanceof Class_Xe) list[arg5].push(arg4), arg4.facet.extensions && fn(arg4.facet.extensions, const_Et.default);else {
      let extension = arg4.extension;
      if (!extension) throw new Error(`Unrecognized extension value in extension set (${arg4}).`);
      if (extension == arg4) throw new Error(`Unrecognized extension value in extension set (${arg4}). This sometimes happens because multiple instances of @codemirror/state are loaded, breaking instanceof checks.`);
      fn(extension, arg5);
    }
  }
  return fn(arg, const_Et.default), list.reduce((total, item) => total.concat(item));
}

function fn_we(arg, arg2) {
  if (arg2 & 1) return 2;
  let value = arg2 >> 1,
    value2 = arg.status[value];
  if (value2 == 4) throw new Error("Cyclic dependency between fields and/or facets");
  if (value2 & 2) return value2;
  arg.status[value] = 4;
  let value3 = arg.computeSlot(arg, arg.config.dynamicSlots[value]);
  return arg.status[value] = 2 | value3;
}

function fn_ni(arg, arg2) {
  return arg2 & 1 ? arg.config.staticValues[arg2 >> 1] : arg.values[arg2 >> 1];
}

const const_hr = Class_y.define();

const const_Zi = Class_y.define({
  combine: arg => arg.some(item => item),
  static: !0
});

const const_ar = Class_y.define({
  combine: arg => arg.length ? arg[0] : void 0,
  static: !0
});

const const_fr = Class_y.define();

const const_cr = Class_y.define();

const const_ur = Class_y.define();

const const_dr = Class_y.define({
  combine: arg => arg.length ? arg[0] : !1
});

export class Class_ae {
  constructor(type, value) {
    this.type = type, this.value = value;
  }
  static define() {
    return new Class_Xo();
  }
}

class Class_Xo {
  of(arg) {
    return new Class_ae(this, arg);
  }
}

class Class_Jo {
  constructor(map2) {
    this.map = map2;
  }
  of(arg) {
    return new Class_H(this, arg);
  }
}

export class Class_H {
  constructor(type, value) {
    this.type = type, this.value = value;
  }
  map(arg) {
    let value = this.type.map(this.value, arg);
    return value === void 0 ? void 0 : value == this.value ? this : new Class_H(this.type, value);
  }
  is(arg) {
    return this.type == arg;
  }
  static define(arg = {}) {
    return new Class_Jo(arg.map || (arg2 => arg2));
  }
  static mapEffects(arg, arg2) {
    if (!arg.length) return arg;
    let list = [];
    for (let item of arg) {
      let value = item.map(arg2);
      value && list.push(value);
    }
    return list;
  }
}

Class_H.reconfigure = Class_H.define(), Class_H.appendConfig = Class_H.define();

export class Class_j {
  constructor(startState, changes, selection, effects, annotations, scrollIntoView) {
    this.startState = startState, this.changes = changes, this.selection = selection, this.effects = effects, this.annotations = annotations, this.scrollIntoView = scrollIntoView, this._doc = null, this._state = null, selection && fn_or(selection, changes.newLength), annotations.some(annotation => annotation.type == Class_j.time) || (this.annotations = annotations.concat(Class_j.time.of(Date.now())));
  }
  static create(arg, arg2, arg3, arg4, arg5, arg6) {
    return new Class_j(arg, arg2, arg3, arg4, arg5, arg6);
  }
  get newDoc() {
    return this._doc || (this._doc = this.changes.apply(this.startState.doc));
  }
  get newSelection() {
    return this.selection || this.startState.selection.map(this.changes);
  }
  get state() {
    return this._state || this.startState.applyTransaction(this), this._state;
  }
  annotation(arg) {
    for (let annotation of this.annotations) if (annotation.type == arg) return annotation.value;
  }
  get docChanged() {
    return !this.changes.empty;
  }
  get reconfigured() {
    return this.startState.config != this.state.config;
  }
  isUserEvent(arg) {
    let value = this.annotation(Class_j.userEvent);
    return !!(value && (value == arg || value.length > arg.length && value.slice(0, arg.length) == arg && value[arg.length] == "."));
  }
}

Class_j.time = Class_ae.define(), Class_j.userEvent = Class_ae.define(), Class_j.addToHistory = Class_ae.define(), Class_j.remote = Class_ae.define();

function fn_Qo2(arg, arg2) {
  let list = [];
  for (let count = 0, count2 = 0;;) {
    let value, value2;
    if (count < arg.length && (count2 == arg2.length || arg2[count2] >= arg[count])) value = arg[count++], value2 = arg[count++];else if (count2 < arg2.length) value = arg2[count2++], value2 = arg2[count2++];else return list;
    !list.length || list[list.length - 1] < value ? list.push(value, value2) : list[list.length - 1] < value2 && (list[list.length - 1] = value2);
  }
}

function fn_pr(arg, arg2, arg3) {
  var selection;
  let changes, value, changes2;
  return arg3 ? (changes = arg2.changes, value = Class_F.empty(arg2.changes.length), changes2 = arg.changes.compose(arg2.changes)) : (changes = arg2.changes.map(arg.changes), value = arg.changes.mapDesc(arg2.changes, !0), changes2 = arg.changes.compose(changes)), {
    changes: changes2,
    selection: arg2.selection ? arg2.selection.map(value) : (selection = arg.selection) === null || selection === void 0 ? void 0 : selection.map(changes),
    effects: Class_H.mapEffects(arg.effects, changes).concat(Class_H.mapEffects(arg2.effects, value)),
    annotations: arg.annotations.length ? arg.annotations.concat(arg2.annotations) : arg2.annotations,
    scrollIntoView: arg.scrollIntoView || arg2.scrollIntoView
  };
}

function fn__i(arg, arg2, arg3) {
  let selection = arg2.selection,
    annotations = fn_Xt(arg2.annotations);
  return arg2.userEvent && (annotations = annotations.concat(Class_j.userEvent.of(arg2.userEvent))), {
    changes: arg2.changes instanceof Class_F ? arg2.changes : Class_F.of(arg2.changes || [], arg3, arg.facet(const_ar)),
    selection: selection && (selection instanceof Class_w ? selection : Class_w.single(selection.anchor, selection.head)),
    effects: fn_Xt(arg2.effects),
    annotations,
    scrollIntoView: !!arg2.scrollIntoView
  };
}

function fn_gr(arg, arg2, arg3) {
  let value = fn__i(arg, arg2.length ? arg2[0] : {}, arg.doc.length);
  arg2.length && arg2[0].filter === !1 && (arg3 = !1);
  for (let count = 1; count < arg2.length; count++) {
    arg2[count].filter === !1 && (arg3 = !1);
    let value3 = !!arg2[count].sequential;
    value = fn_pr(value, fn__i(arg, arg2[count], value3 ? value.changes.newLength : arg.doc.length), value3);
  }
  let value2 = Class_j.create(arg, value.changes, value.selection, value.effects, value.annotations, value.scrollIntoView);
  return fn__o(arg3 ? fn_Zo2(value2) : value2);
}

function fn_Zo2(arg) {
  let startState = arg.startState,
    value = !0;
  for (let item of startState.facet(const_fr)) {
    let value3 = item(arg);
    if (value3 === !1) {
      value = !1;
      break;
    }
    Array.isArray(value3) && (value = value === !0 ? value3 : fn_Qo2(value, value3));
  }
  if (value !== !0) {
    let changes, invertedDesc;
    if (value === !1) invertedDesc = arg.changes.invertedDesc, changes = Class_F.empty(startState.doc.length);else {
      let value3 = arg.changes.filter(value);
      changes = value3.changes, invertedDesc = value3.filtered.mapDesc(value3.changes).invertedDesc;
    }
    arg = Class_j.create(startState, changes, arg.selection && arg.selection.map(invertedDesc), Class_H.mapEffects(arg.effects, invertedDesc), arg.annotations, arg.scrollIntoView);
  }
  let value2 = startState.facet(const_cr);
  for (let value3 = value2.length - 1; value3 >= 0; value3--) {
    let value4 = value2[value3](arg);
    value4 instanceof Class_j ? arg = value4 : Array.isArray(value4) && value4.length == 1 && value4[0] instanceof Class_j ? arg = value4[0] : arg = fn_gr(startState, fn_Xt(value4), !1);
  }
  return arg;
}

function fn__o(arg) {
  let startState = arg.startState,
    value = startState.facet(const_ur),
    value2 = arg;
  for (let value3 = value.length - 1; value3 >= 0; value3--) {
    let value4 = value[value3](arg);
    value4 && Object.keys(value4).length && (value2 = fn_pr(value2, fn__i(startState, value4, arg.changes.newLength), !0));
  }
  return value2 == arg ? arg : Class_j.create(startState, arg.changes, arg.selection, value2.effects, value2.annotations, value2.scrollIntoView);
}

const const_tl = [];

function fn_Xt(arg) {
  return arg == null ? const_tl : Array.isArray(arg) ? arg : [arg];
}

var const_wt = function (arg) {
  return arg[arg.Word = 0] = "Word", arg[arg.Space = 1] = "Space", arg[arg.Other = 2] = "Other", arg;
}(const_wt || (const_wt = {}));

const const_el = /[\u00df\u0587\u0590-\u05f4\u0600-\u06ff\u3040-\u309f\u30a0-\u30ff\u3400-\u4db5\u4e00-\u9fcc\uac00-\ud7af]/;

let const_ts;

try {
  const_ts = new RegExp("[\\p{Alphabetic}\\p{Number}_]", "u");
} catch {}

function fn_il(arg) {
  if (const_ts) return const_ts.test(arg);
  for (let count = 0; count < arg.length; count++) {
    let value = arg[count];
    if (/\w/.test(value) || value > "\x80" && (value.toUpperCase() != value.toLowerCase() || const_el.test(value))) return !0;
  }
  return !1;
}

function fn_sl(arg) {
  return arg2 => {
    if (!/\S/.test(arg2)) return const_wt.Space;
    if (fn_il(arg2)) return const_wt.Word;
    for (let count = 0; count < arg.length; count++) if (arg2.indexOf(arg[count]) > -1) return const_wt.Word;
    return const_wt.Other;
  };
}

export class Class_P {
  constructor(config, doc, selection, values, computeSlot, arg) {
    this.config = config, this.doc = doc, this.selection = selection, this.values = values, this.status = config.statusTemplate.slice(), this.computeSlot = computeSlot, arg && (arg._state = this);
    for (let count = 0; count < this.config.dynamicSlots.length; count++) fn_we(this, count << 1);
    this.computeSlot = null;
  }
  field(arg, arg2 = !0) {
    let value = this.config.address[arg.id];
    if (value == null) {
      if (arg2) throw new RangeError("Field is not present in this state");
      return;
    }
    return fn_we(this, value), fn_ni(this, value);
  }
  update(...arg) {
    return fn_gr(this, arg, !0);
  }
  applyTransaction(arg) {
    let config = this.config,
      {
        base,
        compartments
      } = config;
    for (let effect of arg.effects) effect.is(Class_bi.reconfigure) ? (config && (compartments = new Map(), config.compartments.forEach((compartment, index) => compartments.set(index, compartment)), config = null), compartments.set(effect.value.compartment, effect.value.extension)) : effect.is(Class_H.reconfigure) ? (config = null, base = effect.value) : effect.is(Class_H.appendConfig) && (config = null, base = fn_Xt(base).concat(effect.value));
    let values;
    config ? values = arg.startState.values.slice() : (config = Class_si.resolve(base, compartments, this), values = new Class_P(config, this.doc, this.selection, config.dynamicSlots.map(() => null), (arg2, arg3) => arg3.reconfigure(arg2, this), null).values);
    let value = arg.startState.facet(const_Zi) ? arg.newSelection : arg.newSelection.asSingle();
    new Class_P(config, arg.newDoc, value, values, (arg2, arg3) => arg3.update(arg2, arg), arg);
  }
  replaceSelection(insert) {
    return typeof insert == "string" && (insert = this.toText(insert)), this.changeByRange(arg => ({
      changes: {
        from: arg.from,
        to: arg.to,
        insert
      },
      range: Class_w.cursor(arg.from + insert.length, -1)
    }));
  }
  changeByRange(arg) {
    let selection = this.selection,
      value = arg(selection.ranges[0]),
      changes = this.changes(value.changes),
      list = [value.range],
      effects = fn_Xt(value.effects);
    for (let count = 1; count < selection.ranges.length; count++) {
      let value2 = arg(selection.ranges[count]),
        value3 = this.changes(value2.changes),
        value4 = value3.map(changes);
      for (let count2 = 0; count2 < count; count2++) list[count2] = list[count2].map(value4);
      let value5 = changes.mapDesc(value3, !0);
      list.push(value2.range.map(value5)), changes = changes.compose(value4), effects = Class_H.mapEffects(effects, value4).concat(Class_H.mapEffects(fn_Xt(value2.effects), value5));
    }
    return {
      changes,
      selection: Class_w.create(list, selection.mainIndex),
      effects
    };
  }
  changes(arg = []) {
    return arg instanceof Class_F ? arg : Class_F.of(arg, this.doc.length, this.facet(Class_P.lineSeparator));
  }
  toText(arg) {
    return Class_O.of(arg.split(this.facet(Class_P.lineSeparator) || const_Ui));
  }
  sliceDoc(arg = 0, arg2 = this.doc.length) {
    return this.doc.sliceString(arg, arg2, this.lineBreak);
  }
  facet(arg) {
    let value = this.config.address[arg.id];
    return value == null ? arg.default : (fn_we(this, value), fn_ni(this, value));
  }
  toJSON(arg) {
    let value = {
      doc: this.sliceDoc(),
      selection: this.selection.toJSON()
    };
    if (arg) for (let value2 in arg) {
      let value3 = arg[value2];
      value3 instanceof Class_zt && this.config.address[value3.id] != null && (value[value2] = value3.spec.toJSON(this.field(arg[value2]), this));
    }
    return value;
  }
  static fromJSON(arg, arg2 = {}, arg3) {
    if (!arg || typeof arg.doc != "string") throw new RangeError("Invalid JSON representation for EditorState");
    let list = [];
    if (arg3) {
      for (let value in arg3) if (Object.prototype.hasOwnProperty.call(arg, value)) {
        let value2 = arg3[value],
          value3 = arg[value];
        list.push(value2.init(arg4 => value2.spec.fromJSON(value3, arg4)));
      }
    }
    return Class_P.create({
      doc: arg.doc,
      selection: Class_w.fromJSON(arg.selection),
      extensions: arg2.extensions ? list.concat([arg2.extensions]) : list
    });
  }
  static create(arg = {}) {
    let value = Class_si.resolve(arg.extensions || [], new Map()),
      value2 = arg.doc instanceof Class_O ? arg.doc : Class_O.of((arg.doc || "").split(value.staticFacet(Class_P.lineSeparator) || const_Ui)),
      value3 = arg.selection ? arg.selection instanceof Class_w ? arg.selection : Class_w.single(arg.selection.anchor, arg.selection.head) : Class_w.single(0);
    return fn_or(value3, value2.length), value.staticFacet(const_Zi) || (value3 = value3.asSingle()), new Class_P(value, value2, value3, value.dynamicSlots.map(() => null), (arg2, arg3) => arg3.create(arg2), null);
  }
  get tabSize() {
    return this.facet(Class_P.tabSize);
  }
  get lineBreak() {
    return this.facet(Class_P.lineSeparator) || `
`;
  }
  get readOnly() {
    return this.facet(const_dr);
  }
  phrase(arg, ...arg2) {
    for (let item of this.facet(Class_P.phrases)) if (Object.prototype.hasOwnProperty.call(item, arg)) {
      arg = item[arg];
      break;
    }
    return arg2.length && (arg = arg.replace(/\$(\$|\d*)/g, (arg3, arg4) => {
      if (arg4 == "$") return "$";
      let value = +(arg4 || 1);
      return !value || value > arg2.length ? arg3 : arg2[value - 1];
    })), arg;
  }
  languageDataAt(arg, arg2, arg3 = -1) {
    let list = [];
    for (let item of this.facet(const_hr)) for (let item2 of item(this, arg2, arg3)) Object.prototype.hasOwnProperty.call(item2, arg) && list.push(item2[arg]);
    return list;
  }
  charCategorizer(arg) {
    let value = this.languageDataAt("wordChars", arg);
    return fn_sl(value.length ? value[0] : "");
  }
  wordAt(arg) {
    let {
        text,
        from,
        length
      } = this.doc.lineAt(arg),
      value = this.charCategorizer(arg),
      value2 = arg - from,
      value3 = arg - from;
    for (; value2 > 0;) {
      let value4 = fn_it(text, value2, !1);
      if (value(text.slice(value4, value2)) != const_wt.Word) break;
      value2 = value4;
    }
    for (; value3 < length;) {
      let value4 = fn_it(text, value3);
      if (value(text.slice(value3, value4)) != const_wt.Word) break;
      value3 = value4;
    }
    return value2 == value3 ? null : Class_w.range(value2 + from, value3 + from);
  }
}

Class_P.allowMultipleSelections = const_Zi, Class_P.tabSize = Class_y.define({
  combine: arg => arg.length ? arg[0] : 4
}), Class_P.lineSeparator = const_ar, Class_P.readOnly = const_dr, Class_P.phrases = Class_y.define({
  compare(arg, arg2) {
    let value = Object.keys(arg),
      value2 = Object.keys(arg2);
    return value.length == value2.length && value.every(item => arg[item] == arg2[item]);
  }
}), Class_P.languageData = const_hr, Class_P.changeFilter = const_fr, Class_P.transactionFilter = const_cr, Class_P.transactionExtender = const_ur, Class_bi.reconfigure = Class_H.define();

export function fn_mr(arg, arg2, arg3 = {}) {
  let value = {};
  for (let item of arg) for (let item2 of Object.keys(item)) {
    let value2 = item[item2],
      value3 = value[item2];
    if (value3 === void 0) value[item2] = value2;else if (!(value3 === value2 || value2 === void 0)) if (Object.hasOwnProperty.call(arg3, item2)) value[item2] = arg3[item2](value3, value2);else throw new Error("Config merge conflict for field " + item2);
  }
  for (let value2 in arg2) value[value2] === void 0 && (value[value2] = arg2[value2]);
  return value;
}

export class Class_Wt {
  eq(arg) {
    return this == arg;
  }
  range(arg, arg2 = arg) {
    return Class_ve.create(arg, arg2, this);
  }
}

Class_Wt.prototype.startSide = Class_Wt.prototype.endSide = 0, Class_Wt.prototype.point = !1, Class_Wt.prototype.mapMode = const_Z.TrackDel;

function fn_Bs(arg, arg2) {
  return arg == arg2 || arg.constructor == arg2.constructor && arg.eq(arg2);
}

class Class_ve {
  constructor(from, to, value) {
    this.from = from, this.to = to, this.value = value;
  }
  static create(arg, arg2, arg3) {
    return new Class_ve(arg, arg2, arg3);
  }
}

function fn_es(arg, arg2) {
  return arg.from - arg2.from || arg.value.startSide - arg2.value.startSide;
}

class Class_Ls {
  constructor(from, to, value, maxPoint) {
    this.from = from, this.to = to, this.value = value, this.maxPoint = maxPoint;
  }
  get length() {
    return fn_qt(this.to);
  }
  findIndex(arg, arg2, arg3, arg4 = 0) {
    let value = arg3 ? this.to : this.from;
    for (let value2 = arg4, length = value.length;;) {
      if (value2 == length) return value2;
      let value3 = value2 + length >> 1,
        value4 = value[value3] - arg || (arg3 ? this.value[value3].endSide : this.value[value3].startSide) - arg2;
      if (value3 == value2) return value4 >= 0 ? value2 : length;
      value4 >= 0 ? length = value3 : value2 = value3 + 1;
    }
  }
  between(arg, arg2, arg3, arg4) {
    for (let index = this.findIndex(arg2, -1e9, !0), index2 = this.findIndex(arg3, 1e9, !1, index); index < index2; index++) if (arg4(this.from[index] + arg, this.to[index] + arg, this.value[index]) === !1) return !1;
  }
  map(arg, arg2, arg3, endSide, arg4) {
    let list = [],
      list2 = [],
      list3 = [],
      pos = -1,
      value = -1;
    t: for (let count = 0; count < this.value.length; count++) {
      let value2 = this.value[count],
        value3 = this.from[count] + arg,
        value4 = this.to[count] + arg,
        value5,
        value6;
      if (value3 == value4) {
        let value7 = arg2.mapPos(value3, value2.startSide, value2.mapMode);
        if (value7 == null || (value5 = value6 = value7, value2.startSide != value2.endSide && (value6 = arg2.mapPos(value3, value2.endSide), value6 < value5))) continue;
      } else if (value5 = arg2.mapPos(value3, value2.startSide), value6 = arg2.mapPos(value4, value2.endSide), value5 > value6 || value5 == value6 && value2.startSide > 0 && value2.endSide <= 0) continue;
      if (!((value6 - value5 || value2.endSide - value2.startSide) < 0)) if (pos < 0 && (pos = value5), value2.point && (value = Math.max(value, value6 - value5)), (value5 - arg3 || value2.startSide - endSide) >= 0) list.push(value2), list2.push(value5 - pos), list3.push(value6 - pos), arg3 = value6, endSide = value2.endSide;else {
        if (value5 == value6) for (let length = list.length; length > 0; length--) {
          if ((value5 - (list3[length - 1] + pos) || value2.startSide - list[length - 1].endSide) >= 0) {
            list.splice(length, 0, value2), list2.splice(length, 0, value5 - pos), list3.splice(length, 0, value6 - pos);
            continue t;
          }
          if ((value5 - (list2[length - 1] + pos) || value2.endSide - list[length - 1].startSide) > 0) break;
        }
        arg4(value5, value6, value2);
      }
    }
    return {
      mapped: list.length ? new Class_Ls(list2, list3, list, value) : null,
      pos
    };
  }
}

class Class_T {
  constructor(chunkPos, chunk, nextLayer, maxPoint) {
    this.chunkPos = chunkPos, this.chunk = chunk, this.nextLayer = nextLayer, this.maxPoint = maxPoint;
  }
  static create(arg, arg2, arg3, arg4) {
    return new Class_T(arg, arg2, arg3, arg4);
  }
  get length() {
    let value = this.chunk.length - 1;
    return value < 0 ? 0 : Math.max(this.chunkEnd(value), this.nextLayer.length);
  }
  get size() {
    if (this.isEmpty) return 0;
    let size = this.nextLayer.size;
    for (let item of this.chunk) size += item.value.length;
    return size;
  }
  chunkEnd(arg) {
    return this.chunkPos[arg] + this.chunk[arg].length;
  }
  update(arg) {
    let {
        add = [],
        sort = !1,
        filterFrom = 0,
        filterTo = this.length
      } = arg,
      filter = arg.filter;
    if (add.length == 0 && !filter) return this;
    if (sort && (add = add.slice().sort(fn_es)), this.isEmpty) return add.length ? Class_T.of(add) : this;
    let value = new Class_br(this, null, -1).goto(0),
      count = 0,
      add2 = [],
      value2 = new Class_Jt();
    for (; value.value || count < add.length;) if (count < add.length && (value.from - add[count].from || value.startSide - add[count].value.startSide) >= 0) {
      let value3 = add[count++];
      value2.addInner(value3.from, value3.to, value3.value, !1) || add2.push(value3);
    } else value.rangeIndex == 1 && value.chunkIndex < this.chunk.length && (count == add.length || this.chunkEnd(value.chunkIndex) < add[count].from) && (!filter || filterFrom > this.chunkEnd(value.chunkIndex) || filterTo < this.chunkPos[value.chunkIndex]) && value2.addChunk(this.chunkPos[value.chunkIndex], this.chunk[value.chunkIndex]) ? value.nextChunk() : ((!filter || filterFrom > value.to || filterTo < value.from || filter(value.from, value.to, value.value)) && (value2.addInner(value.from, value.to, value.value, !1) || add2.push(Class_ve.create(value.from, value.to, value.value))), value.next());
    return value2.finishInner(this.nextLayer.isEmpty && !add2.length ? Class_T.empty : this.nextLayer.update({
      add: add2,
      filter,
      filterFrom,
      filterTo
    }));
  }
  map(arg) {
    if (arg.empty || this.isEmpty) return this;
    let list = [],
      list2 = [],
      value = -1,
      value2,
      fn = (arg2, arg3, arg4) => {
        value2 || (value2 = new Class_Jt()), value2.addRange(arg2, arg3, arg4, !1);
      };
    for (let count = 0; count < this.chunk.length; count++) {
      let value4 = this.chunkPos[count],
        value5 = this.chunk[count],
        value6 = arg.touchesRange(value4, value4 + value5.length);
      if (value6 === !1) value = Math.max(value, value5.maxPoint), list.push(value5), list2.push(arg.mapPos(value4));else if (value6 === !0) {
        let [value7, value8] = list.length ? [fn_qt(list2) + fn_qt(list).length, fn_qt(fn_qt(list).value).endSide] : [-1, -1],
          {
            mapped,
            pos
          } = value5.map(value4, arg, value7, value8, fn);
        mapped && (value = Math.max(value, mapped.maxPoint), list.push(mapped), list2.push(pos));
      }
    }
    let value3 = this.nextLayer.map(arg);
    return value2 && (value3 = value2.finishInner(value3)), list.length == 0 ? value3 : new Class_T(list2, list, value3 || Class_T.empty, value);
  }
  between(arg, arg2, arg3) {
    if (!this.isEmpty) {
      for (let count = 0; count < this.chunk.length; count++) {
        let value = this.chunkPos[count],
          value2 = this.chunk[count];
        if (arg2 >= value && arg <= value + value2.length && value2.between(value, arg - value, arg2 - value, arg3) === !1) return;
      }
      this.nextLayer.between(arg, arg2, arg3);
    }
  }
  iter(arg = 0) {
    return Class_Ce.from([this]).goto(arg);
  }
  get isEmpty() {
    return this.nextLayer == this;
  }
  static iter(arg, arg2 = 0) {
    return Class_Ce.from(arg).goto(arg2);
  }
  static compare(arg, arg2, arg3, arg4, arg5 = -1) {
    let value = arg.filter(item => item.maxPoint > 0 || !item.isEmpty && item.maxPoint >= arg5),
      value2 = arg2.filter(item => item.maxPoint > 0 || !item.isEmpty && item.maxPoint >= arg5),
      value3 = fn_nn(value, value2, arg3),
      value4 = new Class_ue2(value, value3, arg5),
      value5 = new Class_ue2(value2, value3, arg5);
    arg3.iterGaps((arg6, arg7, arg8) => fn_rn(value4, arg6, value5, arg7, arg8, arg4)), arg3.empty && arg3.length == 0 && fn_rn(value4, 0, value5, 0, 0, arg4);
  }
  static eq(arg, arg2, arg3 = 0, arg4) {
    arg4 == null && (arg4 = 999999999);
    let value = arg.filter(item => !item.isEmpty && arg2.indexOf(item) < 0),
      value2 = arg2.filter(item => !item.isEmpty && arg.indexOf(item) < 0);
    if (value.length != value2.length) return !1;
    if (!value.length) return !0;
    let value3 = fn_nn(value, value2),
      value4 = new Class_ue2(value, value3, 0).goto(arg3),
      value5 = new Class_ue2(value2, value3, 0).goto(arg3);
    for (;;) {
      if (value4.to != value5.to || !fn_is(value4.active, value5.active) || value4.point && (!value5.point || !fn_Bs(value4.point, value5.point))) return !1;
      if (value4.to > arg4) return !0;
      value4.next(), value5.next();
    }
  }
  static spans(arg, arg2, arg3, arg4, arg5 = -1) {
    let value = new Class_ue2(arg, null, arg5).goto(arg2),
      to = arg2,
      openStart = value.openStart;
    for (;;) {
      let value2 = Math.min(value.to, arg3);
      if (value.point) {
        let value3 = value.activeForPoint(value.to),
          value4 = value.pointFrom < arg2 ? value3.length + 1 : value.point.startSide < 0 ? value3.length : Math.min(value3.length, openStart);
        arg4.point(to, value2, value.point, value3, value4, value.pointRank), openStart = Math.min(value.openEnd(value2), value3.length);
      } else value2 > to && (arg4.span(to, value2, value.active, openStart), openStart = value.openEnd(value2));
      if (value.to > arg3) return openStart + (value.point && value.to > arg3 ? 1 : 0);
      to = value.to, value.next();
    }
  }
  static of(arg, arg2 = !1) {
    let value = new Class_Jt();
    for (let item of arg instanceof Class_ve ? [arg] : arg2 ? fn_nl(arg) : arg) value.add(item.from, item.to, item.value);
    return value.finish();
  }
  static join(arg) {
    if (!arg.length) return Class_T.empty;
    let value = fn_qt(arg);
    for (let value2 = arg.length - 2; value2 >= 0; value2--) for (let nextLayer = arg[value2]; nextLayer != Class_T.empty; nextLayer = nextLayer.nextLayer) value = new Class_T(nextLayer.chunkPos, nextLayer.chunk, value, Math.max(nextLayer.maxPoint, value.maxPoint));
    return value;
  }
}

Class_T.empty = new Class_T([], [], null, -1);

function fn_qt(arg) {
  return arg[arg.length - 1];
}

function fn_nl(arg) {
  if (arg.length > 1) for (let value = arg[0], count = 1; count < arg.length; count++) {
    let value2 = arg[count];
    if (fn_es(value, value2) > 0) return arg.slice().sort(fn_es);
    value = value2;
  }
  return arg;
}

Class_T.empty.nextLayer = Class_T.empty;

class Class_Jt {
  finishChunk(arg) {
    this.chunks.push(new Class_Ls(this.from, this.to, this.value, this.maxPoint)), this.chunkPos.push(this.chunkStart), this.chunkStart = -1, this.setMaxPoint = Math.max(this.setMaxPoint, this.maxPoint), this.maxPoint = -1, arg && (this.from = [], this.to = [], this.value = []);
  }
  constructor() {
    this.chunks = [], this.chunkPos = [], this.chunkStart = -1, this.last = null, this.lastFrom = -1e9, this.lastTo = -1e9, this.from = [], this.to = [], this.value = [], this.maxPoint = -1, this.setMaxPoint = -1, this.nextLayer = null;
  }
  add(arg, arg2, arg3) {
    this.addRange(arg, arg2, arg3, !0);
  }
  addRange(arg, arg2, arg3, arg4) {
    this.addInner(arg, arg2, arg3, arg4) || (this.nextLayer || (this.nextLayer = new Class_Jt())).addRange(arg, arg2, arg3, arg4);
  }
  addInner(chunkStart, lastTo, last, arg) {
    let value = chunkStart - this.lastTo || last.startSide - this.last.endSide;
    if (arg && value <= 0 && (chunkStart - this.lastFrom || last.startSide - this.last.startSide) < 0) throw new Error("Ranges must be added sorted by `from` position and `startSide`");
    return value < 0 ? !1 : (this.from.length == 250 && this.finishChunk(!0), this.chunkStart < 0 && (this.chunkStart = chunkStart), this.from.push(chunkStart - this.chunkStart), this.to.push(lastTo - this.chunkStart), this.last = last, this.lastFrom = chunkStart, this.lastTo = lastTo, this.value.push(last), last.point && (this.maxPoint = Math.max(this.maxPoint, lastTo - chunkStart)), !0);
  }
  addChunk(arg, arg2) {
    if ((arg - this.lastTo || arg2.value[0].startSide - this.last.endSide) < 0) return !1;
    this.from.length && this.finishChunk(!0), this.setMaxPoint = Math.max(this.setMaxPoint, arg2.maxPoint), this.chunks.push(arg2), this.chunkPos.push(arg);
    let value = arg2.value.length - 1;
    return this.last = arg2.value[value], this.lastFrom = arg2.from[value] + arg, this.lastTo = arg2.to[value] + arg, !0;
  }
  finish() {
    return this.finishInner(Class_T.empty);
  }
  finishInner(arg) {
    if (this.from.length && this.finishChunk(!1), this.chunks.length == 0) return arg;
    let value = Class_T.create(this.chunkPos, this.chunks, this.nextLayer ? this.nextLayer.finishInner(arg) : arg, this.setMaxPoint);
    return this.from = null, value;
  }
}

function fn_nn(arg, arg2, arg3) {
  let map2 = new Map();
  for (let item of arg) for (let count = 0; count < item.chunk.length; count++) item.chunk[count].maxPoint <= 0 && map2.set(item.chunk[count], item.chunkPos[count]);
  let set2 = new Set();
  for (let item of arg2) for (let count = 0; count < item.chunk.length; count++) {
    let value = map2.get(item.chunk[count]);
    value != null && (arg3 ? arg3.mapPos(value) : value) == item.chunkPos[count] && !arg3?.touchesRange(value, value + item.chunk[count].length) && set2.add(item.chunk[count]);
  }
  return set2;
}

class Class_br {
  constructor(layer, skip, minPoint, rank = 0) {
    this.layer = layer, this.skip = skip, this.minPoint = minPoint, this.rank = rank;
  }
  get startSide() {
    return this.value ? this.value.startSide : 0;
  }
  get endSide() {
    return this.value ? this.value.endSide : 0;
  }
  goto(arg, arg2 = -1e9) {
    return this.chunkIndex = this.rangeIndex = 0, this.gotoInner(arg, arg2, !1), this;
  }
  gotoInner(arg, arg2, arg3) {
    for (; this.chunkIndex < this.layer.chunk.length;) {
      let value = this.layer.chunk[this.chunkIndex];
      if (!(this.skip && this.skip.has(value) || this.layer.chunkEnd(this.chunkIndex) < arg || value.maxPoint < this.minPoint)) break;
      this.chunkIndex++, arg3 = !1;
    }
    if (this.chunkIndex < this.layer.chunk.length) {
      let index = this.layer.chunk[this.chunkIndex].findIndex(arg - this.layer.chunkPos[this.chunkIndex], arg2, !0);
      (!arg3 || this.rangeIndex < index) && this.setRangeIndex(index);
    }
    this.next();
  }
  forward(arg, arg2) {
    (this.to - arg || this.endSide - arg2) < 0 && this.gotoInner(arg, arg2, !0);
  }
  next() {
    for (;;) if (this.chunkIndex == this.layer.chunk.length) {
      this.from = this.to = 1e9, this.value = null;
      break;
    } else {
      let value = this.layer.chunkPos[this.chunkIndex],
        value2 = this.layer.chunk[this.chunkIndex],
        from = value + value2.from[this.rangeIndex];
      if (this.from = from, this.to = value + value2.to[this.rangeIndex], this.value = value2.value[this.rangeIndex], this.setRangeIndex(this.rangeIndex + 1), this.minPoint < 0 || this.value.point && this.to - this.from >= this.minPoint) break;
    }
  }
  setRangeIndex(rangeIndex) {
    if (rangeIndex == this.layer.chunk[this.chunkIndex].value.length) {
      if (this.chunkIndex++, this.skip) for (; this.chunkIndex < this.layer.chunk.length && this.skip.has(this.layer.chunk[this.chunkIndex]);) this.chunkIndex++;
      this.rangeIndex = 0;
    } else this.rangeIndex = rangeIndex;
  }
  nextChunk() {
    this.chunkIndex++, this.rangeIndex = 0, this.next();
  }
  compare(arg) {
    return this.from - arg.from || this.startSide - arg.startSide || this.rank - arg.rank || this.to - arg.to || this.endSide - arg.endSide;
  }
}

class Class_Ce {
  constructor(heap) {
    this.heap = heap;
  }
  static from(arg, arg2 = null, arg3 = -1) {
    let list = [];
    for (let count = 0; count < arg.length; count++) for (let nextLayer = arg[count]; !nextLayer.isEmpty; nextLayer = nextLayer.nextLayer) nextLayer.maxPoint >= arg3 && list.push(new Class_br(nextLayer, arg2, arg3, count));
    return list.length == 1 ? list[0] : new Class_Ce(list);
  }
  get startSide() {
    return this.value ? this.value.startSide : 0;
  }
  goto(arg, arg2 = -1e9) {
    for (let item of this.heap) item.goto(arg, arg2);
    for (let value = this.heap.length >> 1; value >= 0; value--) fn_Di(this.heap, value);
    return this.next(), this;
  }
  forward(arg, arg2) {
    for (let item of this.heap) item.forward(arg, arg2);
    for (let value = this.heap.length >> 1; value >= 0; value--) fn_Di(this.heap, value);
    (this.to - arg || this.value.endSide - arg2) < 0 && this.next();
  }
  next() {
    if (this.heap.length == 0) this.from = this.to = 1e9, this.value = null, this.rank = -1;else {
      let value = this.heap[0];
      this.from = value.from, this.to = value.to, this.value = value.value, this.rank = value.rank, value.value && value.next(), fn_Di(this.heap, 0);
    }
  }
}

function fn_Di(arg, arg2) {
  for (let value = arg[arg2];;) {
    let value2 = (arg2 << 1) + 1;
    if (value2 >= arg.length) break;
    let value3 = arg[value2];
    if (value2 + 1 < arg.length && value3.compare(arg[value2 + 1]) >= 0 && (value3 = arg[value2 + 1], value2++), value.compare(value3) < 0) break;
    arg[value2] = value, arg[arg2] = value3, arg2 = value2;
  }
}

class Class_ue2 {
  constructor(arg, arg2, minPoint) {
    this.minPoint = minPoint, this.active = [], this.activeTo = [], this.activeRank = [], this.minActive = -1, this.point = null, this.pointFrom = 0, this.pointRank = 0, this.to = -1e9, this.endSide = 0, this.openStart = -1, this.cursor = Class_Ce.from(arg, arg2, minPoint);
  }
  goto(to, endSide = -1e9) {
    return this.cursor.goto(to, endSide), this.active.length = this.activeTo.length = this.activeRank.length = 0, this.minActive = -1, this.to = to, this.endSide = endSide, this.openStart = -1, this.next(), this;
  }
  forward(arg, arg2) {
    for (; this.minActive > -1 && (this.activeTo[this.minActive] - arg || this.active[this.minActive].endSide - arg2) < 0;) this.removeActive(this.minActive);
    this.cursor.forward(arg, arg2);
  }
  removeActive(arg) {
    fn_Ne(this.active, arg), fn_Ne(this.activeTo, arg), fn_Ne(this.activeRank, arg), this.minActive = fn_on(this.active, this.activeTo);
  }
  addActive(arg) {
    let count = 0,
      {
        value,
        to,
        rank
      } = this.cursor;
    for (; count < this.activeRank.length && (rank - this.activeRank[count] || to - this.activeTo[count]) > 0;) count++;
    fn_We2(this.active, count, value), fn_We2(this.activeTo, count, to), fn_We2(this.activeRank, count, rank), arg && fn_We2(arg, count, this.cursor.from), this.minActive = fn_on(this.active, this.activeTo);
  }
  next() {
    let to = this.to,
      point = this.point;
    this.point = null;
    let value = this.openStart < 0 ? [] : null;
    for (;;) {
      let minActive = this.minActive;
      if (minActive > -1 && (this.activeTo[minActive] - this.cursor.from || this.active[minActive].endSide - this.cursor.startSide) < 0) {
        if (this.activeTo[minActive] > to) {
          this.to = this.activeTo[minActive], this.endSide = this.active[minActive].endSide;
          break;
        }
        this.removeActive(minActive), value && fn_Ne(value, minActive);
      } else if (this.cursor.value) {
        if (this.cursor.from > to) {
          this.to = this.cursor.from, this.endSide = this.cursor.startSide;
          break;
        } else {
          let cursor = this.cursor.value;
          if (!cursor.point) this.addActive(value), this.cursor.next();else if (point && this.cursor.to == this.to && this.cursor.from < this.cursor.to) this.cursor.next();else {
            this.point = cursor, this.pointFrom = this.cursor.from, this.pointRank = this.cursor.rank, this.to = this.cursor.to, this.endSide = cursor.endSide, this.cursor.next(), this.forward(this.to, this.endSide);
            break;
          }
        }
      } else {
        this.to = this.endSide = 1e9;
        break;
      }
    }
    if (value) {
      this.openStart = 0;
      for (let value2 = value.length - 1; value2 >= 0 && value[value2] < to; value2--) this.openStart++;
    }
  }
  activeForPoint(arg) {
    if (!this.active.length) return this.active;
    let list = [];
    for (let value = this.active.length - 1; value >= 0 && !(this.activeRank[value] < this.pointRank); value--) (this.activeTo[value] > arg || this.activeTo[value] == arg && this.active[value].endSide >= this.point.endSide) && list.push(this.active[value]);
    return list.reverse();
  }
  openEnd(arg) {
    let count = 0;
    for (let value = this.activeTo.length - 1; value >= 0 && this.activeTo[value] > arg; value--) count++;
    return count;
  }
}

function fn_rn(arg, arg2, arg3, arg4, arg5, arg6) {
  arg.goto(arg2), arg3.goto(arg4);
  let value = arg4 + arg5,
    value2 = arg4,
    value3 = arg4 - arg2,
    value4 = !!arg6.boundChange;
  for (let value5 = !1;;) {
    let value6 = arg.to + value3 - arg3.to,
      value7 = value6 || arg.endSide - arg3.endSide,
      value8 = value7 < 0 ? arg.to + value3 : arg3.to,
      value9 = Math.min(value8, value);
    if (arg.point || arg3.point ? (arg.point && arg3.point && fn_Bs(arg.point, arg3.point) && fn_is(arg.activeForPoint(arg.to), arg3.activeForPoint(arg3.to)) || arg6.comparePoint(value2, value9, arg.point, arg3.point), value5 = !1) : (value5 && (arg6.boundChange(value2), value5 = !1), value9 > value2 && !fn_is(arg.active, arg3.active) && arg6.compareRange(value2, value9, arg.active, arg3.active), value4 && value9 < value && (value6 || arg.openEnd(value8) != arg3.openEnd(value8)) && (value5 = !0)), value8 > value) break;
    value2 = value8, value7 <= 0 && arg.next(), value7 >= 0 && arg3.next();
  }
}

function fn_is(arg, arg2) {
  if (arg.length != arg2.length) return !1;
  for (let count = 0; count < arg.length; count++) if (arg[count] != arg2[count] && !fn_Bs(arg[count], arg2[count])) return !1;
  return !0;
}

function fn_Ne(arg, arg2) {
  for (let value = arg2, value2 = arg.length - 1; value < value2; value++) arg[value] = arg[value + 1];
  arg.pop();
}

function fn_We2(arg, arg2, arg3) {
  for (let value = arg.length - 1; value >= arg2; value--) arg[value + 1] = arg[value];
  arg[arg2] = arg3;
}

function fn_on(arg, arg2) {
  let value = -1,
    count = 1e9;
  for (let count2 = 0; count2 < arg2.length; count2++) (arg2[count2] - count || arg[count2].endSide - arg[value].endSide) < 0 && (value = count2, count = arg2[count2]);
  return value;
}

export function fn_rl(arg, arg2, arg3 = arg.length) {
  let count = 0;
  for (let count2 = 0; count2 < arg3 && count2 < arg.length;) arg.charCodeAt(count2) == 9 ? (count += arg2 - count % arg2, count2++) : (count++, count2 = fn_it(arg, count2));
  return count;
}

function fn_ol(arg, arg2, arg3, arg4) {
  for (let count = 0, count2 = 0;;) {
    if (count2 >= arg2) return count;
    if (count == arg.length) break;
    count2 += arg.charCodeAt(count) == 9 ? arg3 - count2 % arg3 : 1, count = fn_it(arg, count);
  }
  return arg.length;
}

const const_ss = "\u037C";

const const_ln = typeof Symbol > "u" ? "__" + const_ss : Symbol.for(const_ss);

const const_ns = typeof Symbol > "u" ? "__styleSet" + Math.floor(Math.random() * 1e8) : Symbol("styleSet");

const const_hn = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : {};

class Class_Tt {
  constructor(arg, arg2) {
    this.rules = [];
    let {
      finish
    } = arg2 || {};
    function fn(arg3, arg4, arg5, arg6) {
      let list = [],
        value = /^@(\w+)\b/.exec(arg3[0]),
        value2 = value && value[1] == "keyframes";
      if (value && arg4 == null) return arg5.push(arg3[0] + ";");
      for (let value3 in arg4) {
        let value4 = arg4[value3];
        if (/&/.test(value3)) fn(value3.split(/,\s*/).map(item => arg3.map(item2 => item.replace(/&/, item2))).reduce((total, item) => total.concat(item)), value4, arg5);else if (value4 && typeof value4 == "object") {
          if (!value) throw new RangeError("The value of a property (" + value3 + ") should be a primitive value.");
          fn(fn_an(value3), value4, list, value2);
        } else value4 != null && (/^--/.test(value3) || (value3 = value3.replace(/_.*/, "").replace(/[A-Z]/g, arg7 => "-" + arg7.toLowerCase())), list.push(value3 + ": " + value4 + ";"));
      }
      (list.length || value2) && arg5.push((finish && !value && !arg6 ? arg3.map(finish) : arg3).join(", ") + " {" + list.join(" ") + "}");
    }
    for (let value in arg) fn(fn_an(value), arg[value], this.rules);
  }
  getRules() {
    return this.rules.join(`
`);
  }
  static newName() {
    let value = const_hn[const_ln] || 1;
    return const_hn[const_ln] = value + 1, const_ss + value.toString(36);
  }
  static mount(arg, arg2, arg3) {
    let value = arg[const_ns],
      value2 = arg3 && arg3.nonce;
    value ? value2 && value.setNonce(value2) : value = new Class_ll(arg, value2), value.mount(Array.isArray(arg2) ? arg2 : [arg2], arg);
  }
}

function fn_an(arg) {
  if (/^@/.test(arg)) return [arg];
  let list = [],
    count = 0,
    value = null,
    count2 = 0,
    count3 = 0;
  for (let count4 = 0; count4 < arg.length; count4++) {
    let value2 = arg[count4];
    value2 == "\\" ? count4++ : value2 == '"' || value2 == "'" ? value2 == value ? value = !1 : value || (value = value2) : (value2 == "[" || value2 == "(") && !value ? count++ : (value2 == "]" || value2 == ")") && !value ? count-- : value2 == "," && !count && !value && (list.push(arg.slice(count3, count2)), count3 = count4 + 1), /\S/.test(value2) ? count2 = count4 + 1 : count4 == count3 && count3++;
  }
  return list.push(arg.slice(count3, count2)), list;
}

let map = new Map();

class Class_ll {
  constructor(arg, arg2) {
    let ownerDocument = arg.ownerDocument || arg,
      defaultView = ownerDocument.defaultView;
    if (!arg.head && arg.adoptedStyleSheets && defaultView.CSSStyleSheet) {
      let value = map.get(ownerDocument);
      if (value) return arg[const_ns] = value;
      this.sheet = new defaultView.CSSStyleSheet(), map.set(ownerDocument, this);
    } else this.styleTag = ownerDocument.createElement("style"), arg2 && this.styleTag.setAttribute("nonce", arg2);
    this.modules = [], arg[const_ns] = this;
  }
  mount(arg, arg2) {
    let sheet = this.sheet,
      length = 0,
      count = 0,
      value = !1;
    for (let count2 = 0; count2 < arg.length; count2++) {
      let value2 = arg[count2],
        value3 = this.modules.indexOf(value2);
      if (value3 < count && value3 > -1 && (this.modules.splice(value3, 1), value = !0, count--, value3 = -1), value3 == -1) {
        if (this.modules.splice(count++, 0, value2), value = !0, sheet) for (let count3 = 0; count3 < value2.rules.length; count3++) sheet.insertRule(value2.rules[count3], length++);
      } else {
        for (; count < value3;) length += this.modules[count++].rules.length;
        length += value2.rules.length, count++;
      }
    }
    if (sheet) arg2.adoptedStyleSheets.indexOf(this.sheet) < 0 && (arg2.adoptedStyleSheets = [this.sheet, ...arg2.adoptedStyleSheets]);else {
      if (value) {
        let textContent = "";
        for (let count2 = 0; count2 < this.modules.length; count2++) textContent += this.modules[count2].getRules() + `
`;
        this.styleTag.textContent = textContent;
      }
      let head = arg2.head || arg2;
      this.styleTag.parentNode != head && head.insertBefore(this.styleTag, head.firstChild);
    }
  }
  setNonce(arg) {
    this.styleTag && this.styleTag.getAttribute("nonce") != arg && this.styleTag.setAttribute("nonce", arg);
  }
}

for (var const_Dt = {
    8: "Backspace",
    9: "Tab",
    10: "Enter",
    12: "NumLock",
    13: "Enter",
    16: "Shift",
    17: "Control",
    18: "Alt",
    20: "CapsLock",
    27: "Escape",
    32: " ",
    33: "PageUp",
    34: "PageDown",
    35: "End",
    36: "Home",
    37: "ArrowLeft",
    38: "ArrowUp",
    39: "ArrowRight",
    40: "ArrowDown",
    44: "PrintScreen",
    45: "Insert",
    46: "Delete",
    59: ";",
    61: "=",
    91: "Meta",
    92: "Meta",
    106: "*",
    107: "+",
    108: ",",
    109: "-",
    110: ".",
    111: "/",
    144: "NumLock",
    145: "ScrollLock",
    160: "Shift",
    161: "Shift",
    162: "Control",
    163: "Control",
    164: "Alt",
    165: "Alt",
    173: "-",
    186: ";",
    187: "=",
    188: ",",
    189: "-",
    190: ".",
    191: "/",
    192: "`",
    219: "[",
    220: "\\",
    221: "]",
    222: "'"
  }, const_Ae = {
    48: ")",
    49: "!",
    50: "@",
    51: "#",
    52: "$",
    53: "%",
    54: "^",
    55: "&",
    56: "*",
    57: "(",
    59: ":",
    61: "+",
    173: "_",
    186: ":",
    187: "+",
    188: "<",
    189: "_",
    190: ">",
    191: "?",
    192: "~",
    219: "{",
    220: "|",
    221: "}",
    222: '"'
  }, const_hl = typeof navigator < "u" && /Mac/.test(navigator.platform), const_al = typeof navigator < "u" && /MSIE \d|Trident\/(?:[7-9]|\d{2,})\..*rv:(\d+)/.exec(navigator.userAgent), const_K = 0; const_K < 10; const_K++) const_Dt[48 + const_K] = const_Dt[96 + const_K] = String(const_K);

for (var const_K = 1; const_K <= 24; const_K++) const_Dt[const_K + 111] = "F" + const_K;

for (var const_K = 65; const_K <= 90; const_K++) const_Dt[const_K] = String.fromCharCode(const_K + 32), const_Ae[const_K] = String.fromCharCode(const_K);

for (var const_Oi in const_Dt) const_Ae.hasOwnProperty(const_Oi) || (const_Ae[const_Oi] = const_Dt[const_Oi]);

function fn_fl(arg) {
  var value = const_hl && arg.metaKey && arg.shiftKey && !arg.ctrlKey && !arg.altKey || const_al && arg.shiftKey && arg.key && arg.key.length == 1 || arg.key == "Unidentified",
    value2 = !value && arg.key || (arg.shiftKey ? const_Ae : const_Dt)[arg.keyCode] || arg.key || "Unidentified";
  return value2 == "Esc" && (value2 = "Escape"), value2 == "Del" && (value2 = "Delete"), value2 == "Left" && (value2 = "ArrowLeft"), value2 == "Up" && (value2 = "ArrowUp"), value2 == "Right" && (value2 = "ArrowRight"), value2 == "Down" && (value2 = "ArrowDown"), value2;
}

let const_G = typeof navigator < "u" ? navigator : {
  userAgent: "",
  vendor: "",
  platform: ""
};

let const_rs = typeof document < "u" ? document : {
  documentElement: {
    style: {}
  }
};

const const_os = /Edge\/(\d+)/.exec(const_G.userAgent);

const const_wr = /MSIE \d/.test(const_G.userAgent);

const const_ls = /Trident\/(?:[7-9]|\d{2,})\..*rv:(\d+)/.exec(const_G.userAgent);

const ie = !!(const_wr || const_ls || const_os);

const gecko = !ie && /gecko\/(\d+)/i.test(const_G.userAgent);

const const_Pi = !ie && /Chrome\/(\d+)/.exec(const_G.userAgent);

const webkit = "webkitFontSmoothing" in const_rs.documentElement.style;

const safari = !ie && /Apple Computer/.test(const_G.vendor);

const ios = safari && (/Mobile\/\w+/.test(const_G.userAgent) || const_G.maxTouchPoints > 2);

var const_x = {
  mac: ios || /Mac/.test(const_G.platform),
  windows: /Win/.test(const_G.platform),
  linux: /Linux|X11/.test(const_G.platform),
  ie,
  ie_version: const_wr ? const_rs.documentMode || 6 : const_ls ? +const_ls[1] : const_os ? +const_os[1] : 0,
  gecko,
  gecko_version: gecko ? +(/Firefox\/(\d+)/.exec(const_G.userAgent) || [0, 0])[1] : 0,
  chrome: !!const_Pi,
  chrome_version: const_Pi ? +const_Pi[1] : 0,
  ios,
  android: /Android\b/.test(const_G.userAgent),
  webkit,
  webkit_version: webkit ? +(/\bAppleWebKit\/(\d+)/.exec(const_G.userAgent) || [0, 0])[1] : 0,
  safari,
  safari_version: safari ? +(/\bVersion\/(\d+(\.\d+)?)/.exec(const_G.userAgent) || [0, 0])[1] : 0,
  tabSize: const_rs.documentElement.style.tabSize != null ? "tab-size" : "-moz-tab-size"
};

function fn_Es2(arg, arg2) {
  for (let value in arg) value == "class" && arg2.class ? arg2.class += " " + arg.class : value == "style" && arg2.style ? arg2.style += ";" + arg.style : arg2[value] = arg[value];
  return arg2;
}

const const_ri = Object.create(null);

function fn_Is2(arg, arg2, arg3) {
  if (arg == arg2) return !0;
  arg || (arg = const_ri), arg2 || (arg2 = const_ri);
  let value = Object.keys(arg),
    value2 = Object.keys(arg2);
  if (value.length - 0 != value2.length - 0) return !1;
  for (let item of value) if (item != arg3 && (value2.indexOf(item) == -1 || arg[item] !== arg2[item])) return !1;
  return !0;
}

function fn_cl(arg, arg2) {
  for (let value = arg.attributes.length - 1; value >= 0; value--) {
    let name = arg.attributes[value].name;
    arg2[name] == null && arg.removeAttribute(name);
  }
  for (let value in arg2) {
    let cssText = arg2[value];
    value == "style" ? arg.style.cssText = cssText : arg.getAttribute(value) != cssText && arg.setAttribute(value, cssText);
  }
}

function fn_pn(arg, arg2, arg3) {
  let value = !1;
  if (arg2) for (let value2 in arg2) arg3 && value2 in arg3 || (value = !0, value2 == "style" ? arg.style.cssText = "" : arg.removeAttribute(value2));
  if (arg3) for (let value2 in arg3) arg2 && arg2[value2] == arg3[value2] || (value = !0, value2 == "style" ? arg.style.cssText = arg3[value2] : arg.setAttribute(value2, arg3[value2]));
  return value;
}

function fn_ul(arg) {
  let value = Object.create(null);
  for (let count = 0; count < arg.attributes.length; count++) {
    let value2 = arg.attributes[count];
    value[value2.name] = value2.value;
  }
  return value;
}

export class Class_xi {
  eq(arg) {
    return !1;
  }
  updateDOM(arg, arg2, arg3) {
    return !1;
  }
  compare(arg) {
    return this == arg || this.constructor == arg.constructor && this.eq(arg);
  }
  get estimatedHeight() {
    return -1;
  }
  get lineBreaks() {
    return 0;
  }
  ignoreEvent(arg) {
    return !0;
  }
  coordsAt(arg, arg2, arg3) {
    return null;
  }
  get isHidden() {
    return !1;
  }
  get editable() {
    return !1;
  }
  destroy(arg) {}
}

var const_q = function (arg) {
  return arg[arg.Text = 0] = "Text", arg[arg.WidgetBefore = 1] = "WidgetBefore", arg[arg.WidgetAfter = 2] = "WidgetAfter", arg[arg.WidgetRange = 3] = "WidgetRange", arg;
}(const_q || (const_q = {}));

export class Class_W2 extends Class_Wt {
  constructor(startSide, endSide, widget, spec) {
    super(), this.startSide = startSide, this.endSide = endSide, this.widget = widget, this.spec = spec;
  }
  get heightRelevant() {
    return !1;
  }
  static mark(arg) {
    return new Class_Oe(arg);
  }
  static widget(arg) {
    let value = Math.max(-1e4, Math.min(1e4, arg.side || 0)),
      value2 = !!arg.block;
    return value += value2 && !arg.inlineOrder ? value > 0 ? 3e8 : -4e8 : value > 0 ? 1e8 : -1e8, new Class_Ht2(arg, value, value, value2, arg.widget || null, !1);
  }
  static replace(arg) {
    let value = !!arg.block,
      value2,
      value3;
    if (arg.isBlockGap) value2 = -5e8, value3 = 4e8;else {
      let {
        start,
        end
      } = fn_xr(arg, value);
      value2 = (start ? value ? -3e8 : -1 : 5e8) - 1, value3 = (end ? value ? 2e8 : 1 : -6e8) + 1;
    }
    return new Class_Ht2(arg, value2, value3, value, arg.widget || null, !0);
  }
  static line(arg) {
    return new Class_Pe(arg);
  }
  static set(arg, arg2 = !1) {
    return Class_T.of(arg, arg2);
  }
  hasHeight() {
    return this.widget ? this.widget.estimatedHeight > -1 : !1;
  }
}

Class_W2.none = Class_T.empty;

class Class_Oe extends Class_W2 {
  constructor(arg) {
    let {
      start,
      end
    } = fn_xr(arg);
    super(start ? -1 : 5e8, end ? 1 : -6e8, null, arg), this.tagName = arg.tagName || "span", this.attrs = arg.class && arg.attributes ? fn_Es2(arg.attributes, {
      class: arg.class
    }) : arg.class ? {
      class: arg.class
    } : arg.attributes || const_ri;
  }
  eq(arg) {
    return this == arg || arg instanceof Class_Oe && this.tagName == arg.tagName && fn_Is2(this.attrs, arg.attrs);
  }
  range(arg, arg2 = arg) {
    if (arg >= arg2) throw new RangeError("Mark decorations may not be empty");
    return super.range(arg, arg2);
  }
}

Class_Oe.prototype.point = !1;

class Class_Pe extends Class_W2 {
  constructor(arg) {
    super(-2e8, -2e8, null, arg);
  }
  eq(arg) {
    return arg instanceof Class_Pe && this.spec.class == arg.spec.class && fn_Is2(this.spec.attributes, arg.spec.attributes);
  }
  range(arg, arg2 = arg) {
    if (arg2 != arg) throw new RangeError("Line decoration ranges must be zero-length");
    return super.range(arg, arg2);
  }
}

Class_Pe.prototype.mapMode = const_Z.TrackBefore, Class_Pe.prototype.point = !0;

class Class_Ht2 extends Class_W2 {
  constructor(arg, arg2, arg3, block, arg4, isReplace) {
    super(arg2, arg3, arg4, arg), this.block = block, this.isReplace = isReplace, this.mapMode = block ? arg2 <= 0 ? const_Z.TrackBefore : const_Z.TrackAfter : const_Z.TrackDel;
  }
  get type() {
    return this.startSide != this.endSide ? const_q.WidgetRange : this.startSide <= 0 ? const_q.WidgetBefore : const_q.WidgetAfter;
  }
  get heightRelevant() {
    return this.block || !!this.widget && (this.widget.estimatedHeight >= 5 || this.widget.lineBreaks > 0);
  }
  eq(arg) {
    return arg instanceof Class_Ht2 && fn_dl(this.widget, arg.widget) && this.block == arg.block && this.startSide == arg.startSide && this.endSide == arg.endSide;
  }
  range(arg, arg2 = arg) {
    if (this.isReplace && (arg > arg2 || arg == arg2 && this.startSide > 0 && this.endSide <= 0)) throw new RangeError("Invalid range for replacement decoration");
    if (!this.isReplace && arg2 != arg) throw new RangeError("Widget decorations can only have zero-length ranges");
    return super.range(arg, arg2);
  }
}

Class_Ht2.prototype.point = !0;

function fn_xr(arg, arg2 = !1) {
  let {
    inclusiveStart,
    inclusiveEnd
  } = arg;
  return inclusiveStart == null && (inclusiveStart = arg.inclusive), inclusiveEnd == null && (inclusiveEnd = arg.inclusive), {
    start: inclusiveStart ?? arg2,
    end: inclusiveEnd ?? arg2
  };
}

function fn_dl(arg, arg2) {
  return arg == arg2 || !!(arg && arg2 && arg.compare(arg2));
}

function fn_Qt2(arg, arg2, arg3, arg4 = 0) {
  let value = arg3.length - 1;
  value >= 0 && arg3[value] + arg4 >= arg ? arg3[value] = Math.max(arg3[value], arg2) : arg3.push(arg, arg2);
}

class Class_Me extends Class_Wt {
  constructor(tagName, attributes, rank) {
    super(), this.tagName = tagName, this.attributes = attributes, this.rank = rank;
  }
  eq(arg) {
    return arg == this || arg instanceof Class_Me && this.tagName == arg.tagName && fn_Is2(this.attributes, arg.attributes);
  }
  static create(arg) {
    return new Class_Me(arg.tagName, arg.attributes || const_ri, arg.rank == null ? 50 : Math.max(0, Math.min(arg.rank, 100)));
  }
  static set(arg, arg2 = !1) {
    return Class_T.of(arg, arg2);
  }
}

Class_Me.prototype.startSide = Class_Me.prototype.endSide = -1;

const fn_V = arg => arg.nodeType == 1;

const fn_ee = arg => arg.nodeType == 3;

function fn_Te2(arg) {
  let value;
  return arg.nodeType == 11 ? value = arg.getSelection ? arg : arg.ownerDocument : value = arg, value.getSelection();
}

function fn_as(arg, arg2) {
  return arg2 ? arg == arg2 || arg.contains(arg2.nodeType != 1 ? arg2.parentNode : arg2) : !1;
}

function fn_xe(arg, arg2) {
  if (!arg2.anchorNode) return !1;
  try {
    return fn_as(arg, arg2.anchorNode);
  } catch {
    return !1;
  }
}

function fn_Je(arg) {
  return fn_ee(arg) ? fn_De(arg, 0, arg.nodeValue.length).getClientRects() : fn_V(arg) ? arg.getClientRects() : [];
}

function fn_ye2(arg, arg2, arg3, arg4) {
  return arg3 ? fn_gn(arg, arg2, arg3, arg4, -1) || fn_gn(arg, arg2, arg3, arg4, 1) : !1;
}

function fn_Ot(previousSibling) {
  for (var count = 0;; count++) if (previousSibling = previousSibling.previousSibling, !previousSibling) return count;
}

function fn_oi(arg) {
  return fn_V(arg) && /^(DIV|P|LI|UL|OL|BLOCKQUOTE|DD|DT|H\d|SECTION|PRE)$/.test(arg.nodeName);
}

function fn_gn(arg, arg2, arg3, arg4, arg5) {
  for (;;) {
    if (arg == arg3 && arg2 == arg4) return !0;
    if (arg2 == (arg5 < 0 ? 0 : fn_kt(arg))) {
      if (arg.nodeName == "DIV") return !1;
      let parentNode = arg.parentNode;
      if (!parentNode || !fn_V(parentNode)) return !1;
      arg2 = fn_Ot(arg) + (arg5 < 0 ? 0 : 1), arg = parentNode;
    } else if (fn_V(arg)) {
      if (arg = arg.childNodes[arg2 + (arg5 < 0 ? -1 : 0)], fn_V(arg) && (arg.nodeName == "IMG" || arg.nodeName == "BR" || arg.contentEditable == "false")) return !1;
      arg2 = arg5 < 0 ? fn_kt(arg) : 0;
    } else return !1;
  }
}

function fn_kt(arg) {
  return fn_ee(arg) ? arg.nodeValue.length : arg.childNodes.length;
}

function fn_li(arg, arg2) {
  let {
    left,
    right
  } = arg;
  if (left == right) return arg;
  let right2 = arg2 ? left : right;
  return {
    left: right2,
    right: right2,
    top: arg.top,
    bottom: arg.bottom
  };
}

function fn_pl(arg) {
  let visualViewport = arg.visualViewport;
  return visualViewport ? {
    left: 0,
    right: visualViewport.width,
    top: 0,
    bottom: visualViewport.height
  } : {
    left: 0,
    right: arg.innerWidth,
    top: 0,
    bottom: arg.innerHeight
  };
}

function fn_yr(arg, arg2) {
  let scaleX = arg2.width / arg.offsetWidth,
    scaleY = arg2.height / arg.offsetHeight;
  return (scaleX > .995 && scaleX < 1.005 || !isFinite(scaleX) || Math.abs(arg2.width - arg.offsetWidth) < 1) && (scaleX = 1), (scaleY > .995 && scaleY < 1.005 || !isFinite(scaleY) || Math.abs(arg2.height - arg.offsetHeight) < 1) && (scaleY = 1), {
    scaleX,
    scaleY
  };
}

function fn_gl(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8) {
  let ownerDocument = arg.ownerDocument,
    defaultView = ownerDocument.defaultView || window;
  for (let assignedSlot = arg, value = !1; assignedSlot && !value;) if (fn_V(assignedSlot)) {
    let value2,
      value3 = assignedSlot == ownerDocument.body,
      scaleX = 1,
      scaleY = 1,
      value4 = !0,
      value5 = !0;
    if (value3) value2 = fn_pl(defaultView);else {
      let value6 = getComputedStyle(assignedSlot);
      if (/^(fixed|sticky)$/.test(value6.position) && (value = !0), (assignedSlot.scrollHeight <= assignedSlot.clientHeight || !/auto|scroll/.test(value6.overflowY)) && (value5 = !1), (assignedSlot.scrollWidth <= assignedSlot.clientWidth || !/auto|scroll/.test(value6.overflowX)) && (value4 = !1), !value4 && !value5) {
        assignedSlot = assignedSlot.assignedSlot || assignedSlot.parentNode;
        continue;
      }
      let boundingClientRect = assignedSlot.getBoundingClientRect();
      ({
        scaleX,
        scaleY
      } = fn_yr(assignedSlot, boundingClientRect)), value2 = {
        left: boundingClientRect.left,
        right: boundingClientRect.left + assignedSlot.clientWidth * scaleX,
        top: boundingClientRect.top,
        bottom: boundingClientRect.top + assignedSlot.clientHeight * scaleY
      };
    }
    let count = 0,
      count2 = 0;
    if (value5) if (arg5 == "nearest") arg2.top < value2.top + arg7 ? (count2 = arg2.top - (value2.top + arg7), arg3 > 0 && arg2.bottom > value2.bottom + count2 && (count2 = arg2.bottom - value2.bottom + arg7)) : arg2.bottom > value2.bottom - arg7 && (count2 = arg2.bottom - value2.bottom + arg7, arg3 < 0 && arg2.top - count2 < value2.top && (count2 = arg2.top - (value2.top + arg7)));else {
      let value6 = arg2.bottom - arg2.top,
        value7 = value2.bottom - value2.top;
      count2 = (arg5 == "center" && value6 <= value7 ? arg2.top + value6 / 2 - value7 / 2 : arg5 == "start" || arg5 == "center" && arg3 < 0 ? arg2.top - arg7 : arg2.bottom - value7 + arg7) - value2.top;
    }
    if (value4 && (arg4 == "nearest" ? arg2.left < value2.left + arg6 ? (count = arg2.left - (value2.left + arg6), arg3 > 0 && arg2.right > value2.right + count && (count = arg2.right - value2.right + arg6)) : arg2.right > value2.right - arg6 && (count = arg2.right - value2.right + arg6, arg3 < 0 && arg2.left < value2.left + count && (count = arg2.left - (value2.left + arg6))) : count = (arg4 == "center" ? arg2.left + (arg2.right - arg2.left) / 2 - (value2.right - value2.left) / 2 : arg4 == "start" == arg8 ? arg2.left - arg6 : arg2.right - (value2.right - value2.left) + arg6) - value2.left), count || count2) if (value3) defaultView.scrollBy(count, count2);else {
      let count3 = 0,
        count4 = 0;
      if (count2) {
        let scrollTop = assignedSlot.scrollTop;
        assignedSlot.scrollTop += count2 / scaleY, count4 = (assignedSlot.scrollTop - scrollTop) * scaleY;
      }
      if (count) {
        let scrollLeft = assignedSlot.scrollLeft;
        assignedSlot.scrollLeft += count / scaleX, count3 = (assignedSlot.scrollLeft - scrollLeft) * scaleX;
      }
      arg2 = {
        left: arg2.left - count3,
        top: arg2.top - count4,
        right: arg2.right - count3,
        bottom: arg2.bottom - count4
      }, count3 && Math.abs(count3 - count) < 1 && (arg4 = "nearest"), count4 && Math.abs(count4 - count2) < 1 && (arg5 = "nearest");
    }
    if (value3) break;
    (arg2.top < value2.top || arg2.bottom > value2.bottom || arg2.left < value2.left || arg2.right > value2.right) && (arg2 = {
      left: Math.max(arg2.left, value2.left),
      right: Math.min(arg2.right, value2.right),
      top: Math.max(arg2.top, value2.top),
      bottom: Math.min(arg2.bottom, value2.bottom)
    }), assignedSlot = assignedSlot.assignedSlot || assignedSlot.parentNode;
  } else if (assignedSlot.nodeType == 11) assignedSlot = assignedSlot.host;else break;
}

function fn_kr(arg, arg2 = !0) {
  let ownerDocument = arg.ownerDocument,
    value = null,
    value2 = null;
  for (let parentNode = arg.parentNode; parentNode && !(parentNode == ownerDocument.body || (!arg2 || value) && value2);) if (fn_V(parentNode)) !value2 && parentNode.scrollHeight > parentNode.clientHeight && /scroll|auto/.test(getComputedStyle(parentNode).overflowY) && (value2 = parentNode), arg2 && !value && parentNode.scrollWidth > parentNode.clientWidth && /scroll|auto/.test(getComputedStyle(parentNode).overflowX) && (value = parentNode), parentNode = parentNode.assignedSlot || parentNode.parentNode;else if (parentNode.nodeType == 11) parentNode = parentNode.host;else break;
  return {
    x: value,
    y: value2
  };
}

class Class_ml {
  constructor() {
    this.anchorNode = null, this.anchorOffset = 0, this.focusNode = null, this.focusOffset = 0;
  }
  eq(arg) {
    return this.anchorNode == arg.anchorNode && this.anchorOffset == arg.anchorOffset && this.focusNode == arg.focusNode && this.focusOffset == arg.focusOffset;
  }
  setRange(arg) {
    let {
      anchorNode,
      focusNode
    } = arg;
    this.set(anchorNode, Math.min(arg.anchorOffset, anchorNode ? fn_kt(anchorNode) : 0), focusNode, Math.min(arg.focusOffset, focusNode ? fn_kt(focusNode) : 0));
  }
  set(anchorNode, anchorOffset, focusNode, focusOffset) {
    this.anchorNode = anchorNode, this.anchorOffset = anchorOffset, this.focusNode = focusNode, this.focusOffset = focusOffset;
  }
}

function fn_Sr(arg) {
  let list = [];
  for (let node = arg; node; node = node.nodeType == 11 ? node.host : node.parentNode) fn_V(node) && list.push({
    node,
    left: node.scrollLeft,
    top: node.scrollTop
  });
  return list;
}

function fn_vr(arg, arg2 = !0) {
  for (let {
    node,
    left,
    top
  } of arg) arg2 && node.scrollTop != top && (node.scrollTop = top), node.scrollLeft != left && (node.scrollLeft = left);
}

let const_Lt = null;

const_x.safari && const_x.safari_version >= 26 && (const_Lt = !1);

function fn_Cr(arg) {
  if (arg.setActive) return arg.setActive();
  if (const_Lt) return arg.focus(const_Lt);
  let value = fn_Sr(arg);
  arg.focus(const_Lt == null ? {
    get preventScroll() {
      return const_Lt = {
        preventScroll: !0
      }, !0;
    }
  } : void 0), const_Lt || (const_Lt = !1, fn_vr(value));
}

let const_mn;

function fn_De(arg, arg2, arg3 = arg2) {
  let value = const_mn || (const_mn = document.createRange());
  return value.setEnd(arg, arg3), value.setStart(arg, arg2), value;
}

function fn_Zt(arg, code, keyCode, arg2) {
  let value = {
    key: code,
    code,
    keyCode,
    which: keyCode,
    cancelable: !0
  };
  arg2 && ({
    altKey: value.altKey,
    ctrlKey: value.ctrlKey,
    shiftKey: value.shiftKey,
    metaKey: value.metaKey
  } = arg2);
  let keyboardEvent = new KeyboardEvent("keydown", value);
  keyboardEvent.synthetic = !0, arg.dispatchEvent(keyboardEvent);
  let keyboardEvent2 = new KeyboardEvent("keyup", value);
  return keyboardEvent2.synthetic = !0, arg.dispatchEvent(keyboardEvent2), keyboardEvent.defaultPrevented || keyboardEvent2.defaultPrevented;
}

function fn_bl(assignedSlot) {
  for (; assignedSlot;) {
    if (assignedSlot && (assignedSlot.nodeType == 9 || assignedSlot.nodeType == 11 && assignedSlot.host)) return assignedSlot;
    assignedSlot = assignedSlot.assignedSlot || assignedSlot.parentNode;
  }
  return null;
}

function fn_wl(arg, arg2) {
  let focusNode = arg2.focusNode,
    focusOffset = arg2.focusOffset;
  if (!focusNode || arg2.anchorNode != focusNode || arg2.anchorOffset != focusOffset) return !1;
  for (focusOffset = Math.min(focusOffset, fn_kt(focusNode));;) if (focusOffset) {
    if (!fn_V(focusNode)) return !1;
    let value = focusNode.childNodes[focusOffset - 1];
    value.contentEditable == "false" ? focusOffset-- : (focusNode = value, focusOffset = fn_kt(focusNode));
  } else {
    if (focusNode == arg) return !0;
    focusOffset = fn_Ot(focusNode), focusNode = focusNode.parentNode;
  }
}

function fn_Ar(arg) {
  return arg instanceof Window ? arg.pageYOffset > Math.max(0, arg.document.documentElement.scrollHeight - arg.innerHeight - 4) : arg.scrollTop > Math.max(1, arg.scrollHeight - arg.clientHeight - 4);
}

function fn_Mr2(arg, arg2) {
  for (let node = arg, offset = arg2;;) {
    if (fn_ee(node) && offset > 0) return {
      node,
      offset
    };
    if (fn_V(node) && offset > 0) {
      if (node.contentEditable == "false") return null;
      node = node.childNodes[offset - 1], offset = fn_kt(node);
    } else if (node.parentNode && !fn_oi(node)) offset = fn_Ot(node), node = node.parentNode;else return null;
  }
}

function fn_Tr2(arg, arg2) {
  for (let node = arg, offset = arg2;;) {
    if (fn_ee(node) && offset < node.nodeValue.length) return {
      node,
      offset
    };
    if (fn_V(node) && offset < node.childNodes.length) {
      if (node.contentEditable == "false") return null;
      node = node.childNodes[offset], offset = 0;
    } else if (node.parentNode && !fn_oi(node)) offset = fn_Ot(node) + 1, node = node.parentNode;else return null;
  }
}

class Class_st {
  constructor(node, offset, precise = !0) {
    this.node = node, this.offset = offset, this.precise = precise;
  }
  static before(arg, arg2) {
    return new Class_st(arg.parentNode, fn_Ot(arg), arg2);
  }
  static after(arg, arg2) {
    return new Class_st(arg.parentNode, fn_Ot(arg) + 1, arg2);
  }
}

export var const_E = function (arg) {
  return arg[arg.LTR = 0] = "LTR", arg[arg.RTL = 1] = "RTL", arg;
}(const_E || (const_E = {}));

const LTR = const_E.LTR;

const RTL = const_E.RTL;

function fn_Dr(arg) {
  let list = [];
  for (let count = 0; count < arg.length; count++) list.push(1 << +arg[count]);
  return list;
}

const const_xl = fn_Dr("88888888888888888888888888888888888666888888787833333333337888888000000000000000000000000008888880000000000000000000000000088888888888888888888888888888888888887866668888088888663380888308888800000000000000000000000800000000000000000000000000000008");

const const_yl = fn_Dr("4444448826627288999999999992222222222222222222222222222222222222222222222229999999999999999999994444444444644222822222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222999999949999999229989999223333333333");

const const_fs = Object.create(null);

const const_lt2 = [];

for (let item of ["()", "[]", "{}"]) {
  let value = item.charCodeAt(0),
    value2 = item.charCodeAt(1);
  const_fs[value] = value2, const_fs[value2] = -value;
}

function fn_Or2(arg) {
  return arg <= 247 ? const_xl[arg] : 1424 <= arg && arg <= 1524 ? 2 : 1536 <= arg && arg <= 1785 ? const_yl[arg - 1536] : 1774 <= arg && arg <= 2220 ? 4 : 8192 <= arg && arg <= 8204 ? 256 : 64336 <= arg && arg <= 65023 ? 4 : 1;
}

const const_kl = /[\u0590-\u05f4\u0600-\u06ff\u0700-\u08ac\ufb50-\ufdff]/;

class Class_ft {
  get dir() {
    return this.level % 2 ? RTL : LTR;
  }
  constructor(from, to, level) {
    this.from = from, this.to = to, this.level = level;
  }
  side(arg, arg2) {
    return this.dir == arg2 == arg ? this.to : this.from;
  }
  forward(arg, arg2) {
    return arg == (this.dir == arg2);
  }
  static find(arg, arg2, arg3, arg4) {
    let value = -1;
    for (let count = 0; count < arg.length; count++) {
      let value2 = arg[count];
      if (value2.from <= arg2 && value2.to >= arg2) {
        if (value2.level == arg3) return count;
        (value < 0 || (arg4 != 0 ? arg4 < 0 ? value2.from < arg2 : value2.to > arg2 : arg[value].level > value2.level)) && (value = count);
      }
    }
    if (value < 0) throw new RangeError("Index out of range");
    return value;
  }
}

function fn_Pr2(arg, arg2) {
  if (arg.length != arg2.length) return !1;
  for (let count = 0; count < arg.length; count++) {
    let value = arg[count],
      value2 = arg2[count];
    if (value.from != value2.from || value.to != value2.to || value.direction != value2.direction || !fn_Pr2(value.inner, value2.inner)) return !1;
  }
  return !0;
}

const const_R = [];

function fn_Sl2(arg, arg2, arg3, arg4, arg5) {
  for (let count = 0; count <= arg4.length; count++) {
    let value = count ? arg4[count - 1].to : arg2,
      value2 = count < arg4.length ? arg4[count].from : arg3,
      value3 = count ? 256 : arg5;
    for (let value4 = value, value5 = value3, value6 = value3; value4 < value2; value4++) {
      let value7 = fn_Or2(arg.charCodeAt(value4));
      value7 == 512 ? value7 = value5 : value7 == 8 && value6 == 4 && (value7 = 16), const_R[value4] = value7 == 4 ? 2 : value7, value7 & 7 && (value6 = value7), value5 = value7;
    }
    for (let value4 = value, value5 = value3, value6 = value3; value4 < value2; value4++) {
      let value7 = const_R[value4];
      if (value7 == 128) value4 < value2 - 1 && value5 == const_R[value4 + 1] && value5 & 24 ? value7 = const_R[value4] = value5 : const_R[value4] = 256;else if (value7 == 64) {
        let value8 = value4 + 1;
        for (; value8 < value2 && const_R[value8] == 64;) value8++;
        let value9 = value4 && value5 == 8 || value8 < arg3 && const_R[value8] == 8 ? value6 == 1 ? 1 : 8 : 256;
        for (let value10 = value4; value10 < value8; value10++) const_R[value10] = value9;
        value4 = value8 - 1;
      } else value7 == 8 && value6 == 1 && (const_R[value4] = 1);
      value5 = value7, value7 & 7 && (value6 = value7);
    }
  }
}

function fn_vl(arg, arg2, arg3, arg4, arg5) {
  let value = arg5 == 1 ? 2 : 1;
  for (let count = 0, count2 = 0, count3 = 0; count <= arg4.length; count++) {
    let value2 = count ? arg4[count - 1].to : arg2,
      value3 = count < arg4.length ? arg4[count].from : arg3;
    for (let value4 = value2, value5, value6, value7; value4 < value3; value4++) if (value6 = const_fs[value5 = arg.charCodeAt(value4)]) {
      if (value6 < 0) {
        for (let value8 = count2 - 3; value8 >= 0; value8 -= 3) if (const_lt2[value8 + 1] == -value6) {
          let value9 = const_lt2[value8 + 2],
            value10 = value9 & 2 ? arg5 : value9 & 4 ? value9 & 1 ? value : arg5 : 0;
          value10 && (const_R[value4] = const_R[const_lt2[value8]] = value10), count2 = value8;
          break;
        }
      } else {
        if (const_lt2.length == 189) break;
        const_lt2[count2++] = value4, const_lt2[count2++] = value5, const_lt2[count2++] = count3;
      }
    } else if ((value7 = const_R[value4]) == 2 || value7 == 1) {
      let value8 = value7 == arg5;
      count3 = value8 ? 0 : 1;
      for (let value9 = count2 - 3; value9 >= 0; value9 -= 3) {
        let value10 = const_lt2[value9 + 2];
        if (value10 & 2) break;
        if (value8) const_lt2[value9 + 2] |= 2;else {
          if (value10 & 4) break;
          const_lt2[value9 + 2] |= 4;
        }
      }
    }
  }
}

function fn_Cl2(arg, arg2, arg3, arg4) {
  for (let count = 0, value = arg4; count <= arg3.length; count++) {
    let value2 = count ? arg3[count - 1].to : arg,
      value3 = count < arg3.length ? arg3[count].from : arg2;
    for (let value4 = value2; value4 < value3;) {
      let value5 = const_R[value4];
      if (value5 == 256) {
        let to = value4 + 1;
        for (;;) if (to == value3) {
          if (count == arg3.length) break;
          to = arg3[count++].to, value3 = count < arg3.length ? arg3[count].from : arg2;
        } else if (const_R[to] == 256) to++;else break;
        let value6 = value == 1,
          value7 = (to < arg2 ? const_R[to] : arg4) == 1,
          value8 = value6 == value7 ? value6 ? 1 : 2 : arg4;
        for (let from = to, value9 = count, value10 = value9 ? arg3[value9 - 1].to : arg; from > value4;) from == value10 && (from = arg3[--value9].from, value10 = value9 ? arg3[value9 - 1].to : arg), const_R[--from] = value8;
        value4 = to;
      } else value = value5, value4++;
    }
  }
}

function fn_cs(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
  let value = arg4 % 2 ? 2 : 1;
  if (arg4 % 2 == arg5 % 2) for (let to = arg2, count = 0; to < arg3;) {
    let value2 = !0,
      value3 = !1;
    if (count == arg6.length || to < arg6[count].from) {
      let value6 = const_R[to];
      value6 != value && (value2 = !1, value3 = value6 == 16);
    }
    let value4 = !value2 && value == 1 ? [] : null,
      value5 = value2 ? arg4 : arg4 + 1,
      to2 = to;
    t: for (;;) if (count < arg6.length && to2 == arg6[count].from) {
      if (value3) break t;
      let value6 = arg6[count];
      if (!value2) for (let to3 = value6.to, value7 = count + 1;;) {
        if (to3 == arg3) break t;
        if (value7 < arg6.length && arg6[value7].from == to3) to3 = arg6[value7++].to;else {
          if (const_R[to3] == value) break t;
          break;
        }
      }
      if (count++, value4) value4.push(value6);else {
        value6.from > to && arg7.push(new Class_ft(to, value6.from, value5));
        let value7 = value6.direction == LTR != !(value5 % 2);
        fn_us(arg, value7 ? arg4 + 1 : arg4, arg5, value6.inner, value6.from, value6.to, arg7), to = value6.to;
      }
      to2 = value6.to;
    } else {
      if (to2 == arg3 || (value2 ? const_R[to2] != value : const_R[to2] == value)) break;
      to2++;
    }
    value4 ? fn_cs(arg, to, to2, arg4 + 1, arg5, value4, arg7) : to < to2 && arg7.push(new Class_ft(to, to2, value5)), to = to2;
  } else for (let from = arg3, length = arg6.length; from > arg2;) {
    let value2 = !0,
      value3 = !1;
    if (!length || from > arg6[length - 1].to) {
      let value6 = const_R[from - 1];
      value6 != value && (value2 = !1, value3 = value6 == 16);
    }
    let value4 = !value2 && value == 1 ? [] : null,
      value5 = value2 ? arg4 : arg4 + 1,
      from2 = from;
    t: for (;;) if (length && from2 == arg6[length - 1].to) {
      if (value3) break t;
      let value6 = arg6[--length];
      if (!value2) for (let from3 = value6.from, value7 = length;;) {
        if (from3 == arg2) break t;
        if (value7 && arg6[value7 - 1].to == from3) from3 = arg6[--value7].from;else {
          if (const_R[from3 - 1] == value) break t;
          break;
        }
      }
      if (value4) value4.push(value6);else {
        value6.to < from && arg7.push(new Class_ft(value6.to, from, value5));
        let value7 = value6.direction == LTR != !(value5 % 2);
        fn_us(arg, value7 ? arg4 + 1 : arg4, arg5, value6.inner, value6.from, value6.to, arg7), from = value6.from;
      }
      from2 = value6.from;
    } else {
      if (from2 == arg2 || (value2 ? const_R[from2 - 1] != value : const_R[from2 - 1] == value)) break;
      from2--;
    }
    value4 ? fn_cs(arg, from2, from, arg4 + 1, arg5, value4, arg7) : from2 < from && arg7.push(new Class_ft(from2, from, value5)), from = from2;
  }
}

function fn_us(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
  let value = arg2 % 2 ? 2 : 1;
  fn_Sl2(arg, arg5, arg6, arg4, value), fn_vl(arg, arg5, arg6, arg4, value), fn_Cl2(arg5, arg6, arg4, value), fn_cs(arg, arg5, arg6, arg2, arg3, arg4, arg7);
}

function fn_Al(arg, arg2, arg3) {
  if (!arg) return [new Class_ft(0, 0, arg2 == RTL ? 1 : 0)];
  if (arg2 == LTR && !arg3.length && !const_kl.test(arg)) return fn_Rr2(arg.length);
  if (arg3.length) for (; arg.length > const_R.length;) const_R[const_R.length] = 256;
  let list = [],
    value = arg2 == LTR ? 0 : 1;
  return fn_us(arg, value, value, arg3, 0, arg.length, list), list;
}

function fn_Rr2(arg) {
  return [new Class_ft(0, arg, 0)];
}

let const_Br = "";

function fn_Ml(arg, arg2, arg3, arg4, arg5) {
  var bidiLevel;
  if (!arg.length) return null;
  let value = arg4.head - arg.from,
    value2;
  if (arg4.head == arg.from && arg4.assoc < 0) {
    if (!arg5) return null;
    value = arg2[value2 = 0].side(!1, arg3);
  } else if (arg4.head == arg.to && arg4.assoc > 0) {
    if (arg5) return null;
    value = arg2[value2 = arg2.length - 1].side(!0, arg3);
  } else value2 = Class_ft.find(arg2, value, (bidiLevel = arg4.bidiLevel) !== null && bidiLevel !== void 0 ? bidiLevel : -1, arg4.assoc);
  let value3 = arg2[value2],
    value4 = value3.side(arg5, arg3);
  if (value == value4) {
    let value7 = value2 += arg5 ? 1 : -1;
    if (value7 < 0 || value7 >= arg2.length) return null;
    value3 = arg2[value2 = value7], value = value3.side(!arg5, arg3), value4 = value3.side(arg5, arg3);
  }
  let value5 = fn_it(arg.text, value, value3.forward(arg5, arg3));
  (value5 < value3.from || value5 > value3.to) && (value5 = value4), const_Br = arg.text.slice(Math.min(value, value5), Math.max(value, value5));
  let value6 = value2 == (arg5 ? arg2.length - 1 : 0) ? null : arg2[value2 + (arg5 ? 1 : -1)];
  if (value5 == value4) {
    if (!value6) return arg5 ? Class_w.cursor(arg.to, 1) : Class_w.cursor(arg.from, -1);
    if (value6.level + (arg5 ? 0 : 1) < value3.level) return Class_w.cursor(value6.side(!arg5, arg3) + arg.from, value6.forward(arg5, arg3) ? 1 : -1, value6.level);
  }
  return Class_w.cursor(value5 + arg.from, value3.forward(arg5, arg3) ? -1 : 1, value3.level);
}

function fn_Tl(arg, arg2, arg3) {
  for (let value = arg2; value < arg3; value++) {
    let value2 = fn_Or2(arg.charCodeAt(value));
    if (value2 == 1) return LTR;
    if (value2 == 2 || value2 == 4) return RTL;
  }
}

const const_Lr = Class_y.define();

const const_Er = Class_y.define();

const const_Ir = Class_y.define();

const const_Nr = Class_y.define();

const const_ds = Class_y.define();

const const_Wr2 = Class_y.define();

const const_Hr2 = Class_y.define();

const const_Ws = Class_y.define();

const const_Hs = Class_y.define();

const const_Fr2 = Class_y.define({
  combine: arg => arg.some(item => item)
});

const const_Vr = Class_y.define({
  combine: arg => arg.some(item => item)
});

const const_zr = Class_y.define();

class Class__t {
  constructor(range, arg, arg2, yMargin, xMargin, isSnapshot = !1) {
    this.range = range, this.y = arg, this.x = arg2, this.yMargin = yMargin, this.xMargin = xMargin, this.isSnapshot = isSnapshot;
  }
  map(arg) {
    return arg.empty ? this : new Class__t(this.range.map(arg), this.y, this.x, this.yMargin, this.xMargin, this.isSnapshot);
  }
  clip(arg) {
    return this.range.to <= arg.doc.length ? this : new Class__t(Class_w.cursor(arg.doc.length), this.y, this.x, this.yMargin, this.xMargin, this.isSnapshot);
  }
}

const const_He = Class_H.define({
  map: (arg, arg2) => arg.map(arg2)
});

const const_Kr = Class_H.define();

function fn_ct(arg, arg2, arg3) {
  let value = arg.facet(const_Nr);
  value.length ? value[0](arg2) : window.onerror && window.onerror(String(arg2), arg3, void 0, void 0, arg2) || (arg3 ? console.error(arg3 + ":", arg2) : console.error(arg2));
}

const const_mt = Class_y.define({
  combine: arg => arg.length ? arg[0] : !0
});

let const_Dl = 0;

const const_jt = Class_y.define({
  combine(arg) {
    return arg.filter((item, index) => {
      for (let count = 0; count < index; count++) if (arg[count].plugin == item.plugin) return !1;
      return !0;
    });
  }
});

class Class_ut {
  constructor(id, create, domEventHandlers, domEventObservers, arg) {
    this.id = id, this.create = create, this.domEventHandlers = domEventHandlers, this.domEventObservers = domEventObservers, this.baseExtensions = arg(this), this.extension = this.baseExtensions.concat(const_jt.of({
      plugin: this,
      arg: void 0
    }));
  }
  of(arg) {
    return this.baseExtensions.concat(const_jt.of({
      plugin: this,
      arg
    }));
  }
  static define(arg, arg2) {
    const {
      eventHandlers,
      eventObservers,
      provide,
      decorations
    } = arg2 || {};
    return new Class_ut(const_Dl++, arg, eventHandlers, eventObservers, arg3 => {
      let list = [];
      return decorations && list.push(const_yi.of(arg4 => {
        let value = arg4.plugin(arg3);
        return value ? decorations(value) : Class_W2.none;
      })), provide && list.push(provide(arg3)), list;
    });
  }
  static fromClass(arg, arg2) {
    return Class_ut.define((arg3, arg4) => new arg(arg3, arg4), arg2);
  }
}

class Class_Ri {
  constructor(spec) {
    this.spec = spec, this.mustUpdate = null, this.value = null;
  }
  get plugin() {
    return this.spec && this.spec.plugin;
  }
  update(arg) {
    if (this.value) {
      if (this.mustUpdate) {
        let mustUpdate = this.mustUpdate;
        if (this.mustUpdate = null, this.value.update) try {
          this.value.update(mustUpdate);
        } catch (error) {
          if (fn_ct(mustUpdate.state, error, "CodeMirror plugin crashed"), this.value.destroy) try {
            this.value.destroy();
          } catch {}
          this.deactivate();
        }
      }
    } else if (this.spec) try {
      this.value = this.spec.plugin.create(arg, this.spec.arg);
    } catch (error) {
      fn_ct(arg.state, error, "CodeMirror plugin crashed"), this.deactivate();
    }
    return this;
  }
  destroy(arg) {
    var value;
    if (!((value = this.value) === null || value === void 0) && value.destroy) try {
      this.value.destroy();
    } catch (error) {
      fn_ct(arg.state, error, "CodeMirror plugin crashed");
    }
  }
  deactivate() {
    this.spec = this.value = null;
  }
}

const const_qr = Class_y.define();

const const_Fs2 = Class_y.define();

const const_yi = Class_y.define();

const const_Sr = Class_y.define();

const const_Vs = Class_y.define();

const const_Re = Class_y.define();

const const_jr = Class_y.define();

function fn_bn(arg, arg2) {
  let value = arg.state.facet(const_jr);
  if (!value.length) return value;
  let value2 = value.map(item => item instanceof Function ? item(arg) : item),
    list = [];
  return Class_T.spans(value2, arg2.from, arg2.to, {
    point() {},
    span(arg3, arg4, arg5, arg6) {
      let from = arg3 - arg2.from,
        to = arg4 - arg2.from,
        inner = list;
      for (let value3 = arg5.length - 1; value3 >= 0; value3--, arg6--) {
        let bidiIsolate = arg5[value3].spec.bidiIsolate,
          value4;
        if (arg6 > 0 && inner.length && (value4 = inner[inner.length - 1]).to == from && value4.direction == bidiIsolate) value4.to = to, inner = value4.inner;else {
          let value5 = {
            from,
            to,
            direction: bidiIsolate,
            inner: []
          };
          inner.push(value5), inner = value5.inner;
        }
      }
    }
  }), fn_Gr2(arg2.text, list);
}

function fn_Gr2(arg, arg2) {
  for (let item of arg2) {
    if (item.direction == null) {
      for (let from = item.from, count = 0; from < item.to; count++) {
        let value = count < item.inner.length ? item.inner[count] : null,
          direction = fn_Tl(arg, from, value ? value.from : item.to);
        if (direction) {
          item.direction = direction;
          break;
        }
        if (!value) break;
        from = value.to;
      }
      item.direction == null && (item.direction = const_E.LTR);
    }
    fn_Gr2(arg, item.inner);
  }
  return arg2;
}

const const_Ur2 = Class_y.define();

function fn_Yr2(arg) {
  let left = 0,
    right = 0,
    top = 0,
    bottom = 0;
  for (let item of arg.state.facet(const_Ur2)) {
    let value = item(arg);
    value && (value.left != null && (left = Math.max(left, value.left)), value.right != null && (right = Math.max(right, value.right)), value.top != null && (top = Math.max(top, value.top)), value.bottom != null && (bottom = Math.max(bottom, value.bottom)));
  }
  return {
    left,
    right,
    top,
    bottom
  };
}

const const_ge = Class_y.define();

class Class__ {
  constructor(fromA, toA, fromB, toB) {
    this.fromA = fromA, this.toA = toA, this.fromB = fromB, this.toB = toB;
  }
  join(arg) {
    return new Class__(Math.min(this.fromA, arg.fromA), Math.max(this.toA, arg.toA), Math.min(this.fromB, arg.fromB), Math.max(this.toB, arg.toB));
  }
  addToSet(arg) {
    let length = arg.length,
      value = this;
    for (; length > 0; length--) {
      let value2 = arg[length - 1];
      if (!(value2.fromA > value.toA)) {
        if (value2.toA < value.fromA) break;
        value = value.join(value2), arg.splice(length - 1, 1);
      }
    }
    return arg.splice(length, 0, value), arg;
  }
  static extendWithRanges(arg, arg2) {
    if (arg2.length == 0) return arg;
    let list = [];
    for (let count = 0, count2 = 0, count3 = 0;;) {
      let value = count < arg.length ? arg[count].fromB : 1e9,
        value2 = count2 < arg2.length ? arg2[count2] : 1e9,
        value3 = Math.min(value, value2);
      if (value3 == 1e9) break;
      let value4 = value3 + count3,
        value5 = value3,
        value6 = value4;
      for (;;) if (count2 < arg2.length && arg2[count2] <= value5) {
        let value7 = arg2[count2 + 1];
        count2 += 2, value5 = Math.max(value5, value7);
        for (let value8 = count; value8 < arg.length && arg[value8].fromB <= value5; value8++) count3 = arg[value8].toA - arg[value8].toB;
        value6 = Math.max(value6, value7 + count3);
      } else if (count < arg.length && arg[count].fromB <= value5) {
        let value7 = arg[count++];
        value5 = Math.max(value5, value7.toB), value6 = Math.max(value6, value7.toA), count3 = value7.toA - value7.toB;
      } else break;
      list.push(new Class__(value4, value6, value3, value5));
    }
    return list;
  }
}

class Class_hi {
  constructor(view, state, transactions) {
    this.view = view, this.state = state, this.transactions = transactions, this.flags = 0, this.startState = view.state, this.changes = Class_F.empty(this.startState.doc.length);
    for (let transaction of transactions) this.changes = this.changes.compose(transaction.changes);
    let changedRanges = [];
    this.changes.iterChangedRanges((arg, arg2, arg3, arg4) => changedRanges.push(new Class__(arg, arg2, arg3, arg4))), this.changedRanges = changedRanges;
  }
  static create(arg, arg2, arg3) {
    return new Class_hi(arg, arg2, arg3);
  }
  get viewportChanged() {
    return (this.flags & 4) > 0;
  }
  get viewportMoved() {
    return (this.flags & 8) > 0;
  }
  get heightChanged() {
    return (this.flags & 2) > 0;
  }
  get geometryChanged() {
    return this.docChanged || (this.flags & 18) > 0;
  }
  get focusChanged() {
    return (this.flags & 1) > 0;
  }
  get docChanged() {
    return !this.changes.empty;
  }
  get selectionSet() {
    return this.transactions.some(transaction => transaction.selection);
  }
  get empty() {
    return this.flags == 0 && this.transactions.length == 0;
  }
}

const const_Ol = [];

class Class_I {
  constructor(dom, length, flags = 0) {
    this.dom = dom, this.length = length, this.flags = flags, this.parent = null, dom.cmTile = this;
  }
  get breakAfter() {
    return this.flags & 1;
  }
  get children() {
    return const_Ol;
  }
  isWidget() {
    return !1;
  }
  get isHidden() {
    return !1;
  }
  isComposite() {
    return !1;
  }
  isLine() {
    return !1;
  }
  isText() {
    return !1;
  }
  isBlock() {
    return !1;
  }
  get domAttrs() {
    return null;
  }
  sync(arg) {
    if (this.flags |= 2, this.flags & 4) {
      this.flags &= -5;
      let domAttrs = this.domAttrs;
      domAttrs && fn_cl(this.dom, domAttrs);
    }
  }
  toString() {
    return this.constructor.name + (this.children.length ? `(${this.children})` : "") + (this.breakAfter ? "#" : "");
  }
  destroy() {
    this.parent = null;
  }
  setDOM(dom) {
    this.dom = dom, dom.cmTile = this;
  }
  get posAtStart() {
    return this.parent ? this.parent.posBefore(this) : 0;
  }
  get posAtEnd() {
    return this.posAtStart + this.length;
  }
  posBefore(arg, arg2 = this.posAtStart) {
    let value = arg2;
    for (let item of this.children) {
      if (item == arg) return value;
      value += item.length + item.breakAfter;
    }
    throw new RangeError("Invalid child in posBefore");
  }
  posAfter(arg) {
    return this.posBefore(arg) + arg.length;
  }
  covers(arg) {
    return !0;
  }
  coordsIn(arg, arg2, arg3) {
    return null;
  }
  domPosFor(arg, arg2) {
    let value = fn_Ot(this.dom),
      value2 = this.length ? arg > 0 : arg2 > 0;
    return new Class_st(this.parent.dom, value + (value2 ? 1 : 0), arg == 0 || arg == this.length);
  }
  markDirty(arg) {
    this.flags &= -3, arg && (this.flags |= 4), this.parent && this.parent.flags & 2 && this.parent.markDirty(!1);
  }
  get overrideDOMText() {
    return null;
  }
  get root() {
    for (let parent = this; parent; parent = parent.parent) if (parent instanceof Class_Si2) return parent;
    return null;
  }
  static get(arg) {
    return arg.cmTile;
  }
}

class Class_ki extends Class_I {
  constructor(arg) {
    super(arg, 0), this._children = [];
  }
  isComposite() {
    return !0;
  }
  get children() {
    return this._children;
  }
  get lastChild() {
    return this.children.length ? this.children[this.children.length - 1] : null;
  }
  append(arg) {
    this.children.push(arg), arg.parent = this;
  }
  sync(arg) {
    if (this.flags & 2) return;
    super.sync(arg);
    let dom = this.dom,
      dom2 = null,
      value,
      value2 = arg?.node == dom ? arg : null,
      length = 0;
    for (let item of this.children) {
      if (item.sync(arg), length += item.length + item.breakAfter, value = dom2 ? dom2.nextSibling : dom.firstChild, value2 && value != item.dom && (value2.written = !0), item.dom.parentNode == dom) for (; value && value != item.dom;) value = fn_wn(value);else dom.insertBefore(item.dom, value);
      dom2 = item.dom;
    }
    for (value = dom2 ? dom2.nextSibling : dom.firstChild, value2 && value && (value2.written = !0); value;) value = fn_wn(value);
    this.length = length;
  }
}

function fn_wn(arg) {
  let nextSibling = arg.nextSibling;
  return arg.parentNode.removeChild(arg), nextSibling;
}

class Class_Si2 extends Class_ki {
  constructor(view, arg) {
    super(arg), this.view = view;
  }
  owns(parent) {
    for (; parent; parent = parent.parent) if (parent == this) return !0;
    return !1;
  }
  isBlock() {
    return !0;
  }
  nearest(parentNode) {
    for (;;) {
      if (!parentNode) return null;
      let value = Class_I.get(parentNode);
      if (value && this.owns(value)) return value;
      parentNode = parentNode.parentNode;
    }
  }
  blockTiles(arg) {
    for (let list = [], parent = this, count = 0, count2 = 0;;) if (count == parent.children.length) {
      if (!list.length) return;
      parent = parent.parent, parent.breakAfter && count2++, count = list.pop();
    } else {
      let value = parent.children[count++];
      if (value instanceof Class_yt2) list.push(count), parent = value, count = 0;else {
        let value2 = count2 + value.length,
          value3 = arg(value, count2);
        if (value3 !== void 0) return value3;
        count2 = value2 + value.breakAfter;
      }
    }
  }
  resolveBlock(arg, arg2) {
    let tile,
      offset = -1,
      tile2,
      offset2 = -1;
    if (this.blockTiles((arg3, arg4) => {
      let value = arg4 + arg3.length;
      if (arg >= arg4 && arg <= value) {
        if (arg3.isWidget() && arg2 >= -1 && arg2 <= 1) {
          if (arg3.flags & 32) return !0;
          arg3.flags & 16 && (tile = void 0);
        }
        (arg4 < arg || arg == value && (arg2 < -1 ? arg3.length : arg3.covers(1))) && (!tile || !arg3.isWidget() && tile.isWidget()) && (tile = arg3, offset = arg - arg4), (value > arg || arg == arg4 && (arg2 > 1 ? arg3.length : arg3.covers(-1))) && (!tile2 || !arg3.isWidget() && tile2.isWidget()) && (tile2 = arg3, offset2 = arg - arg4);
      }
    }), !tile && !tile2) throw new Error("No tile at position " + arg);
    return tile && arg2 < 0 || !tile2 ? {
      tile,
      offset
    } : {
      tile: tile2,
      offset: offset2
    };
  }
}

class Class_yt2 extends Class_ki {
  constructor(arg, wrapper) {
    super(arg), this.wrapper = wrapper;
  }
  isBlock() {
    return !0;
  }
  covers(arg) {
    return this.children.length ? arg < 0 ? this.children[0].covers(-1) : this.lastChild.covers(1) : !1;
  }
  get domAttrs() {
    return this.wrapper.attributes;
  }
  static of(arg, arg2) {
    let value = new Class_yt2(arg2 || document.createElement(arg.tagName), arg);
    return arg2 || (value.flags |= 4), value;
  }
}

class Class_se2 extends Class_ki {
  constructor(arg, attrs) {
    super(arg), this.attrs = attrs;
  }
  isLine() {
    return !0;
  }
  static start(arg, arg2, arg3) {
    let value = new Class_se2(arg2 || document.createElement("div"), arg);
    return (!arg2 || !arg3) && (value.flags |= 4), value;
  }
  get domAttrs() {
    return this.attrs;
  }
  resolveInline(arg, arg2, arg3 = !1) {
    let value = null,
      value2 = -1,
      value3 = null,
      value4 = -1;
    function fn(arg4, arg5) {
      for (let count = 0, count2 = 0; count < arg4.children.length && count2 <= arg5; count++) {
        let value5 = arg4.children[count],
          value6 = count2 + value5.length;
        value6 >= arg5 && (value5.isComposite() ? fn(value5, arg5 - count2) : (!value3 || arg3 && value3.isHidden && (arg2 > 0 && !(value3.flags & 32) || arg3 && fn_Rl2(value3, value5))) && (value6 > arg5 || value5.flags & 32 && arg2 <= 1) ? (value3 = value5, value4 = arg5 - count2) : (count2 < arg5 || value5.flags & 16 && !(arg3 && value5.isHidden) && arg2 >= -1) && (value = value5, value2 = arg5 - count2)), count2 = value6;
      }
    }
    fn(this, arg);
    let tile = (arg2 < 0 ? value : value3) || value || value3;
    return tile ? {
      tile,
      offset: tile == value ? value2 : value4
    } : null;
  }
  coordsIn(arg, arg2, arg3) {
    let value = this.resolveInline(arg, arg2, !0);
    return value ? value.tile.coordsIn(Math.max(0, value.offset), arg2, arg3) : fn_Pl2(this);
  }
  domIn(arg, arg2) {
    let value = this.resolveInline(arg, arg2);
    if (value) {
      let {
        tile,
        offset
      } = value;
      if (this.dom.contains(tile.dom)) return tile.isText() ? new Class_st(tile.dom, Math.min(tile.dom.nodeValue.length, offset)) : tile.domPosFor(offset, tile.flags & 16 ? 1 : tile.flags & 32 ? -1 : arg2);
      let parent = value.tile.parent,
        value2 = !1;
      for (let item of parent.children) {
        if (value2) return new Class_st(item.dom, 0);
        item == value.tile && (value2 = !0);
      }
    }
    return new Class_st(this.dom, 0);
  }
}

function fn_Pl2(arg) {
  let lastChild = arg.dom.lastChild;
  if (!lastChild) return arg.dom.getBoundingClientRect();
  let value = fn_Je(lastChild);
  return value[value.length - 1] || null;
}

function fn_Rl2(arg, arg2) {
  let value = arg.coordsIn(0, 1),
    value2 = arg2.coordsIn(0, 1);
  return value && value2 && value2.top < value.bottom;
}

class Class_X extends Class_ki {
  constructor(arg, mark) {
    super(arg), this.mark = mark;
  }
  get domAttrs() {
    return this.mark.attrs;
  }
  static of(arg, arg2) {
    let value = new Class_X(arg2 || document.createElement(arg.tagName), arg);
    return arg2 || (value.flags |= 4), value;
  }
}

class Class_It extends Class_I {
  constructor(arg, text) {
    super(arg, text.length), this.text = text;
  }
  sync(arg) {
    this.flags & 2 || (super.sync(arg), this.dom.nodeValue != this.text && (arg && arg.node == this.dom && (arg.written = !0), this.dom.nodeValue = this.text));
  }
  isText() {
    return !0;
  }
  toString() {
    return JSON.stringify(this.text);
  }
  coordsIn(arg, arg2, arg3) {
    let length = this.dom.nodeValue.length;
    arg > length && (arg = length);
    let value = arg,
      value2 = arg,
      count = 0;
    arg == 0 && arg2 < 0 || arg == length && arg2 >= 0 ? const_x.chrome || const_x.gecko || (arg ? (value--, count = 1) : value2 < length && (value2++, count = -1)) : arg2 < 0 ? value-- : value2 < length && value2++;
    let clientRects = fn_De(this.dom, value, value2).getClientRects();
    if (!clientRects.length) return null;
    let value3 = clientRects[(count ? count < 0 : arg2 >= 0) ? 0 : clientRects.length - 1];
    return const_x.safari && !count && value3.width == 0 && (value3 = Array.prototype.find.call(clientRects, arg4 => arg4.width) || value3), arg3 == null ? value3 : fn_li(value3, (count ? count > 0 : arg2 < 0) == arg3);
  }
  static of(arg, arg2) {
    let value = new Class_It(arg2 || document.createTextNode(arg), arg);
    return arg2 || (value.flags |= 2), value;
  }
}

class Class_Ft2 extends Class_I {
  constructor(arg, arg2, widget, arg3) {
    super(arg, arg2, arg3), this.widget = widget;
  }
  isWidget() {
    return !0;
  }
  get isHidden() {
    return this.widget.isHidden;
  }
  covers(arg) {
    return this.flags & 48 ? !1 : (this.flags & (arg < 0 ? 64 : 128)) > 0;
  }
  coordsIn(arg, arg2) {
    return this.coordsInWidget(arg, arg2, !1);
  }
  coordsInWidget(arg, arg2, arg3) {
    let value = this.widget.coordsAt(this.dom, arg, arg2);
    if (value) return value;
    if (arg3) return fn_li(this.dom.getBoundingClientRect(), this.length ? arg == 0 : arg2 <= 0);
    {
      let clientRects = this.dom.getClientRects(),
        value2 = null;
      if (!clientRects.length) return null;
      let value3 = this.flags & 16 ? !0 : this.flags & 32 ? !1 : arg > 0;
      for (let value4 = value3 ? clientRects.length - 1 : 0; value2 = clientRects[value4], !(arg > 0 ? value4 == 0 : value4 == clientRects.length - 1 || value2.top < value2.bottom); value4 += value3 ? -1 : 1);
      return fn_li(value2, !value3);
    }
  }
  get overrideDOMText() {
    if (!this.length) return Class_O.empty;
    let {
      root
    } = this;
    if (!root) return Class_O.empty;
    let posAtStart = this.posAtStart;
    return root.view.state.doc.slice(posAtStart, posAtStart + this.length);
  }
  destroy() {
    super.destroy(), this.widget.destroy(this.dom);
  }
  static of(arg, arg2, arg3, arg4, dOM) {
    return dOM || (dOM = arg.toDOM(arg2), arg.editable || (dOM.contentEditable = "false")), new Class_Ft2(dOM, arg3, arg, arg4);
  }
}

class Class_ai extends Class_I {
  constructor(arg) {
    let element = document.createElement("img");
    element.className = "cm-widgetBuffer", element.setAttribute("aria-hidden", "true"), super(element, 0, arg);
  }
  get isHidden() {
    return !0;
  }
  get overrideDOMText() {
    return Class_O.empty;
  }
  coordsIn(arg, arg2, arg3) {
    let boundingClientRect = this.dom.getBoundingClientRect();
    return arg3 == null ? boundingClientRect : fn_li(boundingClientRect, arg2 > 0 == arg3);
  }
}

class Class_Bl {
  constructor(tile) {
    this.index = 0, this.beforeBreak = !1, this.parents = [], this.tile = tile;
  }
  advance(length, arg, arg2) {
    let {
      tile,
      index,
      beforeBreak,
      parents
    } = this;
    for (; length || arg > 0;) if (tile.isComposite()) {
      if (beforeBreak) {
        if (!length) break;
        arg2 && arg2.break(), length--, beforeBreak = !1;
      } else if (index == tile.children.length) {
        if (!length && !parents.length) break;
        arg2 && arg2.leave(tile), beforeBreak = !!tile.breakAfter, {
          tile,
          index
        } = parents.pop(), index++;
      } else {
        let value = tile.children[index],
          breakAfter = value.breakAfter;
        (arg > 0 ? value.length <= length : value.length < length) && (!arg2 || arg2.skip(value, 0, value.length) !== !1 || !value.isComposite) ? (beforeBreak = !!breakAfter, index++, length -= value.length) : (parents.push({
          tile,
          index
        }), tile = value, index = 0, arg2 && value.isComposite() && arg2.enter(value));
      }
    } else {
      let length2 = tile.length;
      if (index < length2 && length) {
        let value = Math.min(length, length2 - index);
        arg2 && arg2.skip(tile, index, index + value), length -= value, index += value;
      }
      if (index == length2) beforeBreak = !!tile.breakAfter, {
        tile,
        index
      } = parents.pop(), index++;else if (!length) break;
    }
    return this.tile = tile, this.index = index, this.beforeBreak = beforeBreak, this;
  }
  get root() {
    return this.parents.length ? this.parents[0].tile : this.tile;
  }
}

class Class_Ll2 {
  constructor(from, to, wrapper, rank) {
    this.from = from, this.to = to, this.wrapper = wrapper, this.rank = rank;
  }
}

class Class_El {
  constructor(cache, root, blockWrappers) {
    this.cache = cache, this.root = root, this.blockWrappers = blockWrappers, this.curLine = null, this.lastBlock = null, this.afterWidget = null, this.pos = 0, this.wrappers = [], this.wrapperPos = 0;
  }
  addText(arg, arg2, arg3, arg4) {
    var value;
    this.flushBuffer();
    let parent = this.ensureMarks(arg2, arg3),
      lastChild = parent.lastChild;
    if (lastChild && lastChild.isText() && !(lastChild.flags & 8) && lastChild.length + arg.length < 512) {
      this.cache.reused.set(lastChild, 2);
      let value2 = parent.children[parent.children.length - 1] = new Class_It(lastChild.dom, lastChild.text + arg);
      value2.parent = parent;
    } else parent.append(arg4 || Class_It.of(arg, (value = this.cache.find(Class_It)) === null || value === void 0 ? void 0 : value.dom));
    this.pos += arg.length, this.afterWidget = null;
  }
  addComposition(arg, arg2) {
    let curLine = this.curLine;
    curLine.dom != arg2.line.dom && (curLine.setDOM(this.cache.reused.has(arg2.line) ? fn_Bi(arg2.line.dom) : arg2.line.dom), this.cache.reused.set(arg2.line, 2));
    let value = curLine;
    for (let value4 = arg2.marks.length - 1; value4 >= 0; value4--) {
      let value5 = arg2.marks[value4],
        lastChild = value.lastChild;
      if (lastChild instanceof Class_X && lastChild.mark.eq(value5.mark)) lastChild.dom != value5.dom && lastChild.setDOM(fn_Bi(value5.dom)), value = lastChild;else {
        let {
          dom
        } = value5;
        this.cache.reused.get(value5) && Class_I.get(value5.dom) && (dom = fn_Bi(value5.dom));
        let value6 = Class_X.of(value5.mark, dom);
        value.append(value6), value = value6;
      }
      this.cache.reused.set(value5, 2);
    }
    let value2 = Class_I.get(arg.text);
    value2 && this.cache.reused.set(value2, 2);
    let value3 = new Class_It(arg.text, arg.text.nodeValue);
    value3.flags |= 8, this.pos = arg.range.toB, value.append(value3);
  }
  addInlineWidget(afterWidget, arg, arg2) {
    let value = this.afterWidget && afterWidget.flags & 48 && (this.afterWidget.flags & 48) == (afterWidget.flags & 48);
    value || this.flushBuffer();
    let value2 = this.ensureMarks(arg, arg2);
    !value && !(afterWidget.flags & 16) && value2.append(this.getBuffer(1)), value2.append(afterWidget), this.pos += afterWidget.length, this.afterWidget = afterWidget;
  }
  addMark(arg, arg2, arg3) {
    this.flushBuffer(), this.ensureMarks(arg2, arg3).append(arg), this.pos += arg.length, this.afterWidget = null;
  }
  addBlockWidget(lastBlock) {
    this.getBlockPos().append(lastBlock), this.pos += lastBlock.length, this.lastBlock = lastBlock, this.endLine();
  }
  continueWidget(pos) {
    let afterWidget = this.afterWidget || this.lastBlock;
    afterWidget.length += pos, this.pos += pos;
  }
  addLineStart(arg, arg2) {
    var value;
    arg || (arg = const_Xr);
    let curLine = Class_se2.start(arg, arg2 || ((value = this.cache.find(Class_se2)) === null || value === void 0 ? void 0 : value.dom), !!arg2);
    this.getBlockPos().append(this.lastBlock = this.curLine = curLine);
  }
  addLine(lastBlock) {
    this.getBlockPos().append(lastBlock), this.pos += lastBlock.length, this.lastBlock = lastBlock, this.endLine();
  }
  addBreak() {
    this.lastBlock.flags |= 1, this.endLine(), this.pos++;
  }
  addLineStartIfNotCovered(arg) {
    this.blockPosCovered() || this.addLineStart(arg);
  }
  ensureLine(arg) {
    this.curLine || this.addLineStart(arg);
  }
  ensureMarks(arg, arg2) {
    var value;
    let curLine = this.curLine;
    for (let value2 = arg.length - 1; value2 >= 0; value2--) {
      let value3 = arg[value2],
        lastChild;
      if (arg2 > 0 && (lastChild = curLine.lastChild) && lastChild instanceof Class_X && lastChild.mark.eq(value3)) curLine = lastChild, arg2--;else {
        let value4 = Class_X.of(value3, (value = this.cache.find(Class_X, item => item.mark.eq(value3))) === null || value === void 0 ? void 0 : value.dom);
        curLine.append(value4), curLine = value4, arg2 = 0;
      }
    }
    return curLine;
  }
  endLine() {
    if (this.curLine) {
      this.flushBuffer();
      let lastChild = this.curLine.lastChild;
      (!lastChild || !fn_xn(this.curLine, !1) || lastChild.dom.nodeName != "BR" && lastChild.isWidget() && !(const_x.ios && fn_xn(this.curLine, !0))) && this.curLine.append(this.cache.findWidget(const_Li, 0, 32) || new Class_Ft2(const_Li.toDOM(), 0, const_Li, 32)), this.curLine = this.afterWidget = null;
    }
  }
  updateBlockWrappers() {
    this.wrapperPos > this.pos + 1e4 && (this.blockWrappers.goto(this.pos), this.wrappers.length = 0);
    for (let value = this.wrappers.length - 1; value >= 0; value--) this.wrappers[value].to < this.pos && this.wrappers.splice(value, 1);
    for (let blockWrappers = this.blockWrappers; blockWrappers.value && blockWrappers.from <= this.pos; blockWrappers.next()) if (blockWrappers.to >= this.pos) {
      let value = blockWrappers.rank * 102 + blockWrappers.value.rank,
        value2 = new Class_Ll2(blockWrappers.from, blockWrappers.to, blockWrappers.value, value),
        length = this.wrappers.length;
      for (; length > 0 && (this.wrappers[length - 1].rank - value2.rank || this.wrappers[length - 1].to - value2.to) < 0;) length--;
      this.wrappers.splice(length, 0, value2);
    }
    this.wrapperPos = this.pos;
  }
  getBlockPos() {
    var value;
    this.updateBlockWrappers();
    let root = this.root;
    for (let wrapper of this.wrappers) {
      let lastChild = root.lastChild;
      if (wrapper.from < this.pos && lastChild instanceof Class_yt2 && lastChild.wrapper.eq(wrapper.wrapper)) root = lastChild;else {
        let value2 = Class_yt2.of(wrapper.wrapper, (value = this.cache.find(Class_yt2, item => item.wrapper.eq(wrapper.wrapper))) === null || value === void 0 ? void 0 : value.dom);
        root.append(value2), root = value2;
      }
    }
    return root;
  }
  blockPosCovered() {
    let lastBlock = this.lastBlock;
    return lastBlock != null && !lastBlock.breakAfter && (!lastBlock.isWidget() || (lastBlock.flags & 160) > 0);
  }
  getBuffer(arg) {
    let flags = 2 | (arg < 0 ? 16 : 32),
      value = this.cache.find(Class_ai, void 0, 1);
    return value && (value.flags = flags), value || new Class_ai(flags);
  }
  flushBuffer() {
    this.afterWidget && !(this.afterWidget.flags & 32) && (this.afterWidget.parent.append(this.getBuffer(-1)), this.afterWidget = null);
  }
}

class Class_Il {
  constructor(arg) {
    this.skipCount = 0, this.text = "", this.textOff = 0, this.cursor = arg.iter();
  }
  skip(textOff) {
    this.textOff + textOff <= this.text.length ? this.textOff += textOff : (this.skipCount += textOff - (this.text.length - this.textOff), this.text = "", this.textOff = 0);
  }
  next(arg) {
    if (this.textOff == this.text.length) {
      let {
        value: text,
        lineBreak,
        done
      } = this.cursor.next(this.skipCount);
      if (this.skipCount = 0, done) throw new Error("Ran out of text content when drawing inline views");
      this.text = text;
      let value2 = this.textOff = Math.min(arg, text.length);
      return lineBreak ? null : text.slice(0, value2);
    }
    let textOff = Math.min(this.text.length, this.textOff + arg),
      value = this.text.slice(this.textOff, textOff);
    return this.textOff = textOff, value;
  }
}

const const_fi = [Class_Ft2, Class_se2, Class_It, Class_X, Class_ai, Class_yt2, Class_Si2];

for (let bucket = 0; bucket < const_fi.length; bucket++) const_fi[bucket].bucket = bucket;

class Class_Nl {
  constructor(view) {
    this.view = view, this.buckets = const_fi.map(() => []), this.index = const_fi.map(() => 0), this.reused = new Map();
  }
  add(arg) {
    let bucket = arg.constructor.bucket,
      value = this.buckets[bucket];
    value.length < 6 ? value.push(arg) : value[this.index[bucket] = (this.index[bucket] + 1) % 6] = arg;
  }
  find(arg, arg2, arg3 = 2) {
    let bucket = arg.bucket,
      value = this.buckets[bucket],
      value2 = this.index[bucket];
    for (let count = 0; count < value.length; count++) {
      let value3 = (count + value2) % value.length,
        value4 = value[value3];
      if ((!arg2 || arg2(value4)) && !this.reused.has(value4)) return value.splice(value3, 1), value3 < value2 && this.index[bucket]--, this.reused.set(value4, arg3), value4;
    }
    return null;
  }
  findWidget(arg, arg2, arg3) {
    let value = this.buckets[0];
    if (value.length) for (let count = 0, count2 = 0;; count++) {
      if (count == value.length) {
        if (count2) return null;
        count2 = 1, count = 0;
      }
      let value2 = value[count];
      if (!this.reused.has(value2) && (count2 == 0 ? value2.widget.compare(arg) : value2.widget.constructor == arg.constructor && arg.updateDOM(value2.dom, this.view, value2.widget))) return value.splice(count, 1), count < this.index[0] && this.index[0]--, value2.widget == arg && value2.length == arg2 && (value2.flags & 497) == arg3 ? (this.reused.set(value2, 1), value2) : (this.reused.set(value2, 2), new Class_Ft2(value2.dom, arg2, arg, value2.flags & -498 | arg3));
    }
  }
  reuse(arg) {
    return this.reused.set(arg, 1), arg;
  }
  maybeReuse(arg, arg2 = 2) {
    if (!this.reused.has(arg)) return this.reused.set(arg, arg2), arg.dom;
  }
  clear() {
    for (let count = 0; count < this.buckets.length; count++) this.buckets[count].length = this.index[count] = 0;
  }
}

class Class_Wl {
  constructor(view, arg, arg2, decorations, disallowBlockEffectsFor) {
    this.view = view, this.decorations = decorations, this.disallowBlockEffectsFor = disallowBlockEffectsFor, this.openWidget = !1, this.openMarks = 0, this.cache = new Class_Nl(view), this.text = new Class_Il(view.state.doc), this.builder = new Class_El(this.cache, new Class_Si2(view, view.contentDOM), Class_T.iter(arg2)), this.cache.reused.set(arg, 2), this.old = new Class_Bl(arg), this.reuseWalker = {
      skip: (arg3, arg4, arg5) => {
        if (this.cache.add(arg3), arg3.isComposite()) return !1;
      },
      enter: arg3 => this.cache.add(arg3),
      leave: () => {},
      break: () => {}
    };
  }
  run(arg, arg2) {
    let value = arg2 && this.getCompositionContext(arg2.text);
    for (let toA = 0, toB = 0, count = 0;;) {
      let value2 = count < arg.length ? arg[count++] : null,
        value3 = value2 ? value2.fromA : this.old.root.length;
      if (value3 > toA) {
        let value4 = value3 - toA;
        this.preserve(value4, !count, !value2), toA = value3, toB += value4;
      }
      if (!value2) break;
      arg2 && value2.fromA <= arg2.range.fromA && value2.toA >= arg2.range.toA ? (this.forward(value2.fromA, arg2.range.fromA, arg2.range.fromA < arg2.range.toA ? 1 : -1), this.emit(toB, arg2.range.fromB), this.builder.flushBuffer(), this.cache.clear(), this.builder.addComposition(arg2, value), this.text.skip(arg2.range.toB - arg2.range.fromB), this.forward(arg2.range.fromA, value2.toA), this.emit(arg2.range.toB, value2.toB)) : (this.forward(value2.fromA, value2.toA), this.emit(toB, value2.toB)), toB = value2.toB, toA = value2.toA;
    }
    return this.builder.curLine && this.builder.endLine(), this.builder.root;
  }
  preserve(arg, arg2, arg3) {
    let value = fn_Vl2(this.old),
      openMarks = this.openMarks;
    this.old.advance(arg, arg3 ? 1 : -1, {
      skip: (arg4, arg5, arg6) => {
        if (arg4.isWidget()) {
          if (this.openWidget) this.builder.continueWidget(arg6 - arg5);else {
            let value2 = arg6 > 0 || arg5 < arg4.length ? Class_Ft2.of(arg4.widget, this.view, arg6 - arg5, arg4.flags & 496, this.cache.maybeReuse(arg4)) : this.cache.reuse(arg4);
            value2.flags & 256 ? (value2.flags &= -2, this.builder.addBlockWidget(value2)) : (this.builder.ensureLine(null), this.builder.addInlineWidget(value2, value, openMarks), openMarks = value.length);
          }
        } else if (arg4.isText()) this.builder.ensureLine(null), !arg5 && arg6 == arg4.length && !this.cache.reused.has(arg4) ? this.builder.addText(arg4.text, value, openMarks, this.cache.reuse(arg4)) : (this.cache.add(arg4), this.builder.addText(arg4.text.slice(arg5, arg6), value, openMarks)), openMarks = value.length;else if (arg4.isLine()) arg4.flags &= -2, this.cache.reused.set(arg4, 1), this.builder.addLine(arg4);else if (arg4 instanceof Class_ai) this.cache.add(arg4);else if (arg4 instanceof Class_X) this.builder.ensureLine(null), this.builder.addMark(arg4, value, openMarks), this.cache.reused.set(arg4, 1), openMarks = value.length;else return !1;
        this.openWidget = !1;
      },
      enter: arg4 => {
        arg4.isLine() ? this.builder.addLineStart(arg4.attrs, this.cache.maybeReuse(arg4)) : (this.cache.add(arg4), arg4 instanceof Class_X && value.unshift(arg4.mark)), this.openWidget = !1;
      },
      leave: arg4 => {
        arg4.isLine() ? value.length && (value.length = openMarks = 0) : arg4 instanceof Class_X && (value.shift(), openMarks = Math.min(openMarks, value.length));
      },
      break: () => {
        this.builder.addBreak(), this.openWidget = !1;
      }
    }), this.text.skip(arg);
  }
  emit(arg, arg2) {
    let value = null,
      builder = this.builder,
      length = -1,
      openMarks = Class_T.spans(this.decorations, arg, arg2, {
        point: (arg3, arg4, arg5, arg6, arg7, arg8) => {
          if (arg5 instanceof Class_Ht2) {
            if (this.disallowBlockEffectsFor[arg8]) {
              if (arg5.block) throw new RangeError("Block decorations may not be specified via plugins");
              if (arg4 > this.view.state.doc.lineAt(arg3).to) throw new RangeError("Decorations that replace line breaks may not be specified via plugins");
            }
            if (length = arg6.length, arg7 > arg6.length) builder.continueWidget(arg4 - arg3);else {
              let widget = arg5.widget || (arg5.block ? Class_ne.block : Class_ne.inline),
                value2 = fn_Hl(arg5),
                widget2 = this.cache.findWidget(widget, arg4 - arg3, value2) || Class_Ft2.of(widget, this.view, arg4 - arg3, value2);
              arg5.block ? (arg5.startSide > 0 && builder.addLineStartIfNotCovered(value), builder.addBlockWidget(widget2)) : (builder.ensureLine(value), builder.addInlineWidget(widget2, arg6, arg7));
            }
            value = null;
          } else value = fn_Fl2(value, arg5);
          arg4 > arg3 && this.text.skip(arg4 - arg3);
        },
        span: (arg3, arg4, arg5, arg6) => {
          for (let length2 = arg3; length2 < arg4;) {
            let value2 = this.text.next(Math.min(512, arg4 - length2));
            value2 == null ? (builder.addLineStartIfNotCovered(value), builder.addBreak(), length2++) : (builder.ensureLine(value), builder.addText(value2, arg5, length2 == arg3 ? arg6 : arg5.length), length2 += value2.length), value = null;
          }
          length = arg5.length;
        }
      });
    length > -1 && (this.openWidget = openMarks > length), this.openWidget || builder.addLineStartIfNotCovered(value), this.openMarks = openMarks;
  }
  forward(arg, arg2, arg3 = 1) {
    arg2 - arg <= 10 ? this.old.advance(arg2 - arg, arg3, this.reuseWalker) : (this.old.advance(5, -1, this.reuseWalker), this.old.advance(arg2 - arg - 10, -1), this.old.advance(5, arg3, this.reuseWalker));
  }
  getCompositionContext(arg) {
    let marks = [],
      line = null;
    for (let parentNode = arg.parentNode;; parentNode = parentNode.parentNode) {
      let value = Class_I.get(parentNode);
      if (parentNode == this.view.contentDOM) break;
      value instanceof Class_X ? marks.push(value) : value?.isLine() ? line = value : value instanceof Class_yt2 || (parentNode.nodeName == "DIV" && !line ? line = new Class_se2(parentNode, const_Xr) : line || marks.push(Class_X.of(new Class_Oe({
        tagName: parentNode.nodeName.toLowerCase(),
        attributes: fn_ul(parentNode)
      }), parentNode)));
    }
    return line ? {
      line,
      marks
    } : null;
  }
}

function fn_xn(arg, arg2) {
  let fn = arg3 => {
    for (let item of arg3.children) if ((arg2 ? item.isText() : item.length) || fn(item)) return !0;
    return !1;
  };
  return fn(arg);
}

function fn_Hl(arg) {
  let value = arg.isReplace ? (arg.startSide < 0 ? 64 : 0) | (arg.endSide > 0 ? 128 : 0) : arg.startSide > 0 ? 32 : 16;
  return arg.block && (value |= 256), value;
}

const const_Xr = {
  class: "cm-line"
};

function fn_Fl2(arg, arg2) {
  let attributes = arg2.spec.attributes,
    value = arg2.spec.class;
  return !attributes && !value || (arg || (arg = {
    class: "cm-line"
  }), attributes && fn_Es2(attributes, arg), value && (arg.class += " " + value)), arg;
}

function fn_Vl2(arg) {
  let list = [];
  for (let length = arg.parents.length; length > 1; length--) {
    let value = length == arg.parents.length ? arg.tile : arg.parents[length].tile;
    value instanceof Class_X && list.push(value.mark);
  }
  return list;
}

function fn_Bi(arg) {
  let value = Class_I.get(arg);
  return value && value.setDOM(arg.cloneNode()), arg;
}

class Class_ne extends Class_xi {
  constructor(tag) {
    super(), this.tag = tag;
  }
  eq(arg) {
    return arg.tag == this.tag;
  }
  toDOM() {
    return document.createElement(this.tag);
  }
  updateDOM(arg) {
    return arg.nodeName.toLowerCase() == this.tag;
  }
  get isHidden() {
    return !0;
  }
}

Class_ne.inline = new Class_ne("span"), Class_ne.block = new Class_ne("div");

const const_Li = new class extends Class_xi {
  toDOM() {
    return document.createElement("br");
  }
  get isHidden() {
    return !0;
  }
  get editable() {
    return !0;
  }
}();

class Class_yn {
  constructor(view) {
    this.view = view, this.decorations = [], this.blockWrappers = [], this.dynamicDecorationMap = [!1], this.domChanged = null, this.hasComposition = null, this.editContextFormatting = Class_W2.none, this.lastCompositionAfterCursor = !1, this.minWidth = 0, this.minWidthFrom = 0, this.minWidthTo = 0, this.impreciseAnchor = null, this.impreciseHead = null, this.forceSelection = !1, this.lastUpdate = Date.now(), this.updateDeco(), this.tile = new Class_Si2(view, view.contentDOM), this.updateInner([new Class__(0, 0, 0, view.state.doc.length)], null);
  }
  update(arg) {
    var domChanged;
    let changedRanges = arg.changedRanges;
    this.minWidth > 0 && changedRanges.length && (changedRanges.every(({
      fromA,
      toA
    }) => toA < this.minWidthFrom || fromA > this.minWidthTo) ? (this.minWidthFrom = arg.changes.mapPos(this.minWidthFrom, 1), this.minWidthTo = arg.changes.mapPos(this.minWidthTo, 1)) : this.minWidth = this.minWidthFrom = this.minWidthTo = 0), this.updateEditContextFormatting(arg);
    let head = -1;
    this.view.inputState.composing >= 0 && !this.view.observer.editContext && (!((domChanged = this.domChanged) === null || domChanged === void 0) && domChanged.newSel ? head = this.domChanged.newSel.head : !fn_Xl(arg.changes, this.hasComposition) && !arg.selectionSet && (head = arg.state.selection.main.head));
    let value = head > -1 ? fn_Kl(this.view, arg.changes, head) : null;
    if (this.domChanged = null, this.hasComposition) {
      let {
        from,
        to
      } = this.hasComposition;
      changedRanges = new Class__(from, to, arg.changes.mapPos(from, -1), arg.changes.mapPos(to, 1)).addToSet(changedRanges.slice());
    }
    this.hasComposition = value ? {
      from: value.range.fromB,
      to: value.range.toB
    } : null, (const_x.ie || const_x.chrome) && !value && arg && arg.state.doc.lines != arg.startState.doc.lines && (this.forceSelection = !0);
    let decorations = this.decorations,
      blockWrappers = this.blockWrappers;
    this.updateDeco();
    let value2 = fn_jl(decorations, this.decorations, arg.changes);
    value2.length && (changedRanges = Class__.extendWithRanges(changedRanges, value2));
    let value3 = fn_Ul2(blockWrappers, this.blockWrappers, arg.changes);
    return value3.length && (changedRanges = Class__.extendWithRanges(changedRanges, value3)), value && !changedRanges.some(changedRange => changedRange.fromA <= value.range.fromA && changedRange.toA >= value.range.toA) && (changedRanges = value.range.addToSet(changedRanges.slice())), this.tile.flags & 2 && changedRanges.length == 0 ? !1 : (this.updateInner(changedRanges, value), arg.transactions.length && (this.lastUpdate = Date.now()), !0);
  }
  updateInner(arg, arg2) {
    this.view.viewState.mustMeasureContent = !0;
    let {
      observer
    } = this.view;
    observer.ignore(() => {
      if (arg2 || arg.length) {
        let tile = this.tile,
          value2 = new Class_Wl(this.view, tile, this.blockWrappers, this.decorations, this.dynamicDecorationMap);
        arg2 && Class_I.get(arg2.text) && value2.cache.reused.set(Class_I.get(arg2.text), 2), this.tile = value2.run(arg, arg2), fn_ps(tile, value2.cache.reused);
      }
      this.tile.dom.style.height = this.view.viewState.contentHeight / this.view.scaleY + "px", this.tile.dom.style.flexBasis = this.minWidth ? this.minWidth + "px" : "";
      let value = const_x.chrome || const_x.ios ? {
        node: observer.selectionRange.focusNode,
        written: !1
      } : void 0;
      this.tile.sync(value), value && (value.written || observer.selectionRange.focusNode != value.node || !this.tile.dom.contains(value.node)) && (this.forceSelection = !0), this.tile.dom.style.height = "";
    });
    let list = [];
    if (this.view.viewport.from || this.view.viewport.to < this.view.state.doc.length) for (let item of this.tile.children) item.isWidget() && item.widget instanceof Class_Ei2 && list.push(item.dom);
    observer.updateGaps(list);
  }
  updateEditContextFormatting(arg) {
    this.editContextFormatting = this.editContextFormatting.map(arg.changes);
    for (let transaction of arg.transactions) for (let editContextFormatting of transaction.effects) editContextFormatting.is(const_Kr) && (this.editContextFormatting = editContextFormatting.value);
  }
  updateSelection(arg = !1, arg2 = !1) {
    (arg || !this.view.observer.selectionRange.focusNode) && this.view.observer.readSelectionRange();
    let {
        dom
      } = this.tile,
      activeElement = this.view.root.activeElement,
      value = activeElement == dom,
      value2 = !value && !(this.view.state.facet(const_mt) || dom.tabIndex > -1) && fn_xe(dom, this.view.observer.selectionRange) && !(activeElement && dom.contains(activeElement));
    if (!(value || arg2 || value2)) return;
    let forceSelection = this.forceSelection;
    this.forceSelection = !1;
    let main = this.view.state.selection.main,
      value3,
      value4;
    if (main.empty ? value4 = value3 = this.inlineDOMNearPos(main.anchor, main.assoc || 1) : (value4 = this.inlineDOMNearPos(main.head, main.head == main.from ? 1 : -1), value3 = this.inlineDOMNearPos(main.anchor, main.anchor == main.from ? 1 : -1)), const_x.gecko && main.empty && !this.hasComposition && fn_zl(value3)) {
      let textNode = document.createTextNode("");
      this.view.observer.ignore(() => value3.node.insertBefore(textNode, value3.node.childNodes[value3.offset] || null)), value3 = value4 = new Class_st(textNode, 0), forceSelection = !0;
    }
    let selectionRange = this.view.observer.selectionRange;
    (forceSelection || !selectionRange.focusNode || (!fn_ye2(value3.node, value3.offset, selectionRange.anchorNode, selectionRange.anchorOffset) || !fn_ye2(value4.node, value4.offset, selectionRange.focusNode, selectionRange.focusOffset)) && !this.suppressWidgetCursorChange(selectionRange, main)) && (this.view.observer.ignore(() => {
      const_x.android && const_x.chrome && dom.contains(selectionRange.focusNode) && fn_Yl(selectionRange.focusNode, dom) && (dom.blur(), dom.focus({
        preventScroll: !0
      }));
      let value5 = fn_Te2(this.view.root);
      if (value5) if (main.empty) {
        if (const_x.gecko) {
          let value6 = fn_ql(value3.node, value3.offset);
          if (value6 && value6 != 3) {
            let value7 = (value6 == 1 ? fn_Mr2 : fn_Tr2)(value3.node, value3.offset);
            value7 && (value3 = new Class_st(value7.node, value7.offset));
          }
        }
        value5.collapse(value3.node, value3.offset), main.bidiLevel != null && value5.caretBidiLevel !== void 0 && (value5.caretBidiLevel = main.bidiLevel);
      } else if (value5.extend) {
        value5.collapse(value3.node, value3.offset);
        try {
          value5.extend(value4.node, value4.offset);
        } catch {}
      } else {
        let range = document.createRange();
        main.anchor > main.head && ([value3, value4] = [value4, value3]), range.setEnd(value4.node, value4.offset), range.setStart(value3.node, value3.offset), value5.removeAllRanges(), value5.addRange(range);
      }
      value2 && this.view.root.activeElement == dom && (dom.blur(), activeElement && activeElement.focus());
    }), this.view.observer.setSelectionRange(value3, value4)), this.impreciseAnchor = value3.precise ? null : new Class_st(selectionRange.anchorNode, selectionRange.anchorOffset), this.impreciseHead = value4.precise ? null : new Class_st(selectionRange.focusNode, selectionRange.focusOffset);
  }
  suppressWidgetCursorChange(arg, arg2) {
    return this.hasComposition && arg2.empty && fn_ye2(arg.focusNode, arg.focusOffset, arg.anchorNode, arg.anchorOffset) && this.posFromDOM(arg.focusNode, arg.focusOffset) == arg2.head;
  }
  enforceCursorAssoc() {
    if (this.hasComposition) return;
    let {
        view
      } = this,
      main = view.state.selection.main,
      value = fn_Te2(view.root),
      {
        anchorNode,
        anchorOffset
      } = view.observer.selectionRange;
    if (!value || !main.empty || !main.assoc || !value.modify) return;
    let value2 = this.lineAt(main.head, main.assoc);
    if (!value2) return;
    let posAtStart = value2.posAtStart;
    if (main.head == posAtStart || main.head == posAtStart + value2.length) return;
    let value3 = this.coordsAt(main.head, -1),
      value4 = this.coordsAt(main.head, 1);
    if (!value3 || !value4 || value3.bottom > value4.top) return;
    let value5 = this.domAtPos(main.head + main.assoc, main.assoc);
    value.collapse(value5.node, value5.offset), value.modify("move", main.assoc < 0 ? "forward" : "backward", "lineboundary"), view.observer.readSelectionRange();
    let selectionRange = view.observer.selectionRange;
    view.docView.posFromDOM(selectionRange.anchorNode, selectionRange.anchorOffset) != main.from && value.collapse(anchorNode, anchorOffset);
  }
  posFromDOM(arg, arg2) {
    let value = this.tile.nearest(arg);
    if (!value) return this.tile.dom.compareDocumentPosition(arg) & 2 ? 0 : this.view.state.doc.length;
    let posAtStart = value.posAtStart;
    if (value.isComposite()) {
      let nextSibling;
      if (arg == value.dom) nextSibling = value.dom.childNodes[arg2];else {
        let value2 = fn_kt(arg) == 0 ? 0 : arg2 == 0 ? -1 : 1;
        for (;;) {
          let parentNode = arg.parentNode;
          if (parentNode == value.dom) break;
          value2 == 0 && parentNode.firstChild != parentNode.lastChild && (arg == parentNode.firstChild ? value2 = -1 : value2 = 1), arg = parentNode;
        }
        value2 < 0 ? nextSibling = arg : nextSibling = arg.nextSibling;
      }
      if (nextSibling == value.dom.firstChild) return posAtStart;
      for (; nextSibling && !Class_I.get(nextSibling);) nextSibling = nextSibling.nextSibling;
      if (!nextSibling) return posAtStart + value.length;
      for (let count = 0, value2 = posAtStart;; count++) {
        let value3 = value.children[count];
        if (value3.dom == nextSibling) return value2;
        value2 += value3.length + value3.breakAfter;
      }
    } else return value.isText() ? arg == value.dom ? posAtStart + arg2 : posAtStart + (arg2 ? value.length : 0) : posAtStart;
  }
  domAtPos(arg, arg2) {
    let {
      tile,
      offset
    } = this.tile.resolveBlock(arg, arg2);
    return tile.isWidget() ? tile.domPosFor(offset, arg2) : tile.domIn(offset, arg2);
  }
  inlineDOMNearPos(arg, arg2) {
    let value,
      value2 = -1,
      value3 = !1,
      value4,
      value5 = -1,
      value6 = !1;
    return this.tile.blockTiles((arg3, arg4) => {
      if (arg3.isWidget()) {
        if (arg3.flags & 32 && arg4 >= arg) return !0;
        arg3.flags & 16 && (value3 = !0);
      } else {
        let value7 = arg4 + arg3.length;
        if (arg4 <= arg && (value = arg3, value2 = arg - arg4, value3 = value7 < arg), value7 >= arg && !value4 && (value4 = arg3, value5 = arg - arg4, value6 = arg4 > arg), arg4 > arg && value4) return !0;
      }
    }), !value && !value4 ? this.domAtPos(arg, arg2) : (value3 && value4 ? value = null : value6 && value && (value4 = null), value && arg2 < 0 || !value4 ? value.domIn(value2, arg2) : value4.domIn(value5, arg2));
  }
  coordsAt(arg, arg2, arg3) {
    let {
      tile,
      offset
    } = this.tile.resolveBlock(arg, arg2);
    return tile.isWidget() ? tile.widget instanceof Class_Ei2 ? null : tile.coordsInWidget(offset, arg2, !0) : tile.coordsIn(offset, arg2, arg3);
  }
  lineAt(arg, arg2) {
    let {
      tile
    } = this.tile.resolveBlock(arg, arg2);
    return tile.isLine() ? tile : null;
  }
  coordsForChar(arg) {
    let {
      tile,
      offset
    } = this.tile.resolveBlock(arg, 1);
    if (!tile.isLine()) return null;
    function fn(arg2, length) {
      if (arg2.isComposite()) for (let item of arg2.children) {
        if (item.length >= length) {
          let value = fn(item, length);
          if (value) return value;
        }
        if (length -= item.length, length < 0) break;
      } else if (arg2.isText() && length < arg2.length) {
        let value = fn_it(arg2.text, length);
        if (value == length) return null;
        let clientRects = fn_De(arg2.dom, length, value).getClientRects();
        for (let count = 0; count < clientRects.length; count++) {
          let value2 = clientRects[count];
          if (count == clientRects.length - 1 || value2.top < value2.bottom && value2.left < value2.right) return value2;
        }
      }
      return null;
    }
    return fn(tile, offset);
  }
  measureVisibleLineHeights(arg) {
    let list = [],
      {
        from,
        to
      } = arg,
      clientWidth = this.view.contentDOM.clientWidth,
      value = clientWidth > Math.max(this.view.scrollDOM.clientWidth, this.minWidth) + 1,
      value2 = -1,
      value3 = this.view.textDirection == const_E.LTR,
      count = 0,
      fn = (arg2, minWidthFrom, arg3) => {
        for (let count2 = 0; count2 < arg2.children.length && !(minWidthFrom > to); count2++) {
          let value4 = arg2.children[count2],
            minWidthTo = minWidthFrom + value4.length,
            boundingClientRect = value4.dom.getBoundingClientRect(),
            {
              height
            } = boundingClientRect;
          if (arg3 && !count2 && (count += boundingClientRect.top - arg3.top), value4 instanceof Class_yt2) minWidthTo > from && fn(value4, minWidthFrom, boundingClientRect);else if (minWidthFrom >= from && (count > 0 && list.push(-count), list.push(height + count), count = 0, value)) {
            let lastChild = value4.dom.lastChild,
              value5 = lastChild ? fn_Je(lastChild) : [];
            if (value5.length) {
              let value6 = value5[value5.length - 1],
                value7 = value3 ? value6.right - boundingClientRect.left : boundingClientRect.right - value6.left;
              value7 > value2 && (value2 = value7, this.minWidth = clientWidth, this.minWidthFrom = minWidthFrom, this.minWidthTo = minWidthTo);
            }
          }
          arg3 && count2 == arg2.children.length - 1 && (count += arg3.bottom - boundingClientRect.bottom), minWidthFrom = minWidthTo + value4.breakAfter;
        }
      };
    return fn(this.tile, 0, null), list;
  }
  textDirectionAt(arg) {
    let {
      tile
    } = this.tile.resolveBlock(arg, 1);
    return getComputedStyle(tile.dom).direction == "rtl" ? const_E.RTL : const_E.LTR;
  }
  measureTextSize() {
    let value = this.tile.blockTiles(arg => {
      if (arg.isLine() && arg.children.length && arg.length <= 20) {
        let width = 0,
          textHeight2;
        for (let item of arg.children) {
          if (!item.isText() || /[^ -~]/.test(item.text)) return;
          let value2 = fn_Je(item.dom);
          if (value2.length != 1) return;
          width += value2[0].width, textHeight2 = value2[0].height;
        }
        if (width) return {
          lineHeight: arg.dom.getBoundingClientRect().height,
          charWidth: width / arg.length,
          textHeight: textHeight2
        };
      }
    });
    if (value) return value;
    let element = document.createElement("div"),
      lineHeight,
      charWidth,
      textHeight;
    return element.className = "cm-line", element.style.width = "99999px", element.style.position = "absolute", element.textContent = "abc def ghi jkl mno pqr stu", this.view.observer.ignore(() => {
      this.tile.dom.appendChild(element);
      let value2 = fn_Je(element.firstChild)[0];
      lineHeight = element.getBoundingClientRect().height, charWidth = value2 && value2.width ? value2.width / 27 : 7, textHeight = value2 && value2.height ? value2.height : lineHeight, element.remove();
    }), {
      lineHeight,
      charWidth,
      textHeight
    };
  }
  computeBlockGapDeco() {
    let list = [],
      viewState = this.view.viewState;
    for (let count = 0, count2 = 0;; count2++) {
      let value = count2 == viewState.viewports.length ? null : viewState.viewports[count2],
        value2 = value ? value.from - 1 : this.view.state.doc.length;
      if (value2 > count) {
        let value3 = (viewState.lineBlockAt(value2).bottom - viewState.lineBlockAt(count).top) / this.view.scaleY;
        list.push(Class_W2.replace({
          widget: new Class_Ei2(value3),
          block: !0,
          inclusive: !0,
          isBlockGap: !0
        }).range(count, value2));
      }
      if (!value) break;
      count = value.to + 1;
    }
    return Class_W2.set(list);
  }
  updateDeco() {
    let count = 1,
      value = this.view.state.facet(const_yi).map(item => (this.dynamicDecorationMap[count++] = typeof item == "function") ? item(this.view) : item),
      value2 = !1,
      value3 = this.view.state.facet(const_Vs).map((item, index) => {
        let value4 = typeof item == "function";
        return value4 && (value2 = !0), value4 ? item(this.view) : item;
      });
    for (value3.length && (this.dynamicDecorationMap[count++] = value2, value.push(Class_T.join(value3))), this.decorations = [this.editContextFormatting, ...value, this.computeBlockGapDeco(), this.view.viewState.lineGapDeco]; count < this.decorations.length;) this.dynamicDecorationMap[count++] = !1;
    this.blockWrappers = this.view.state.facet(const_Sr).map(item => typeof item == "function" ? item(this.view) : item);
  }
  scrollIntoView(arg) {
    if (arg.isSnapshot) {
      let value5 = this.view.viewState.lineBlockAt(arg.range.head);
      this.view.scrollDOM.scrollTop = value5.top - arg.yMargin, this.view.scrollDOM.scrollLeft = arg.xMargin;
      return;
    }
    for (let item of this.view.state.facet(const_zr)) try {
      if (item(this.view, arg.range, arg)) return !0;
    } catch (error) {
      fn_ct(this.view.state, error, "scroll handler");
    }
    let {
        range
      } = arg,
      value = this.coordsAt(range.head, range.assoc || (range.head > range.anchor ? -1 : 1)),
      value2;
    if (!value) return;
    !range.empty && (value2 = this.coordsAt(range.anchor, range.anchor > range.head ? -1 : 1)) && (value = {
      left: Math.min(value.left, value2.left),
      top: Math.min(value.top, value2.top),
      right: Math.max(value.right, value2.right),
      bottom: Math.max(value.bottom, value2.bottom)
    });
    let value3 = fn_Yr2(this.view),
      value4 = {
        left: value.left - value3.left,
        top: value.top - value3.top,
        right: value.right + value3.right,
        bottom: value.bottom + value3.bottom
      },
      {
        offsetWidth,
        offsetHeight
      } = this.view.scrollDOM;
    if (fn_gl(this.view.scrollDOM, value4, range.head < range.anchor ? -1 : 1, arg.x, arg.y, Math.max(Math.min(arg.xMargin, offsetWidth), -offsetWidth), Math.max(Math.min(arg.yMargin, offsetHeight), -offsetHeight), this.view.textDirection == const_E.LTR), window.visualViewport && window.innerHeight - window.visualViewport.height > 1 && (value.top > window.visualViewport.offsetTop + window.visualViewport.height || value.bottom < window.visualViewport.offsetTop)) {
      let value5 = this.view.docView.lineAt(range.head, 1);
      if (value5) {
        let value6 = fn_Sr(value5.dom);
        value5.dom.scrollIntoView({
          block: "nearest"
        }), fn_vr(value6, !1);
      }
    }
  }
  lineHasWidget(arg) {
    let fn = arg2 => arg2.isWidget() || arg2.children.some(fn);
    return fn(this.tile.resolveBlock(arg, 1).tile);
  }
  destroy() {
    fn_ps(this.tile);
  }
}

function fn_ps(arg, arg2) {
  let value = arg2?.get(arg);
  if (value != 1) {
    value == null && arg.destroy();
    for (let item of arg.children) fn_ps(item, arg2);
  }
}

function fn_zl(arg) {
  return fn_V(arg.node) && arg.node.firstChild && (arg.offset == 0 || arg.node.childNodes[arg.offset - 1].contentEditable == "false") && (arg.offset == arg.node.childNodes.length || arg.node.childNodes[arg.offset].contentEditable == "false");
}

function fn_Jr(arg, arg2) {
  let selectionRange = arg.observer.selectionRange;
  if (!selectionRange.focusNode) return null;
  let value = fn_Mr2(selectionRange.focusNode, selectionRange.focusOffset),
    value2 = fn_Tr2(selectionRange.focusNode, selectionRange.focusOffset),
    value3 = value || value2;
  if (value2 && value && value2.node != value.node) {
    let value4 = Class_I.get(value2.node);
    if (!value4 || value4.isText() && value4.text != value2.node.nodeValue) value3 = value2;else if (arg.docView.lastCompositionAfterCursor) {
      let value5 = Class_I.get(value.node);
      !value5 || value5.isText() && value5.text != value.node.nodeValue || (value3 = value2);
    }
  }
  if (arg.docView.lastCompositionAfterCursor = value3 != value, !value3) return null;
  let from = arg2 - value3.offset;
  return {
    from,
    to: from + value3.node.nodeValue.length,
    node: value3.node
  };
}

function fn_Kl(arg, arg2, arg3) {
  let value = fn_Jr(arg, arg3);
  if (!value) return null;
  let {
      node,
      from,
      to
    } = value,
    nodeValue = node.nodeValue;
  if (/[\n\r]/.test(nodeValue) || arg.state.doc.sliceString(value.from, value.to) != nodeValue) return null;
  let invertedDesc = arg2.invertedDesc;
  return {
    range: new Class__(invertedDesc.mapPos(from), invertedDesc.mapPos(to), from, to),
    text: node
  };
}

function fn_ql(arg, arg2) {
  return fn_V(arg) ? (arg2 && arg.childNodes[arg2 - 1].contentEditable == "false" ? 1 : 0) | (arg2 < arg.childNodes.length && arg.childNodes[arg2].contentEditable == "false" ? 2 : 0) : 0;
}

let Class_Sl = class {
  constructor() {
    this.changes = [];
  }
  compareRange(arg, arg2) {
    fn_Qt2(arg, arg2, this.changes);
  }
  comparePoint(arg, arg2) {
    fn_Qt2(arg, arg2, this.changes);
  }
  boundChange(arg) {
    fn_Qt2(arg, arg, this.changes);
  }
};

function fn_jl(arg, arg2, arg3) {
  let value = new Class_Sl();
  return Class_T.compare(arg, arg2, arg3, value), value.changes;
}

class Class_Gl {
  constructor() {
    this.changes = [];
  }
  compareRange(arg, arg2) {
    fn_Qt2(arg, arg2, this.changes);
  }
  comparePoint() {}
  boundChange(arg) {
    fn_Qt2(arg, arg, this.changes);
  }
}

function fn_Ul2(arg, arg2, arg3) {
  let value = new Class_Gl();
  return Class_T.compare(arg, arg2, arg3, value), value.changes;
}

function fn_Yl(arg, arg2) {
  for (let assignedSlot = arg; assignedSlot && assignedSlot != arg2; assignedSlot = assignedSlot.assignedSlot || assignedSlot.parentNode) if (fn_V(assignedSlot) && assignedSlot.contentEditable == "false") return !0;
  return !1;
}

function fn_Xl(arg, arg2) {
  let value = !1;
  return arg2 && arg.iterChangedRanges((arg3, arg4) => {
    arg3 < arg2.to && arg4 > arg2.from && (value = !0);
  }), value;
}

class Class_Ei2 extends Class_xi {
  constructor(height) {
    super(), this.height = height;
  }
  toDOM() {
    let element = document.createElement("div");
    return element.className = "cm-gap", this.updateDOM(element), element;
  }
  eq(arg) {
    return arg.height == this.height;
  }
  updateDOM(arg) {
    return arg.style.height = this.height + "px", !0;
  }
  get editable() {
    return !0;
  }
  get estimatedHeight() {
    return this.height;
  }
  ignoreEvent() {
    return !1;
  }
}

function fn_Jl2(arg, arg2, arg3 = 1) {
  let value = arg.charCategorizer(arg2),
    value2 = arg.doc.lineAt(arg2),
    value3 = arg2 - value2.from;
  if (value2.length == 0) return Class_w.cursor(arg2);
  value3 == 0 ? arg3 = 1 : value3 == value2.length && (arg3 = -1);
  let value4 = value3,
    value5 = value3;
  arg3 < 0 ? value4 = fn_it(value2.text, value3, !1) : value5 = fn_it(value2.text, value3);
  let value6 = value(value2.text.slice(value4, value5));
  for (; value4 > 0;) {
    let value7 = fn_it(value2.text, value4, !1);
    if (value(value2.text.slice(value7, value4)) != value6) break;
    value4 = value7;
  }
  for (; value5 < value2.length;) {
    let value7 = fn_it(value2.text, value5);
    if (value(value2.text.slice(value5, value7)) != value6) break;
    value5 = value7;
  }
  return Class_w.undirectionalRange(value4 + value2.from, value5 + value2.from);
}

function fn_Ql2(arg, arg2, arg3, arg4, arg5) {
  let value = Math.round((arg4 - arg2.left) * arg.defaultCharacterWidth);
  if (arg.lineWrapping && arg3.height > arg.defaultLineHeight * 1.5) {
    let textHeight = arg.viewState.heightOracle.textHeight,
      value3 = Math.floor((arg5 - arg3.top - (arg.defaultLineHeight - textHeight) * .5) / textHeight);
    value += value3 * arg.viewState.heightOracle.lineLength;
  }
  let value2 = arg.state.sliceDoc(arg3.from, arg3.to);
  return arg3.from + fn_ol(value2, value, arg.state.tabSize);
}

function fn_gs(arg, arg2, arg3) {
  let value = arg.lineBlockAt(arg2);
  if (Array.isArray(value.type)) {
    let value2;
    for (let item of value.type) {
      if (item.from > arg2) break;
      if (!(item.to < arg2)) {
        if (item.from < arg2 && item.to > arg2) return item;
        (!value2 || item.type == const_q.Text && (value2.type != item.type || (arg3 < 0 ? item.from < arg2 : item.to > arg2))) && (value2 = item);
      }
    }
    return value2 || value;
  }
  return value;
}

function fn_Zl2(arg, arg2, arg3, arg4) {
  let value = fn_gs(arg, arg2.head, arg2.assoc || -1),
    value2 = !arg4 || value.type != const_q.Text || !(arg.lineWrapping || value.widgetLineBreaks) ? null : arg.coordsAtPos(arg2.assoc < 0 && arg2.head > value.from ? arg2.head - 1 : arg2.head);
  if (value2) {
    let boundingClientRect = arg.dom.getBoundingClientRect(),
      value3 = arg.textDirectionAt(value.from),
      value4 = arg.posAndSideAtCoords({
        x: arg3 == (value3 == const_E.LTR) ? boundingClientRect.right - 1 : boundingClientRect.left + 1,
        y: (value2.top + value2.bottom) / 2
      });
    if (value4) return Class_w.cursor(value4.pos, value4.assoc);
  }
  return Class_w.cursor(arg3 ? value.to : value.from, arg3 ? 1 : -1);
}

function fn_kn(arg, arg2, arg3, arg4) {
  let value = arg.state.doc.lineAt(arg2.head),
    value2 = arg.bidiSpans(value),
    value3 = arg.textDirectionAt(value.from);
  for (let value4 = arg2, value5 = null;;) {
    let value6 = fn_Ml(value, value2, value3, value4, arg3),
      value7 = const_Br;
    if (!value6) {
      if (value.number == (arg3 ? arg.state.doc.lines : 1)) return value4;
      value7 = `
`, value = arg.state.doc.line(value.number + (arg3 ? 1 : -1)), value2 = arg.bidiSpans(value), value6 = arg3 ? Class_w.cursor(value.from, -1) : Class_w.cursor(value.to, 1);
    }
    if (value5) {
      if (!value5(value7)) return value4;
    } else {
      if (!arg4) return value6;
      value5 = arg4(value7);
    }
    value4 = value6;
  }
}

function fn__l(arg, arg2, arg3) {
  let value = arg.state.charCategorizer(arg2),
    value2 = value(arg3);
  return arg4 => {
    let value3 = value(arg4);
    return value2 == const_wt.Space && (value2 = value3), value2 == value3;
  };
}

function fn_th(arg, arg2, arg3, arg4) {
  let head = arg2.head,
    value = arg3 ? 1 : -1;
  if (head == (arg3 ? arg.state.doc.length : 0)) return Class_w.cursor(head, arg2.assoc);
  let goalColumn = arg2.goalColumn,
    value2,
    boundingClientRect = arg.contentDOM.getBoundingClientRect(),
    value3 = arg.coordsAtPos(head, arg2.assoc || ((arg2.empty ? arg3 : arg2.head == arg2.from) ? 1 : -1)),
    documentTop = arg.documentTop;
  if (value3) goalColumn == null && (goalColumn = value3.left - boundingClientRect.left), value2 = value < 0 ? value3.top : value3.bottom;else {
    let value7 = arg.viewState.lineBlockAt(head);
    goalColumn == null && (goalColumn = Math.min(boundingClientRect.right - boundingClientRect.left, arg.defaultCharacterWidth * (head - value7.from))), value2 = (value < 0 ? value7.top : value7.bottom) + documentTop;
  }
  let value4 = boundingClientRect.left + goalColumn,
    value5 = arg.viewState.heightOracle.textHeight >> 1,
    value6 = arg4 ?? value5;
  for (let count = 0;; count += value5) {
    let value7 = value2 + (value6 + count) * value,
      value8 = fn_ms(arg, {
        x: value4,
        y: value7
      }, !1, value);
    if (arg3 ? value7 > boundingClientRect.bottom : value7 < boundingClientRect.top) return Class_w.cursor(value8.pos, value8.assoc);
    let value9 = arg.coordsAtPos(value8.pos, value8.assoc),
      value10 = value9 ? (value9.top + value9.bottom) / 2 : 0;
    if (!value9 || (arg3 ? value10 > value2 : value10 < value2)) return Class_w.cursor(value8.pos, value8.assoc, void 0, goalColumn);
  }
}

function fn_ke(arg, arg2, arg3) {
  for (;;) {
    let count = 0;
    for (let item of arg) item.between(arg2 - 1, arg2 + 1, (arg4, arg5, arg6) => {
      if (arg2 > arg4 && arg2 < arg5) {
        let value = count || arg3 || (arg2 - arg4 < arg5 - arg2 ? -1 : 1);
        arg2 = value < 0 ? arg4 : arg5, count = value;
      }
    });
    if (!count) return arg2;
  }
}

function fn_Qr(arg, arg2) {
  let value = null;
  for (let count = 0; count < arg2.ranges.length; count++) {
    let value2 = arg2.ranges[count],
      value3 = null;
    if (value2.empty) {
      let value4 = fn_ke(arg, value2.from, 0);
      value4 != value2.from && (value3 = Class_w.cursor(value4, -1));
    } else {
      let value4 = fn_ke(arg, value2.from, -1),
        value5 = fn_ke(arg, value2.to, 1);
      (value4 != value2.from || value5 != value2.to) && (value2.undirectional ? value3 = Class_w.undirectionalRange(value2.from, value2.to) : value3 = Class_w.range(value2.from == value2.anchor ? value4 : value5, value2.from == value2.head ? value4 : value5));
    }
    value3 && (value || (value = arg2.ranges.slice()), value[count] = value3);
  }
  return value ? Class_w.create(value, arg2.mainIndex) : arg2;
}

function fn_Ii(arg, arg2, arg3) {
  let value = fn_ke(arg.state.facet(const_Re).map(item => item(arg)), arg3.from, arg2.head > arg3.from ? -1 : 1);
  return value == arg3.from ? arg3 : Class_w.cursor(value, value < arg3.from ? 1 : -1);
}

class Class_at {
  constructor(pos, assoc) {
    this.pos = pos, this.assoc = assoc;
  }
}

function fn_ms(arg, arg2, arg3, arg4) {
  let boundingClientRect = arg.contentDOM.getBoundingClientRect(),
    value = boundingClientRect.top + arg.viewState.paddingTop,
    {
      x: value2,
      y: value3
    } = arg2,
    value4 = value3 - value,
    value5;
  for (;;) {
    if (value4 < 0) return new Class_at(0, 1);
    if (value4 > arg.viewState.docHeight) return new Class_at(arg.state.doc.length, -1);
    if (value5 = arg.elementAtHeight(value4), arg4 == null) break;
    if (value5.type == const_q.Text) {
      if (arg4 < 0 ? value5.to < arg.viewport.from : value5.from > arg.viewport.to) break;
      let value8 = arg.docView.coordsAt(arg4 < 0 ? value5.from : value5.to, arg4 > 0 ? -1 : 1);
      if (value8 && (arg4 < 0 ? value8.top <= value4 + value : value8.bottom >= value4 + value)) break;
    }
    let value7 = arg.viewState.heightOracle.textHeight / 2;
    value4 = arg4 > 0 ? value5.bottom + value7 : value5.top - value7;
  }
  if (arg.viewport.from >= value5.to || arg.viewport.to <= value5.from) {
    if (arg3) return null;
    if (value5.type == const_q.Text) {
      let value7 = fn_Ql2(arg, boundingClientRect, value5, value2, value3);
      return new Class_at(value7, value7 == value5.from ? 1 : -1);
    }
  }
  if (value5.type != const_q.Text) return value4 < (value5.top + value5.bottom) / 2 ? new Class_at(value5.from, 1) : new Class_at(value5.to, -1);
  let value6 = arg.docView.lineAt(value5.from, 2);
  return (!value6 || value6.length != value5.length) && (value6 = arg.docView.lineAt(value5.from, -2)), new Class_eh(arg, value2, value3, arg.textDirectionAt(value5.from)).scanTile(value6, value5.from);
}

class Class_eh {
  constructor(view, arg, arg2, baseDir) {
    this.view = view, this.x = arg, this.y = arg2, this.baseDir = baseDir, this.line = null, this.spans = null;
  }
  bidiSpansAt(arg) {
    return (!this.line || this.line.from > arg || this.line.to < arg) && (this.line = this.view.state.doc.lineAt(arg), this.spans = this.view.bidiSpans(this.line)), this;
  }
  baseDirAt(arg, arg2) {
    let {
      line,
      spans
    } = this.bidiSpansAt(arg);
    return spans[Class_ft.find(spans, arg - line.from, -1, arg2)].level == this.baseDir;
  }
  dirAt(arg, arg2) {
    let {
      line,
      spans
    } = this.bidiSpansAt(arg);
    return spans[Class_ft.find(spans, arg - line.from, -1, arg2)].dir;
  }
  bidiIn(arg, arg2) {
    let {
      spans,
      line
    } = this.bidiSpansAt(arg);
    return spans.length > 1 || spans.length && (spans[0].level != this.baseDir || spans[0].to + line.from < arg2);
  }
  scan(arg, arg2, arg3 = !1) {
    let count = 0,
      value = arg.length - 1,
      set2 = new Set(),
      value2 = this.bidiIn(arg[0], arg[value]),
      value3,
      value4,
      value5 = -1,
      count2 = 1e9,
      value6;
    t: for (; count < value;) {
      let value8 = value - count,
        value9 = count + value >> 1;
      e: if (set2.has(value9)) {
        for (let count4 = 1; count4 < value8; count4++) {
          let value11 = value9 + count4;
          if (value11 >= value && (value11 -= value8), !set2.has(value11)) {
            value9 = value11;
            break e;
          }
        }
        break t;
      }
      set2.add(value9);
      let value10 = arg2(value9),
        count3 = 0;
      if (value10) for (let count4 = 0; count4 < value10.length; count4++) {
        let value11 = value10[count4];
        if (!(value11.width == 0 && value10.length > 1)) if (value11.bottom < this.y) (!value3 || value3.bottom < value11.bottom) && (value3 = value11), count3 = 1;else if (value11.top > this.y) (!value4 || value4.top > value11.top) && (value4 = value11), count3 = -1;else {
          let value12 = value11.left > this.x ? this.x - value11.left : value11.right < this.x ? this.x - value11.right : 0,
            value13 = Math.abs(value12);
          value13 < count2 && (value5 = value9, count2 = value13, value6 = value11), value12 && (count3 = value12 < 0 == (this.baseDir == const_E.LTR) ? -1 : 1);
        }
      }
      count3 == -1 && (!value2 || this.baseDirAt(arg[value9], 1)) ? value = value9 : count3 == 1 && (!value2 || this.baseDirAt(arg[value9 + 1], -1)) && (count = value9 + 1);
    }
    if (!value6) {
      if (!value4 && !value3) return {
        i: 0,
        after: !1
      };
      let value8 = value3 && (!value4 || this.y - value3.bottom < value4.top - this.y) ? value3 : value4;
      return this.y = (value8.top + value8.bottom) / 2, this.scan(arg, arg2, !0);
    }
    if (count2 && !arg3) {
      let {
        top,
        bottom
      } = value6;
      if (value3 && value3.bottom > (top + top + bottom) / 3) return this.y = value3.bottom - 1, this.scan(arg, arg2, !0);
      if (value4 && value4.top < (top + bottom + bottom) / 3) return this.y = value4.top + 1, this.scan(arg, arg2, !0);
    }
    let value7 = (value2 ? this.dirAt(arg[value5], 1) : this.baseDir) == const_E.LTR;
    return {
      i: value5,
      after: this.x > (value6.left + value6.right) / 2 == value7
    };
  }
  scanText(arg, arg2) {
    let list = [];
    for (let count = 0; count < arg.length; count = fn_it(arg.text, count)) list.push(arg2 + count);
    list.push(arg2 + arg.length);
    let value = this.scan(list, arg3 => {
      let value2 = list[arg3] - arg2,
        value3 = list[arg3 + 1] - arg2;
      return fn_De(arg.dom, value2, value3).getClientRects();
    });
    return value.after ? new Class_at(list[value.i + 1], -1) : new Class_at(list[value.i], 1);
  }
  scanTile(arg, arg2) {
    if (!arg.length) return new Class_at(arg2, 1);
    if (arg.children.length == 1) {
      let value4 = arg.children[0];
      if (value4.isText()) return this.scanText(value4, arg2);
      if (value4.isComposite()) return this.scanTile(value4, arg2);
    }
    let list = [arg2];
    for (let count = 0, length = arg2; count < arg.children.length; count++) list.push(length += arg.children[count].length);
    let value = this.scan(list, arg3 => {
        let value4 = arg.children[arg3];
        return value4.flags & 48 ? null : (fn_V(value4.dom) ? value4.dom : fn_De(value4.dom, 0, value4.length)).getClientRects();
      }),
      value2 = arg.children[value.i],
      value3 = list[value.i];
    return value2.isText() ? this.scanText(value2, value3) : value2.isComposite() ? this.scanTile(value2, value3) : value.after ? new Class_at(list[value.i + 1], -1) : new Class_at(value3, 1);
  }
}

const const_St = "\uFFFF";

class Class_ih {
  constructor(points, view) {
    this.points = points, this.view = view, this.text = "", this.lineSeparator = view.state.facet(Class_P.lineSeparator);
  }
  append(text) {
    this.text += text;
  }
  lineBreak() {
    this.text += const_St;
  }
  readRange(arg, arg2) {
    if (!arg) return this;
    let parentNode = arg.parentNode;
    for (let value = arg;;) {
      this.findPointBefore(parentNode, value);
      let length = this.text.length;
      this.readNode(value);
      let value2 = Class_I.get(value),
        nextSibling = value.nextSibling;
      if (nextSibling == arg2) {
        value2?.breakAfter && !nextSibling && parentNode != this.view.contentDOM && this.lineBreak();
        break;
      }
      let value3 = Class_I.get(nextSibling);
      (value2 && value3 ? value2.breakAfter : (value2 ? value2.breakAfter : fn_oi(value)) || fn_oi(nextSibling) && (value.nodeName != "BR" || value2?.isWidget()) && this.text.length > length) && !fn_nh(nextSibling, arg2) && this.lineBreak(), value = nextSibling;
    }
    return this.findPointBefore(parentNode, arg2), this;
  }
  readTextNode(arg) {
    let nodeValue = arg.nodeValue;
    for (let point of this.points) point.node == arg && (point.pos = this.text.length + Math.min(point.offset, nodeValue.length));
    for (let count = 0, value = this.lineSeparator ? null : /\r\n?|\n/g;;) {
      let index = -1,
        length = 1,
        value2;
      if (this.lineSeparator ? (index = nodeValue.indexOf(this.lineSeparator, count), length = this.lineSeparator.length) : (value2 = value.exec(nodeValue)) && (index = value2.index, length = value2[0].length), this.append(nodeValue.slice(count, index < 0 ? nodeValue.length : index)), index < 0) break;
      if (this.lineBreak(), length > 1) for (let point of this.points) point.node == arg && point.pos > this.text.length && (point.pos -= length - 1);
      count = index + length;
    }
  }
  readNode(arg) {
    let value = Class_I.get(arg),
      value2 = value && value.overrideDOMText;
    if (value2 != null) {
      this.findPointInside(arg, value2.length);
      for (let value3 = value2.iter(); !value3.next().done;) value3.lineBreak ? this.lineBreak() : this.append(value3.value);
    } else fn_ee(arg) ? this.readTextNode(arg) : arg.nodeName == "BR" ? arg.nextSibling && this.lineBreak() : fn_V(arg) && this.readRange(arg.firstChild, null);
  }
  findPointBefore(arg, arg2) {
    for (let point of this.points) point.node == arg && arg.childNodes[point.offset] == arg2 && (point.pos = this.text.length);
  }
  findPointInside(arg, arg2) {
    for (let point of this.points) (fn_ee(arg) ? point.node == arg : arg.contains(point.node)) && (point.pos = this.text.length + (fn_sh(arg, point.node, point.offset) ? arg2 : 0));
  }
}

function fn_sh(arg, parentNode, arg2) {
  for (;;) {
    if (!parentNode || arg2 < fn_kt(parentNode)) return !1;
    if (parentNode == arg) return !0;
    arg2 = fn_Ot(parentNode) + 1, parentNode = parentNode.parentNode;
  }
}

function fn_nh(nextSibling, arg) {
  let value;
  for (; !(nextSibling == arg || !nextSibling); nextSibling = nextSibling.nextSibling) {
    let value2 = Class_I.get(nextSibling);
    if (!value2?.isWidget()) return !1;
    value2 && (value || (value = [])).push(value2);
  }
  if (value) {
    for (let item of value) if (item.overrideDOMText?.length) return !1;
  }
  return !0;
}

class Class_Sn {
  constructor(node, offset) {
    this.node = node, this.offset = offset, this.pos = -1;
  }
}

class Class_rh {
  constructor(arg, arg2, arg3, typeOver) {
    this.typeOver = typeOver, this.bounds = null, this.text = "", this.domChanged = arg2 > -1;
    let {
        impreciseHead,
        impreciseAnchor
      } = arg.docView,
      selection = arg.state.selection;
    if (arg.state.readOnly && arg2 > -1) this.newSel = null;else if (arg2 > -1 && (this.bounds = fn_Zr(arg.docView.tile, arg2, arg3, 0))) {
      let value = impreciseHead || impreciseAnchor ? [] : fn_lh(arg),
        value2 = new Class_ih(value, arg);
      value2.readRange(this.bounds.startDOM, this.bounds.endDOM), this.text = value2.text, this.newSel = fn_hh(value, this.bounds.from);
    } else {
      let selectionRange = arg.observer.selectionRange,
        value = impreciseHead && impreciseHead.node == selectionRange.focusNode && impreciseHead.offset == selectionRange.focusOffset || !fn_as(arg.contentDOM, selectionRange.focusNode) ? selection.main.head : arg.docView.posFromDOM(selectionRange.focusNode, selectionRange.focusOffset),
        length = impreciseAnchor && impreciseAnchor.node == selectionRange.anchorNode && impreciseAnchor.offset == selectionRange.anchorOffset || !fn_as(arg.contentDOM, selectionRange.anchorNode) ? selection.main.anchor : arg.docView.posFromDOM(selectionRange.anchorNode, selectionRange.anchorOffset),
        viewport = arg.viewport;
      if ((const_x.ios || const_x.chrome) && value != length && Math.min(value, length) <= selection.main.from && Math.max(value, length) >= selection.main.to && (viewport.from > 0 || viewport.to < arg.state.doc.length)) {
        let value2 = Math.min(value, length),
          value3 = Math.max(value, length),
          value4 = viewport.from - value2,
          value5 = viewport.to - value3;
        (value4 == 0 || value4 == 1 || value2 == 0) && (value5 == 0 || value5 == -1 || value3 == arg.state.doc.length) && (value = 0, length = arg.state.doc.length);
      }
      if (arg.inputState.composing > -1 && selection.ranges.length > 1) this.newSel = selection.replaceRange(Class_w.range(length, value));else if (arg.lineWrapping && length == value && !(selection.main.empty && selection.main.head == value) && arg.inputState.lastTouchTime > Date.now() - 100) {
        let value2 = arg.coordsAtPos(value, -1),
          count = 0;
        value2 && (count = arg.inputState.lastTouchY <= value2.bottom ? -1 : 1), this.newSel = Class_w.create([Class_w.cursor(value, count)]);
      } else this.newSel = Class_w.single(length, value);
    }
  }
}

function fn_Zr(arg, arg2, arg3, from) {
  if (arg.isComposite()) {
    let value = -1,
      from2 = -1,
      value2 = -1,
      value3 = -1;
    for (let count = 0, value4 = from, value5 = from; count < arg.children.length; count++) {
      let value6 = arg.children[count],
        value7 = value4 + value6.length;
      if (value4 < arg2 && value7 > arg3) return fn_Zr(value6, arg2, arg3, value4);
      if (value7 >= arg2 && value == -1 && (value = count, from2 = value4), value4 > arg3 && value6.dom.parentNode == arg.dom) {
        value2 = count, value3 = value5;
        break;
      }
      value5 = value7, value4 = value7 + value6.breakAfter;
    }
    return {
      from: from2,
      to: value3 < 0 ? from + arg.length : value3,
      startDOM: (value ? arg.children[value - 1].dom.nextSibling : null) || arg.dom.firstChild,
      endDOM: value2 < arg.children.length && value2 >= 0 ? arg.children[value2].dom : null
    };
  } else return arg.isText() ? {
    from,
    to: from + arg.length,
    startDOM: arg.dom,
    endDOM: arg.dom.nextSibling
  } : null;
}

function fn_selectPointer(arg, arg2) {
  let value,
    {
      newSel
    } = arg2,
    {
      state
    } = arg,
    main = state.selection.main,
    value2 = arg.inputState.lastKeyTime > Date.now() - 100 ? arg.inputState.lastKeyCode : -1;
  if (arg2.bounds) {
    let {
        from,
        to
      } = arg2.bounds,
      from2 = main.from,
      value3 = null;
    (value2 === 8 || const_x.android && arg2.text.length < to - from) && (from2 = main.to, value3 = "end");
    let value4 = state.doc.sliceString(from, to, const_St),
      value5,
      value6;
    !main.empty && main.from >= from && main.to <= to && (arg2.typeOver || value4 != arg2.text) && value4.slice(0, main.from - from) == arg2.text.slice(0, main.from - from) && value4.slice(main.to - from) == arg2.text.slice(value5 = arg2.text.length - (value4.length - (main.to - from))) ? value = {
      from: main.from,
      to: main.to,
      insert: Class_O.of(arg2.text.slice(main.from - from, value5).split(const_St))
    } : (value6 = fn_to(value4, arg2.text, from2 - from, value3)) && (const_x.chrome && value2 == 13 && value6.toB == value6.from + 2 && arg2.text.slice(value6.from, value6.toB) == const_St + const_St && value6.toB--, value = {
      from: from + value6.from,
      to: from + value6.toA,
      insert: Class_O.of(arg2.text.slice(value6.from, value6.toB).split(const_St))
    });
  } else newSel && (!arg.hasFocus && state.facet(const_mt) || fn_bs2(newSel, main)) && (newSel = null);
  if (!value && !newSel) return !1;
  if ((const_x.mac || const_x.android) && value && value.from == value.to && value.from == main.head - 1 && /^\. ?$/.test(value.insert.toString()) && arg.contentDOM.getAttribute("autocorrect") == "off" ? (newSel && value.insert.length == 2 && (newSel = Class_w.single(newSel.main.anchor - 1, newSel.main.head - 1)), value = {
    from: value.from,
    to: value.to,
    insert: Class_O.of([value.insert.toString().replace(".", " ")])
  }) : state.doc.lineAt(main.from).to < main.to && arg.docView.lineHasWidget(main.to) && arg.inputState.insertingTextAt > Date.now() - 50 ? value = {
    from: main.from,
    to: main.to,
    insert: state.toText(arg.inputState.insertingText)
  } : const_x.chrome && value && value.from == value.to && value.from == main.head && value.insert.toString() == `
 ` && arg.lineWrapping && (newSel && (newSel = Class_w.single(newSel.main.anchor - 1, newSel.main.head - 1)), value = {
    from: main.from,
    to: main.to,
    insert: Class_O.of([" "])
  }), value) return fn_zs2(arg, value, newSel, value2);
  if (newSel && !fn_bs2(newSel, main)) {
    let scrollIntoView = !1,
      userEvent = "select";
    return arg.inputState.lastSelectionTime > Date.now() - 50 && (arg.inputState.lastSelectionOrigin == "select" && (scrollIntoView = !0), userEvent = arg.inputState.lastSelectionOrigin, userEvent == "select.pointer" && (newSel = fn_Qr(state.facet(const_Re).map(item => item(arg)), newSel))), arg.dispatch({
      selection: newSel,
      scrollIntoView,
      userEvent
    }), !0;
  } else return !1;
}

function fn_zs2(arg, arg2, arg3, arg4 = -1) {
  if (const_x.ios && arg.inputState.flushIOSKey(arg2)) return !0;
  let main = arg.state.selection.main;
  if (const_x.android && (arg2.to == main.to && (arg2.from == main.from || arg2.from == main.from - 1 && arg.state.sliceDoc(arg2.from, main.from) == " ") && arg2.insert.length == 1 && arg2.insert.lines == 2 && fn_Zt(arg.contentDOM, "Enter", 13) || (arg2.from == main.from - 1 && arg2.to == main.to && arg2.insert.length == 0 || arg4 == 8 && arg2.insert.length < arg2.to - arg2.from && arg2.to > main.head) && fn_Zt(arg.contentDOM, "Backspace", 8) || arg2.from == main.from && arg2.to == main.to + 1 && arg2.insert.length == 0 && fn_Zt(arg.contentDOM, "Delete", 46))) return !0;
  let string = arg2.insert.toString();
  arg.inputState.composing >= 0 && arg.inputState.composing++;
  let value,
    fn = () => value || (value = fn_inputType(arg, arg2, arg3));
  return arg.state.facet(const_Wr2).some(item => item(arg, arg2.from, arg2.to, string, fn)) || arg.dispatch(fn()), !0;
}

function fn_inputType(arg, changes, arg2) {
  let value,
    state = arg.state,
    main = state.selection.main,
    value2 = -1;
  if (changes.from == changes.to && changes.from < main.from || changes.from > main.to) {
    let value3 = changes.from < main.from ? -1 : 1,
      value4 = value3 < 0 ? main.from : main.to,
      value5 = fn_ke(state.facet(const_Re).map(item => item(arg)), value4, value3);
    changes.from == value5 && (value2 = value5);
  }
  if (value2 > -1) value = {
    changes,
    selection: Class_w.cursor(changes.from + changes.insert.length, -1)
  };else if (changes.from >= main.from && changes.to <= main.to && changes.to - changes.from >= (main.to - main.from) / 3 && (!arg2 || arg2.main.empty && arg2.main.from == changes.from + changes.insert.length) && arg.inputState.composing < 0) {
    let value3 = main.from < changes.from ? state.sliceDoc(main.from, changes.from) : "",
      value4 = main.to > changes.to ? state.sliceDoc(changes.to, main.to) : "";
    value = state.replaceSelection(arg.state.toText(value3 + changes.insert.sliceString(0, void 0, arg.state.lineBreak) + value4));
  } else {
    let changes2 = state.changes(changes),
      value3 = arg2 && arg2.main.to <= changes2.newLength ? arg2.main : void 0;
    if (state.selection.ranges.length > 1 && (arg.inputState.composing >= 0 || arg.inputState.compositionPendingChange) && changes.to <= main.to + 10 && changes.to >= main.to - 10) {
      let value4 = arg.state.sliceDoc(changes.from, changes.to),
        value5,
        value6 = arg2 && fn_Jr(arg, arg2.main.head);
      if (value6) {
        let value8 = changes.insert.length - (changes.to - changes.from);
        value5 = {
          from: value6.from,
          to: value6.to - value8
        };
      } else value5 = arg.state.doc.lineAt(main.head);
      let value7 = main.to - changes.to;
      value = state.changeByRange(range => {
        if (range.from == main.from && range.to == main.to) return {
          changes: changes2,
          range: value3 || range.map(changes2)
        };
        let to = range.to - value7,
          from = to - value4.length;
        if (arg.state.sliceDoc(from, to) != value4 || to >= value5.from && from <= value5.to) return {
          range
        };
        let changes3 = state.changes({
            from,
            to,
            insert: changes.insert
          }),
          value8 = range.to - main.to;
        return {
          changes: changes3,
          range: value3 ? Class_w.range(Math.max(0, value3.anchor + value8), Math.max(0, value3.head + value8)) : range.map(changes3)
        };
      });
    } else value = {
      changes: changes2,
      selection: value3 && state.selection.replaceRange(value3)
    };
  }
  let userEvent = "input.type";
  return (arg.composing || arg.inputState.compositionPendingChange && arg.inputState.compositionEndedAt > Date.now() - 50) && (arg.inputState.compositionPendingChange = !1, userEvent += ".compose", arg.inputState.compositionFirstChange && (userEvent += ".start", arg.inputState.compositionFirstChange = !1)), state.update(value, {
    userEvent,
    scrollIntoView: !0
  });
}

function fn_to(arg, arg2, arg3, arg4) {
  let value = Math.min(arg.length, arg2.length),
    from = 0;
  for (; from < value && arg.charCodeAt(from) == arg2.charCodeAt(from);) from++;
  if (from == value && arg.length == arg2.length) return null;
  let toA = arg.length,
    toB = arg2.length;
  for (; toA > 0 && toB > 0 && arg.charCodeAt(toA - 1) == arg2.charCodeAt(toB - 1);) toA--, toB--;
  if (arg4 == "end") {
    let value2 = Math.max(0, from - Math.min(toA, toB));
    arg3 -= toA + value2 - from;
  }
  if (toA < from && arg.length < arg2.length) {
    let value2 = arg3 <= from && arg3 >= toA ? from - arg3 : 0;
    from -= value2, toB = from + (toB - toA), toA = from;
  } else if (toB < from) {
    let value2 = arg3 <= from && arg3 >= toB ? from - arg3 : 0;
    from -= value2, toA = from + (toA - toB), toB = from;
  }
  return {
    from,
    toA,
    toB
  };
}

function fn_lh(arg) {
  let list = [];
  if (arg.root.activeElement != arg.contentDOM) return list;
  let {
    anchorNode,
    anchorOffset,
    focusNode,
    focusOffset
  } = arg.observer.selectionRange;
  return anchorNode && (list.push(new Class_Sn(anchorNode, anchorOffset)), (focusNode != anchorNode || focusOffset != anchorOffset) && list.push(new Class_Sn(focusNode, focusOffset))), list;
}

function fn_hh(arg, arg2) {
  if (arg.length == 0) return null;
  let pos = arg[0].pos,
    value = arg.length == 2 ? arg[1].pos : pos;
  return pos < 0 || value < 0 ? null : pos == value ? Class_w.create([Class_w.cursor(value + arg2, -1)]) : Class_w.single(pos + arg2, value + arg2);
}

function fn_bs2(arg, arg2) {
  return arg2.head == arg.main.head && arg2.anchor == arg.main.anchor;
}

class Class_ah {
  setSelectionOrigin(lastSelectionOrigin) {
    this.lastSelectionOrigin = lastSelectionOrigin, this.lastSelectionTime = Date.now();
  }
  constructor(view) {
    this.view = view, this.lastKeyCode = 0, this.lastKeyTime = 0, this.touchActive = !1, this.lastTouchTime = 0, this.lastTouchX = 0, this.lastTouchY = 0, this.lastFocusTime = 0, this.lastScrollTop = 0, this.lastScrollLeft = 0, this.lastWheelEvent = 0, this.pendingIOSKey = void 0, this.lastIOSMomentumScroll = 0, this.tabFocusMode = -1, this.lastSelectionOrigin = null, this.lastSelectionTime = 0, this.lastContextMenu = 0, this.scrollHandlers = [], this.handlers = Object.create(null), this.composing = -1, this.compositionFirstChange = null, this.compositionEndedAt = 0, this.compositionPendingKey = !1, this.compositionPendingChange = !1, this.insertingText = "", this.insertingTextAt = 0, this.mouseSelection = null, this.draggedContent = null, this.handleEvent = this.handleEvent.bind(this), this.notifiedFocused = view.hasFocus, const_x.safari && view.contentDOM.addEventListener("input", () => null), const_x.gecko && fn_Ah(view.contentDOM.ownerDocument);
  }
  handleEvent(arg) {
    !fn_wh(this.view, arg) || this.ignoreDuringComposition(arg) || arg.type == "keydown" && this.keydown(arg) || (this.view.updateState != 0 ? Promise.resolve().then(() => this.runHandlers(arg.type, arg)) : this.runHandlers(arg.type, arg));
  }
  runHandlers(arg, arg2) {
    let value = this.handlers[arg];
    if (value) {
      for (let observer of value.observers) observer(this.view, arg2);
      for (let handler of value.handlers) {
        if (arg2.defaultPrevented) break;
        if (handler(this.view, arg2)) {
          arg2.preventDefault();
          break;
        }
      }
    }
  }
  ensureHandlers(arg) {
    let handlers = fn_ch(arg),
      handlers2 = this.handlers,
      contentDOM = this.view.contentDOM;
    for (let value in handlers) if (value != "scroll") {
      let passive = !handlers[value].handlers.length,
        value2 = handlers2[value];
      value2 && passive != !value2.handlers.length && (contentDOM.removeEventListener(value, this.handleEvent), value2 = null), value2 || contentDOM.addEventListener(value, this.handleEvent, {
        passive
      });
    }
    for (let value in handlers2) value != "scroll" && !handlers[value] && contentDOM.removeEventListener(value, this.handleEvent);
    this.handlers = handlers;
  }
  keydown(arg) {
    if (this.lastKeyCode = arg.keyCode, this.lastKeyTime = Date.now(), arg.keyCode == 9 && this.tabFocusMode > -1 && (!this.tabFocusMode || Date.now() <= this.tabFocusMode)) return !0;
    if (this.tabFocusMode > 0 && arg.keyCode != 27 && const_io.indexOf(arg.keyCode) < 0 && (this.tabFocusMode = -1), const_x.android && const_x.chrome && !arg.synthetic && (arg.keyCode == 13 || arg.keyCode == 8)) return this.view.observer.delayAndroidKey(arg.key, arg.keyCode), !0;
    if (const_x.ios && !arg.synthetic && !arg.altKey && !arg.metaKey && (const_eo.some(item => item.keyCode == arg.keyCode) && !arg.ctrlKey || dthkoText.indexOf(arg.key) > -1 && arg.ctrlKey)) {
      let mods = {
        ctrlKey: arg.ctrlKey,
        altKey: arg.altKey,
        metaKey: arg.metaKey,
        shiftKey: arg.shiftKey
      };
      mods.shiftKey && const_x.ios && !/^(off|none)$/.test(this.view.contentDOM.autocapitalize) && fn_fh(this.view.win) && (mods.shiftKey = !1);
      let value = this.pendingIOSKey = {
        key: arg.key,
        keyCode: arg.keyCode,
        mods
      };
      return setTimeout(() => {
        this.pendingIOSKey == value && this.flushIOSKey();
      }, 50), !0;
    }
    return arg.keyCode != 229 && this.view.observer.forceFlush(), !1;
  }
  flushIOSKey(arg) {
    let pendingIOSKey = this.pendingIOSKey;
    return !pendingIOSKey || this.view.observer.pendingRecords().length || pendingIOSKey.key == "Enter" && arg && arg.from < arg.to && /^\S+$/.test(arg.insert.toString()) ? !1 : (this.pendingIOSKey = void 0, fn_Zt(this.view.contentDOM, pendingIOSKey.key, pendingIOSKey.keyCode, pendingIOSKey.mods));
  }
  ignoreDuringComposition(arg) {
    return !/^key/.test(arg.type) || arg.synthetic ? !1 : this.composing > 0 ? !0 : const_x.safari && !const_x.ios && this.compositionPendingKey && Date.now() - this.compositionEndedAt < 100 ? (this.compositionPendingKey = !1, !0) : !1;
  }
  startMouseSelection(mouseSelection) {
    this.mouseSelection && this.mouseSelection.destroy(), this.mouseSelection = mouseSelection;
  }
  update(arg) {
    this.view.observer.update(arg), this.mouseSelection && this.mouseSelection.update(arg), this.draggedContent && arg.docChanged && (this.draggedContent = this.draggedContent.map(arg.changes)), arg.transactions.length && (this.lastKeyCode = this.lastSelectionTime = 0);
  }
  destroy() {
    this.mouseSelection && this.mouseSelection.destroy();
  }
}

function fn_fh(arg) {
  return arg.visualViewport ? arg.visualViewport.height * arg.visualViewport.scale / arg.document.documentElement.clientHeight < .85 : !1;
}

function fn_vn(arg, arg2) {
  return (arg3, arg4) => {
    try {
      return arg2.call(arg, arg4, arg3);
    } catch (error) {
      fn_ct(arg3.state, error);
    }
  };
}

function fn_ch(arg) {
  let value = Object.create(null);
  function fn(arg2) {
    return value[arg2] || (value[arg2] = {
      observers: [],
      handlers: []
    });
  }
  for (let item of arg) {
    let spec = item.spec,
      value2 = spec && spec.plugin.domEventHandlers,
      value3 = spec && spec.plugin.domEventObservers;
    if (value2) for (let value4 in value2) {
      let value5 = value2[value4];
      value5 && fn(value4).handlers.push(fn_vn(item.value, value5));
    }
    if (value3) for (let value4 in value3) {
      let value5 = value3[value4];
      value5 && fn(value4).observers.push(fn_vn(item.value, value5));
    }
  }
  for (let value2 in const_rt) fn(value2).handlers.push(const_rt[value2]);
  for (let value2 in const_Y) fn(value2).observers.push(const_Y[value2]);
  return value;
}

const const_eo = [{
  key: "Backspace",
  keyCode: 8,
  inputType: "deleteContentBackward"
}, {
  key: "Enter",
  keyCode: 13,
  inputType: "insertParagraph"
}, {
  key: "Enter",
  keyCode: 13,
  inputType: "insertLineBreak"
}, {
  key: "Delete",
  keyCode: 46,
  inputType: "deleteContentForward"
}];

const dthkoText = "dthko";

const const_io = [16, 17, 18, 20, 91, 92, 224, 225];

const const_Fe = 6;

function fn_Ve(arg) {
  return Math.max(0, arg) * .7 + 8;
}

function fn_dh(arg, arg2) {
  return Math.max(Math.abs(arg.clientX - arg2.clientX), Math.abs(arg.clientY - arg2.clientY));
}

class const_selectPointer {
  constructor(view, startEvent, style, mustSelect) {
    this.view = view, this.startEvent = startEvent, this.style = style, this.mustSelect = mustSelect, this.scrollSpeed = {
      x: 0,
      y: 0
    }, this.scrolling = -1, this.lastEvent = startEvent, this.scrollParents = fn_kr(view.contentDOM), this.atoms = view.state.facet(const_Re).map(item => item(view));
    let ownerDocument = view.contentDOM.ownerDocument;
    ownerDocument.addEventListener("mousemove", this.move = this.move.bind(this)), ownerDocument.addEventListener("mouseup", this.up = this.up.bind(this)), this.extend = startEvent.shiftKey, this.multiple = view.state.facet(Class_P.allowMultipleSelections) && fn_gh(view, startEvent), this.dragging = fn_bh(view, startEvent) && fn_ro(startEvent) == 1 ? null : !1;
  }
  start(arg) {
    this.dragging === !1 && this.select(arg);
  }
  move(lastEvent) {
    if (lastEvent.buttons == 0) return this.destroy();
    if (this.dragging || this.dragging == null && fn_dh(this.startEvent, lastEvent) < 10) return;
    this.select(this.lastEvent = lastEvent);
    let count = 0,
      count2 = 0,
      left = 0,
      top = 0,
      right = this.view.win.innerWidth,
      bottom = this.view.win.innerHeight;
    this.scrollParents.x && ({
      left,
      right
    } = this.scrollParents.x.getBoundingClientRect()), this.scrollParents.y && ({
      top,
      bottom
    } = this.scrollParents.y.getBoundingClientRect());
    let value = fn_Yr2(this.view);
    lastEvent.clientX - value.left <= left + const_Fe ? count = -fn_Ve(left - lastEvent.clientX) : lastEvent.clientX + value.right >= right - const_Fe && (count = fn_Ve(lastEvent.clientX - right)), lastEvent.clientY - value.top <= top + const_Fe ? count2 = -fn_Ve(top - lastEvent.clientY) : lastEvent.clientY + value.bottom >= bottom - const_Fe && (count2 = fn_Ve(lastEvent.clientY - bottom)), this.setScrollSpeed(count, count2);
  }
  up(arg) {
    this.dragging == null && this.select(this.lastEvent), this.dragging || arg.preventDefault(), this.destroy();
  }
  destroy() {
    this.setScrollSpeed(0, 0);
    let ownerDocument = this.view.contentDOM.ownerDocument;
    ownerDocument.removeEventListener("mousemove", this.move), ownerDocument.removeEventListener("mouseup", this.up), this.view.inputState.mouseSelection = this.view.inputState.draggedContent = null;
  }
  setScrollSpeed(arg, arg2) {
    this.scrollSpeed = {
      x: arg,
      y: arg2
    }, arg || arg2 ? this.scrolling < 0 && (this.scrolling = setInterval(() => this.scroll(), 50)) : this.scrolling > -1 && (clearInterval(this.scrolling), this.scrolling = -1);
  }
  scroll() {
    let {
      x: scrollLeft,
      y: scrollTop
    } = this.scrollSpeed;
    scrollLeft && this.scrollParents.x && (this.scrollParents.x.scrollLeft += scrollLeft, scrollLeft = 0), scrollTop && this.scrollParents.y && (this.scrollParents.y.scrollTop += scrollTop, scrollTop = 0), (scrollLeft || scrollTop) && this.view.win.scrollBy(scrollLeft, scrollTop), this.dragging === !1 && this.select(this.lastEvent);
  }
  select(arg) {
    let {
        view
      } = this,
      selection = fn_Qr(this.atoms, this.style.get(arg, this.extend, this.multiple));
    (this.mustSelect || !selection.eq(view.state.selection, this.dragging === !1)) && this.view.dispatch({
      selection,
      userEvent: "select.pointer"
    }), this.mustSelect = !1;
  }
  update(arg) {
    arg.transactions.some(transaction => transaction.isUserEvent("input.type")) ? this.destroy() : this.style.update(arg) && setTimeout(() => this.select(this.lastEvent), 20);
  }
}

function fn_gh(arg, arg2) {
  let value = arg.state.facet(const_Lr);
  return value.length ? value[0](arg2) : const_x.mac ? arg2.metaKey : arg2.ctrlKey;
}

function fn_mh(arg, arg2) {
  let value = arg.state.facet(const_Er);
  return value.length ? value[0](arg2) : const_x.mac ? !arg2.altKey : !arg2.ctrlKey;
}

function fn_bh(arg, arg2) {
  let {
    main
  } = arg.state.selection;
  if (main.empty) return !1;
  let value = fn_Te2(arg.root);
  if (!value || value.rangeCount == 0) return !0;
  let clientRects = value.getRangeAt(0).getClientRects();
  for (let count = 0; count < clientRects.length; count++) {
    let value2 = clientRects[count];
    if (value2.left <= arg2.clientX && value2.right >= arg2.clientX && value2.top <= arg2.clientY && value2.bottom >= arg2.clientY) return !0;
  }
  return !1;
}

function fn_wh(arg, arg2) {
  if (!arg2.bubbles) return !0;
  if (arg2.defaultPrevented) return !1;
  for (let target = arg2.target, value; target != arg.contentDOM; target = target.parentNode) if (!target || target.nodeType == 11 || (value = Class_I.get(target)) && value.isWidget() && !value.isHidden && value.widget.ignoreEvent(arg2)) return !1;
  return !0;
}

const const_rt = Object.create(null);

const const_Y = Object.create(null);

const const_so = const_x.ie && const_x.ie_version < 15 || const_x.ios && const_x.webkit_version < 604;

function fn_xh(arg) {
  let parentNode = arg.dom.parentNode;
  if (!parentNode) return;
  let value = parentNode.appendChild(document.createElement("textarea"));
  value.style.cssText = "position: fixed; left: -10000px; top: 10px", value.focus(), setTimeout(() => {
    arg.focus(), value.remove(), fn_inputPaste(arg, value.value);
  }, 50);
}

function fn_vi(arg, arg2, arg3) {
  for (let item of arg.facet(arg2)) arg3 = item(arg3, arg);
  return arg3;
}

function fn_inputPaste(arg, arg2) {
  arg2 = fn_vi(arg.state, const_Ws, arg2);
  let {
      state
    } = arg,
    value,
    count = 1,
    text = state.toText(arg2),
    value2 = text.lines == state.selection.ranges.length;
  if (const_ws2 != null && state.selection.ranges.every(range => range.empty) && const_ws2 == text.toString()) {
    let from = -1;
    value = state.changeByRange(range => {
      let value3 = state.doc.lineAt(range.from);
      if (value3.from == from) return {
        range
      };
      from = value3.from;
      let text2 = state.toText((value2 ? text.line(count++).text : arg2) + state.lineBreak);
      return {
        changes: {
          from: value3.from,
          insert: text2
        },
        range: Class_w.cursor(range.from + text2.length, -1)
      };
    });
  } else value2 ? value = state.changeByRange(arg3 => {
    let value3 = text.line(count++);
    return {
      changes: {
        from: arg3.from,
        to: arg3.to,
        insert: value3.text
      },
      range: Class_w.cursor(arg3.from + value3.length, -1)
    };
  }) : value = state.replaceSelection(text);
  arg.dispatch(value, {
    userEvent: "input.paste",
    scrollIntoView: !0
  });
}

const_Y.scroll = arg => {
  let inputState = arg.inputState;
  inputState.lastScrollTop = arg.scrollDOM.scrollTop, inputState.lastScrollLeft = arg.scrollDOM.scrollLeft, const_x.ios && !inputState.touchActive && (inputState.lastIOSMomentumScroll = Date.now());
}, const_Y.wheel = const_Y.mousewheel = arg => {
  arg.inputState.lastWheelEvent = Date.now();
}, const_rt.keydown = (arg, arg2) => (arg.inputState.setSelectionOrigin("select"), arg2.keyCode == 27 && arg.inputState.tabFocusMode != 0 && (arg.inputState.tabFocusMode = Date.now() + 2e3), !1), const_Y.touchstart = (arg, arg2) => {
  let inputState = arg.inputState,
    value = arg2.targetTouches[0];
  inputState.touchActive = !0, inputState.lastTouchTime = Date.now(), value && (inputState.lastTouchX = value.clientX, inputState.lastTouchY = value.clientY), inputState.setSelectionOrigin("select.pointer");
}, const_Y.touchmove = arg => {
  arg.inputState.setSelectionOrigin("select.pointer");
}, const_Y.touchend = (arg, arg2) => {
  arg.inputState.touchActive = !1;
}, const_rt.mousedown = (arg, arg2) => {
  if (arg.observer.flush(), arg.inputState.lastTouchTime > Date.now() - 2e3) return !1;
  let value = null;
  for (let item of arg.state.facet(const_Ir)) if (value = item(arg, arg2), value) break;
  if (!value && arg2.button == 0 && (value = fn_kh(arg, arg2)), value) {
    let value2 = !arg.hasFocus;
    arg.inputState.startMouseSelection(new const_selectPointer(arg, arg2, value, value2)), value2 && arg.observer.ignore(() => {
      fn_Cr(arg.contentDOM);
      let activeElement = arg.root.activeElement;
      activeElement && !activeElement.contains(arg.contentDOM) && activeElement.blur();
    });
    let mouseSelection = arg.inputState.mouseSelection;
    if (mouseSelection) return mouseSelection.start(arg2), mouseSelection.dragging === !1;
  } else arg.inputState.setSelectionOrigin("select.pointer");
  return !1;
};

function fn_Cn(arg, arg2, arg3, arg4) {
  if (arg4 == 1) return Class_w.cursor(arg2, arg3);
  if (arg4 == 2) return fn_Jl2(arg.state, arg2, arg3);
  {
    let value = arg.docView.lineAt(arg2, arg3),
      value2 = arg.state.doc.lineAt(value ? value.posAtEnd : arg2),
      value3 = value ? value.posAtStart : value2.from,
      value4 = value ? value.posAtEnd : value2.to;
    return value4 < arg.state.doc.length && value4 == value2.to && value4++, Class_w.undirectionalRange(value3, value4);
  }
}

const ie2 = const_x.ie && const_x.ie_version <= 11;

let const_An = null;

let const_Mn2 = 0;

let const_Tn = 0;

function fn_ro(arg) {
  if (!ie2) return arg.detail;
  let value = const_An,
    value2 = const_Tn;
  return const_An = arg, const_Tn = Date.now(), const_Mn2 = !value || value2 > Date.now() - 400 && Math.abs(value.clientX - arg.clientX) < 2 && Math.abs(value.clientY - arg.clientY) < 2 ? (const_Mn2 + 1) % 3 : 1;
}

function fn_kh(arg, arg2) {
  let value = arg.posAndSideAtCoords({
      x: arg2.clientX,
      y: arg2.clientY
    }, !1),
    value2 = fn_ro(arg2),
    selection = arg.state.selection;
  return {
    update(arg3) {
      arg3.docChanged && (value.pos = arg3.changes.mapPos(value.pos), selection = selection.map(arg3.changes));
    },
    get(arg3, arg4, arg5) {
      let value3 = arg.posAndSideAtCoords({
          x: arg3.clientX,
          y: arg3.clientY
        }, !1),
        value4,
        value5 = fn_Cn(arg, value3.pos, value3.assoc, value2);
      if (value.pos != value3.pos && !arg4) {
        let value6 = fn_Cn(arg, value.pos, value.assoc, value2),
          value7 = Math.min(value6.from, value5.from),
          value8 = Math.max(value6.to, value5.to);
        value5 = value7 < value5.from ? Class_w.range(value7, value8, value5.assoc) : Class_w.range(value8, value7, value5.assoc);
      }
      return arg4 ? selection.replaceRange(selection.main.extend(value5.from, value5.to, value5.assoc)) : arg5 && value2 == 1 && selection.ranges.length > 1 && (value4 = fn_Sh2(selection, value3.pos)) ? value4 : arg5 ? selection.addRange(value5) : Class_w.create([value5]);
    }
  };
}

function fn_Sh2(arg, arg2) {
  for (let count = 0; count < arg.ranges.length; count++) {
    let {
      from,
      to
    } = arg.ranges[count];
    if (from <= arg2 && to >= arg2) return Class_w.create(arg.ranges.slice(0, count).concat(arg.ranges.slice(count + 1)), arg.mainIndex == count ? 0 : arg.mainIndex - (arg.mainIndex > count ? 1 : 0));
  }
  return null;
}

const_rt.dragstart = (arg, arg2) => {
  let {
    selection: {
      main
    }
  } = arg.state;
  if (arg2.target.draggable) {
    let value = arg.docView.tile.nearest(arg2.target);
    if (value && value.isWidget()) {
      let posAtStart = value.posAtStart,
        value2 = posAtStart + value.length;
      (posAtStart >= main.to || value2 <= main.from) && (main = Class_w.undirectionalRange(posAtStart, value2));
    }
  }
  let {
    inputState
  } = arg;
  return inputState.mouseSelection && (inputState.mouseSelection.dragging = !0), inputState.draggedContent = main, arg2.dataTransfer && (arg2.dataTransfer.setData("Text", fn_vi(arg.state, const_Hs, arg.state.sliceDoc(main.from, main.to))), arg2.dataTransfer.effectAllowed = "copyMove"), !1;
}, const_rt.dragend = arg => (arg.inputState.draggedContent = null, !1);

function fn_moveDrop(arg, arg2, insert, arg3) {
  if (insert = fn_vi(arg.state, const_Ws, insert), !insert) return;
  let from = arg.posAtCoords({
      x: arg2.clientX,
      y: arg2.clientY
    }, !1),
    {
      draggedContent
    } = arg.inputState,
    value = arg3 && draggedContent && fn_mh(arg, arg2) ? {
      from: draggedContent.from,
      to: draggedContent.to
    } : null,
    value2 = {
      from,
      insert
    },
    changes = arg.state.changes(value ? [value, value2] : value2);
  arg.focus(), arg.dispatch({
    changes,
    selection: {
      anchor: changes.mapPos(from, -1),
      head: changes.mapPos(from, 1)
    },
    userEvent: value ? "move.drop" : "input.drop"
  }), arg.inputState.draggedContent = null;
}

const_rt.drop = (arg, arg2) => {
  if (!arg2.dataTransfer) return !1;
  if (arg.state.readOnly) return !0;
  let files = arg2.dataTransfer.files;
  if (files && files.length) {
    let value = Array(files.length),
      count = 0,
      onerror = () => {
        ++count == files.length && fn_moveDrop(arg, arg2, value.filter(item => item != null).join(arg.state.lineBreak), !1);
      };
    for (let count2 = 0; count2 < files.length; count2++) {
      let fileReader = new FileReader();
      fileReader.onerror = onerror, fileReader.onload = () => {
        /[\x00-\x08\x0e-\x1f]{2}/.test(fileReader.result) || (value[count2] = fileReader.result), onerror();
      }, fileReader.readAsText(files[count2]);
    }
    return !0;
  } else {
    let data = arg2.dataTransfer.getData("Text");
    if (data) return fn_moveDrop(arg, arg2, data, !0), !0;
  }
  return !1;
}, const_rt.paste = (arg, arg2) => {
  if (arg.state.readOnly) return !0;
  arg.observer.flush();
  let value = const_so ? null : arg2.clipboardData;
  return value ? (fn_inputPaste(arg, value.getData("text/plain") || value.getData("text/uri-list")), !0) : (fn_xh(arg), !1);
};

function fn_vh(arg, value) {
  let parentNode = arg.dom.parentNode;
  if (!parentNode) return;
  let value2 = parentNode.appendChild(document.createElement("textarea"));
  value2.style.cssText = "position: fixed; left: -10000px; top: 10px", value2.value = value, value2.focus(), value2.selectionEnd = value.length, value2.selectionStart = 0, setTimeout(() => {
    value2.remove(), arg.focus();
  }, 50);
}

function fn_Ch2(arg) {
  let list = [],
    ranges = [],
    linewise = !1;
  for (let range of arg.selection.ranges) range.empty || (list.push(arg.sliceDoc(range.from, range.to)), ranges.push(range));
  if (!list.length) {
    let number = -1;
    for (let {
      from
    } of arg.selection.ranges) {
      let value = arg.doc.lineAt(from);
      value.number > number && (list.push(value.text), ranges.push({
        from: value.from,
        to: Math.min(arg.doc.length, value.to + 1)
      })), number = value.number;
    }
    linewise = !0;
  }
  return {
    text: fn_vi(arg, const_Hs, list.join(arg.lineBreak)),
    ranges,
    linewise
  };
}

let const_ws2 = null;

const_rt.copy = const_rt.cut = (arg, arg2) => {
  if (!fn_xe(arg.contentDOM, arg.observer.selectionRange)) return !1;
  let {
    text,
    ranges,
    linewise
  } = fn_Ch2(arg.state);
  if (!text && !linewise) return !1;
  const_ws2 = linewise ? text : null, arg2.type == "cut" && !arg.state.readOnly && arg.dispatch({
    changes: ranges,
    scrollIntoView: !0,
    userEvent: "delete.cut"
  });
  let value = const_so ? null : arg2.clipboardData;
  return value ? (value.clearData(), value.setData("text/plain", text), !0) : (fn_vh(arg, text), !1);
};

const const_oo = Class_ae.define();

function fn_lo(arg, arg2) {
  let effects = [];
  for (let item of arg.facet(const_Hr2)) {
    let value = item(arg, arg2);
    value && effects.push(value);
  }
  return effects.length ? arg.update({
    effects,
    annotations: const_oo.of(!0)
  }) : null;
}

function fn_ho2(arg) {
  setTimeout(() => {
    let hasFocus = arg.hasFocus;
    if (hasFocus != arg.inputState.notifiedFocused) {
      let value = fn_lo(arg.state, hasFocus);
      value ? arg.dispatch(value) : arg.update([]);
    }
  }, 10);
}

const_Y.focus = arg => {
  arg.inputState.lastFocusTime = Date.now(), !arg.scrollDOM.scrollTop && (arg.inputState.lastScrollTop || arg.inputState.lastScrollLeft) && (arg.scrollDOM.scrollTop = arg.inputState.lastScrollTop, arg.scrollDOM.scrollLeft = arg.inputState.lastScrollLeft), fn_ho2(arg);
}, const_Y.blur = arg => {
  arg.observer.clearSelectionRange(), fn_ho2(arg);
}, const_Y.compositionstart = const_Y.compositionupdate = (arg, arg2) => {
  if (!arg.observer.editContext && (arg.inputState.compositionFirstChange == null && (arg.inputState.compositionFirstChange = !0), arg.inputState.composing < 0)) {
    let {
      main
    } = arg.state.selection;
    !main.empty && arg.lineBlockAt(main.from).from != arg.lineBlockAt(main.to).from && !arg.state.readOnly && arg.dispatch({
      changes: arg.state.selection.ranges.filter(range => !range.empty).map(item => ({
        from: item.from,
        to: item.to
      })),
      userEvent: "input"
    }), arg.inputState.composing = 0;
  }
}, const_Y.compositionend = arg => {
  arg.observer.editContext || (arg.inputState.composing = -1, arg.inputState.compositionEndedAt = Date.now(), arg.inputState.compositionPendingKey = !0, arg.inputState.compositionPendingChange = arg.observer.pendingRecords().length > 0, arg.inputState.compositionFirstChange = null, const_x.chrome && const_x.android ? arg.observer.flushSoon() : arg.inputState.compositionPendingChange ? Promise.resolve().then(() => arg.observer.flush()) : setTimeout(() => {
    arg.inputState.composing < 0 && arg.docView.hasComposition && arg.update([]);
  }, 50));
}, const_Y.contextmenu = arg => {
  arg.inputState.lastContextMenu = Date.now();
}, const_rt.beforeinput = (arg, arg2) => {
  var dataTransfer, visualViewport;
  if ((arg2.inputType == "insertText" || arg2.inputType == "insertCompositionText") && (arg.inputState.insertingText = arg2.data, arg.inputState.insertingTextAt = Date.now()), arg2.inputType == "insertReplacementText" && arg.observer.editContext) {
    let value2 = (dataTransfer = arg2.dataTransfer) === null || dataTransfer === void 0 ? void 0 : dataTransfer.getData("text/plain"),
      targetRanges = arg2.getTargetRanges();
    if (value2 && targetRanges.length) {
      let value3 = targetRanges[0],
        from = arg.posAtDOM(value3.startContainer, value3.startOffset),
        to = arg.posAtDOM(value3.endContainer, value3.endOffset);
      return fn_zs2(arg, {
        from,
        to,
        insert: arg.state.toText(value2)
      }, null), !0;
    }
  }
  let value;
  if (const_x.chrome && const_x.android && (value = const_eo.find(item => item.inputType == arg2.inputType)) && (arg.observer.delayAndroidKey(value.key, value.keyCode), value.key == "Backspace" || value.key == "Delete")) {
    let value2 = ((visualViewport = window.visualViewport) === null || visualViewport === void 0 ? void 0 : visualViewport.height) || 0;
    setTimeout(() => {
      var visualViewport2;
      (((visualViewport2 = window.visualViewport) === null || visualViewport2 === void 0 ? void 0 : visualViewport2.height) || 0) > value2 + 10 && arg.hasFocus && (arg.contentDOM.blur(), arg.focus());
    }, 100);
  }
  return const_x.ios && arg2.inputType == "deleteContentForward" && arg.observer.flushSoon(), const_x.safari && arg2.inputType == "insertText" && arg.inputState.composing >= 0 && setTimeout(() => const_Y.compositionend(arg, arg2), 20), !1;
};

const set = new Set();

function fn_Ah(arg) {
  set.has(arg) || (set.add(arg), arg.addEventListener("copy", () => {}), arg.addEventListener("cut", () => {}));
}

const const_Pn = ["pre-wrap", "normal", "pre-line", "break-spaces"];

let const_re2 = !1;

function fn_Rn2() {
  const_re2 = !1;
}

class Class_Mh {
  constructor(lineWrapping) {
    this.lineWrapping = lineWrapping, this.doc = Class_O.empty, this.heightSamples = {}, this.lineHeight = 14, this.charWidth = 7, this.textHeight = 14, this.lineLength = 30;
  }
  heightForGap(arg, arg2) {
    let value = this.doc.lineAt(arg2).number - this.doc.lineAt(arg).number + 1;
    return this.lineWrapping && (value += Math.max(0, Math.ceil((arg2 - arg - value * this.lineLength * .5) / this.lineLength))), this.lineHeight * value;
  }
  heightForLine(arg) {
    return this.lineWrapping ? (1 + Math.max(0, Math.ceil((arg - this.lineLength) / Math.max(1, this.lineLength - 5)))) * this.lineHeight : this.lineHeight;
  }
  setDoc(doc) {
    return this.doc = doc, this;
  }
  mustRefreshForWrapping(arg) {
    return const_Pn.indexOf(arg) > -1 != this.lineWrapping;
  }
  mustRefreshForHeights(arg) {
    let value = !1;
    for (let count = 0; count < arg.length; count++) {
      let value2 = arg[count];
      value2 < 0 ? count++ : this.heightSamples[Math.floor(value2 * 10)] || (value = !0, this.heightSamples[Math.floor(value2 * 10)] = !0);
    }
    return value;
  }
  refresh(arg, lineHeight, charWidth, textHeight, lineLength, arg2) {
    let lineWrapping = const_Pn.indexOf(arg) > -1,
      value = Math.abs(lineHeight - this.lineHeight) > .3 || this.lineWrapping != lineWrapping;
    if (this.lineWrapping = lineWrapping, this.lineHeight = lineHeight, this.charWidth = charWidth, this.textHeight = textHeight, this.lineLength = lineLength, value) {
      this.heightSamples = {};
      for (let count = 0; count < arg2.length; count++) {
        let value2 = arg2[count];
        value2 < 0 ? count++ : this.heightSamples[Math.floor(value2 * 10)] = !0;
      }
    }
    return value;
  }
}

class Class_Th {
  constructor(from, heights) {
    this.from = from, this.heights = heights, this.index = 0;
  }
  get more() {
    return this.index < this.heights.length;
  }
}

class Class_et {
  constructor(from, length, top, height, _content) {
    this.from = from, this.length = length, this.top = top, this.height = height, this._content = _content;
  }
  get type() {
    return typeof this._content == "number" ? const_q.Text : Array.isArray(this._content) ? this._content : this._content.type;
  }
  get to() {
    return this.from + this.length;
  }
  get bottom() {
    return this.top + this.height;
  }
  get widget() {
    return this._content instanceof Class_Ht2 ? this._content.widget : null;
  }
  get widgetLineBreaks() {
    return typeof this._content == "number" ? this._content : 0;
  }
  join(arg) {
    let value = (Array.isArray(this._content) ? this._content : [this]).concat(Array.isArray(arg._content) ? arg._content : [arg]);
    return new Class_et(this.from, this.length + arg.length, this.top, this.height + arg.height, value);
  }
}

var const_B = function (arg) {
  return arg[arg.ByPos = 0] = "ByPos", arg[arg.ByHeight = 1] = "ByHeight", arg[arg.ByPosNoHeight = 2] = "ByPosNoHeight", arg;
}(const_B || (const_B = {}));

const const_Qe = .001;

class Class_U {
  constructor(length, height, flags = 2) {
    this.length = length, this.height = height, this.flags = flags;
  }
  get outdated() {
    return (this.flags & 2) > 0;
  }
  set outdated(arg) {
    this.flags = (arg ? 2 : 0) | this.flags & -3;
  }
  setHeight(height) {
    this.height != height && (Math.abs(this.height - height) > const_Qe && (const_re2 = !0), this.height = height);
  }
  replace(arg, arg2, arg3) {
    return Class_U.of(arg3);
  }
  decomposeLeft(arg, arg2) {
    arg2.push(this);
  }
  decomposeRight(arg, arg2) {
    arg2.push(this);
  }
  applyChanges(arg, arg2, arg3, arg4) {
    let value = this,
      doc = arg3.doc;
    for (let value2 = arg4.length - 1; value2 >= 0; value2--) {
      let {
          fromA,
          toA,
          fromB,
          toB
        } = arg4[value2],
        value3 = value.lineAt(fromA, const_B.ByPosNoHeight, arg3.setDoc(arg2), 0, 0),
        value4 = value3.to >= toA ? value3 : value.lineAt(toA, const_B.ByPosNoHeight, arg3, 0, 0);
      for (toB += value4.to - toA, toA = value4.to; value2 > 0 && value3.from <= arg4[value2 - 1].toA;) fromA = arg4[value2 - 1].fromA, fromB = arg4[value2 - 1].fromB, value2--, fromA < value3.from && (value3 = value.lineAt(fromA, const_B.ByPosNoHeight, arg3, 0, 0));
      fromB += value3.from - fromA, fromA = value3.from;
      let value5 = Class_Ks.build(arg3.setDoc(doc), arg, fromB, toB);
      value = fn_ci(value, value.replace(fromA, toA, value5));
    }
    return value.updateHeight(arg3, 0);
  }
  static empty() {
    return new Class_Q(0, 0, 0);
  }
  static of(arg) {
    if (arg.length == 1) return arg[0];
    let count = 0,
      length = arg.length,
      size = 0,
      size2 = 0;
    for (;;) if (count == length) {
      if (size > size2 * 2) {
        let value2 = arg[count - 1];
        value2.break ? arg.splice(--count, 1, value2.left, null, value2.right) : arg.splice(--count, 1, value2.left, value2.right), length += 1 + value2.break, size -= value2.size;
      } else if (size2 > size * 2) {
        let value2 = arg[length];
        value2.break ? arg.splice(length, 1, value2.left, null, value2.right) : arg.splice(length, 1, value2.left, value2.right), length += 2 + value2.break, size2 -= value2.size;
      } else break;
    } else if (size < size2) {
      let value2 = arg[count++];
      value2 && (size += value2.size);
    } else {
      let value2 = arg[--length];
      value2 && (size2 += value2.size);
    }
    let value = !1;
    return arg[count - 1] == null ? (value = !0, count--) : arg[count] == null && (value = !0, length++), new Class_Oh(Class_U.of(arg.slice(0, count)), value, Class_U.of(arg.slice(length)));
  }
}

function fn_ci(arg, arg2) {
  return arg == arg2 ? arg : (arg.constructor != arg2.constructor && (const_re2 = !0), arg2);
}

Class_U.prototype.size = 1;

const const_Dh = Class_W2.replace({});

class Class_ao extends Class_U {
  constructor(arg, arg2, deco) {
    super(arg, arg2), this.deco = deco, this.spaceAbove = 0;
  }
  mainBlock(arg, arg2) {
    return new Class_et(arg2, this.length, arg + this.spaceAbove, this.height - this.spaceAbove, this.deco || 0);
  }
  blockAt(arg, arg2, arg3, arg4) {
    return this.spaceAbove && arg < arg3 + this.spaceAbove ? new Class_et(arg4, 0, arg3, this.spaceAbove, const_Dh) : this.mainBlock(arg3, arg4);
  }
  lineAt(arg, arg2, arg3, arg4, arg5) {
    let value = this.mainBlock(arg4, arg5);
    return this.spaceAbove ? this.blockAt(0, arg3, arg4, arg5).join(value) : value;
  }
  forEachLine(arg, arg2, arg3, arg4, arg5, arg6) {
    arg <= arg5 + this.length && arg2 >= arg5 && arg6(this.lineAt(0, const_B.ByPos, arg3, arg4, arg5));
  }
  setMeasuredHeight(arg) {
    let value = arg.heights[arg.index++];
    value < 0 ? (this.spaceAbove = -value, value = arg.heights[arg.index++]) : this.spaceAbove = 0, this.setHeight(value);
  }
  updateHeight(arg, arg2 = 0, arg3 = !1, arg4) {
    return arg4 && arg4.from <= arg2 && arg4.more && this.setMeasuredHeight(arg4), this.outdated = !1, this;
  }
  toString() {
    return `block(${this.length})`;
  }
}

class Class_Q extends Class_ao {
  constructor(arg, arg2, spaceAbove) {
    super(arg, arg2, null), this.collapsed = 0, this.widgetHeight = 0, this.breaks = 0, this.spaceAbove = spaceAbove;
  }
  mainBlock(arg, arg2) {
    return new Class_et(arg2, this.length, arg + this.spaceAbove, this.height - this.spaceAbove, this.breaks);
  }
  replace(arg, arg2, arg3) {
    let value = arg3[0];
    return arg3.length == 1 && (value instanceof Class_Q || value instanceof Class_z && value.flags & 4) && Math.abs(this.length - value.length) < 10 ? (value instanceof Class_z ? value = new Class_Q(value.length, this.height, this.spaceAbove) : value.height = this.height, this.outdated || (value.outdated = !1), value) : Class_U.of(arg3);
  }
  updateHeight(arg, arg2 = 0, arg3 = !1, arg4) {
    return arg4 && arg4.from <= arg2 && arg4.more ? this.setMeasuredHeight(arg4) : (arg3 || this.outdated) && (this.spaceAbove = 0, this.setHeight(Math.max(this.widgetHeight, arg.heightForLine(this.length - this.collapsed)) + this.breaks * arg.lineHeight)), this.outdated = !1, this;
  }
  toString() {
    return `line(${this.length}${this.collapsed ? -this.collapsed : ""}${this.widgetHeight ? ":" + this.widgetHeight : ""})`;
  }
}

class Class_z extends Class_U {
  constructor(arg) {
    super(arg, 0);
  }
  heightMetrics(arg, arg2) {
    let number = arg.doc.lineAt(arg2).number,
      number2 = arg.doc.lineAt(arg2 + this.length).number,
      value = number2 - number + 1,
      perLine,
      perChar = 0;
    if (arg.lineWrapping) {
      let value2 = Math.min(this.height, arg.lineHeight * value);
      perLine = value2 / value, this.length > value + 1 && (perChar = (this.height - value2) / (this.length - value - 1));
    } else perLine = this.height / value;
    return {
      firstLine: number,
      lastLine: number2,
      perLine,
      perChar
    };
  }
  blockAt(arg, arg2, arg3, arg4) {
    let {
      firstLine,
      lastLine,
      perLine,
      perChar
    } = this.heightMetrics(arg2, arg4);
    if (arg2.lineWrapping) {
      let value = arg4 + (arg < arg2.lineHeight ? 0 : Math.round(Math.max(0, Math.min(1, (arg - arg3) / this.height)) * this.length)),
        value2 = arg2.doc.lineAt(value),
        value3 = perLine + value2.length * perChar,
        value4 = Math.max(arg3, arg - value3 / 2);
      return new Class_et(value2.from, value2.length, value4, value3, 0);
    } else {
      let value = Math.max(0, Math.min(lastLine - firstLine, Math.floor((arg - arg3) / perLine))),
        {
          from,
          length
        } = arg2.doc.line(firstLine + value);
      return new Class_et(from, length, arg3 + perLine * value, perLine, 0);
    }
  }
  lineAt(arg, arg2, arg3, arg4, arg5) {
    if (arg2 == const_B.ByHeight) return this.blockAt(arg, arg3, arg4, arg5);
    if (arg2 == const_B.ByPosNoHeight) {
      let {
        from,
        to
      } = arg3.doc.lineAt(arg);
      return new Class_et(from, to - from, 0, 0, 0);
    }
    let {
        firstLine,
        perLine,
        perChar
      } = this.heightMetrics(arg3, arg5),
      value = arg3.doc.lineAt(arg),
      value2 = perLine + value.length * perChar,
      value3 = value.number - firstLine,
      value4 = arg4 + perLine * value3 + perChar * (value.from - arg5 - value3);
    return new Class_et(value.from, value.length, Math.max(arg4, Math.min(value4, arg4 + this.height - value2)), value2, 0);
  }
  forEachLine(arg, arg2, arg3, arg4, arg5, arg6) {
    arg = Math.max(arg, arg5), arg2 = Math.min(arg2, arg5 + this.length);
    let {
      firstLine,
      perLine,
      perChar
    } = this.heightMetrics(arg3, arg5);
    for (let value = arg, value2 = arg4; value <= arg2;) {
      let value3 = arg3.doc.lineAt(value);
      if (value == arg) {
        let value5 = value3.number - firstLine;
        value2 += perLine * value5 + perChar * (arg - arg5 - value5);
      }
      let value4 = perLine + perChar * value3.length;
      arg6(new Class_et(value3.from, value3.length, value2, value4, 0)), value2 += value4, value = value3.to + 1;
    }
  }
  replace(arg, arg2, arg3) {
    let value = this.length - arg2;
    if (value > 0) {
      let value2 = arg3[arg3.length - 1];
      value2 instanceof Class_z ? arg3[arg3.length - 1] = new Class_z(value2.length + value) : arg3.push(null, new Class_z(value - 1));
    }
    if (arg > 0) {
      let value2 = arg3[0];
      value2 instanceof Class_z ? arg3[0] = new Class_z(arg + value2.length) : arg3.unshift(new Class_z(arg - 1), null);
    }
    return Class_U.of(arg3);
  }
  decomposeLeft(arg, arg2) {
    arg2.push(new Class_z(arg - 1), null);
  }
  decomposeRight(arg, arg2) {
    arg2.push(null, new Class_z(this.length - arg - 1));
  }
  updateHeight(arg, arg2 = 0, arg3 = !1, arg4) {
    let value = arg2 + this.length;
    if (arg4 && arg4.from <= arg2 + this.length && arg4.more) {
      let list = [],
        value2 = Math.max(arg2, arg4.from),
        value3 = -1;
      for (arg4.from > arg2 && list.push(new Class_z(arg4.from - arg2 - 1).updateHeight(arg, arg2)); value2 <= value && arg4.more;) {
        let length = arg.doc.lineAt(value2).length;
        list.length && list.push(null);
        let value5 = arg4.heights[arg4.index++],
          count = 0;
        value5 < 0 && (count = -value5, value5 = arg4.heights[arg4.index++]), value3 == -1 ? value3 = value5 : Math.abs(value5 - value3) >= const_Qe && (value3 = -2);
        let value6 = new Class_Q(length, value5, count);
        value6.outdated = !1, list.push(value6), value2 += length + 1;
      }
      value2 <= value && list.push(null, new Class_z(value - value2).updateHeight(arg, value2));
      let value4 = Class_U.of(list);
      return (value3 < 0 || Math.abs(value4.height - this.height) >= const_Qe || Math.abs(value3 - this.heightMetrics(arg, arg2).perLine) >= const_Qe) && (const_re2 = !0), fn_ci(this, value4);
    } else (arg3 || this.outdated) && (this.setHeight(arg.heightForGap(arg2, arg2 + this.length)), this.outdated = !1);
    return this;
  }
  toString() {
    return `gap(${this.length})`;
  }
}

class Class_Oh extends Class_U {
  constructor(left, arg, right) {
    super(left.length + (arg ? 1 : 0) + right.length, left.height + right.height, (arg ? 1 : 0) | (left.outdated || right.outdated ? 2 : 0)), this.left = left, this.right = right, this.size = left.size + right.size;
  }
  get break() {
    return this.flags & 1;
  }
  blockAt(arg, arg2, arg3, arg4) {
    let value = arg3 + this.left.height;
    return arg < value ? this.left.blockAt(arg, arg2, arg3, arg4) : this.right.blockAt(arg, arg2, value, arg4 + this.left.length + this.break);
  }
  lineAt(arg, arg2, arg3, arg4, arg5) {
    let value = arg4 + this.left.height,
      value2 = arg5 + this.left.length + this.break,
      value3 = arg2 == const_B.ByHeight ? arg < value : arg < value2,
      value4 = value3 ? this.left.lineAt(arg, arg2, arg3, arg4, arg5) : this.right.lineAt(arg, arg2, arg3, value, value2);
    if (this.break || (value3 ? value4.to < value2 : value4.from > value2)) return value4;
    let value5 = arg2 == const_B.ByPosNoHeight ? const_B.ByPosNoHeight : const_B.ByPos;
    return value3 ? value4.join(this.right.lineAt(value2, value5, arg3, value, value2)) : this.left.lineAt(value2, value5, arg3, arg4, arg5).join(value4);
  }
  forEachLine(arg, arg2, arg3, arg4, arg5, arg6) {
    let value = arg4 + this.left.height,
      value2 = arg5 + this.left.length + this.break;
    if (this.break) arg < value2 && this.left.forEachLine(arg, arg2, arg3, arg4, arg5, arg6), arg2 >= value2 && this.right.forEachLine(arg, arg2, arg3, value, value2, arg6);else {
      let value3 = this.lineAt(value2, const_B.ByPos, arg3, arg4, arg5);
      arg < value3.from && this.left.forEachLine(arg, Math.min(arg2, value3.from - 1), arg3, arg4, arg5, arg6), value3.to >= arg && value3.from <= arg2 && arg6(value3), arg2 > value3.to && this.right.forEachLine(Math.max(arg, value3.to + 1), arg2, arg3, value, value2, arg6);
    }
  }
  replace(arg, arg2, arg3) {
    let value = this.left.length + this.break;
    if (arg2 < value) return this.balanced(this.left.replace(arg, arg2, arg3), this.right);
    if (arg > this.left.length) return this.balanced(this.left, this.right.replace(arg - value, arg2 - value, arg3));
    let list = [];
    arg > 0 && this.decomposeLeft(arg, list);
    let length = list.length;
    for (let item of arg3) list.push(item);
    if (arg > 0 && fn_Bn2(list, length - 1), arg2 < this.length) {
      let length2 = list.length;
      this.decomposeRight(arg2, list), fn_Bn2(list, length2);
    }
    return Class_U.of(list);
  }
  decomposeLeft(arg, arg2) {
    let length = this.left.length;
    if (arg <= length) return this.left.decomposeLeft(arg, arg2);
    arg2.push(this.left), this.break && (length++, arg >= length && arg2.push(null)), arg > length && this.right.decomposeLeft(arg - length, arg2);
  }
  decomposeRight(arg, arg2) {
    let length = this.left.length,
      value = length + this.break;
    if (arg >= value) return this.right.decomposeRight(arg - value, arg2);
    arg < length && this.left.decomposeRight(arg, arg2), this.break && arg < value && arg2.push(null), arg2.push(this.right);
  }
  balanced(arg, arg2) {
    return arg.size > 2 * arg2.size || arg2.size > 2 * arg.size ? Class_U.of(this.break ? [arg, null, arg2] : [arg, arg2]) : (this.left = fn_ci(this.left, arg), this.right = fn_ci(this.right, arg2), this.setHeight(arg.height + arg2.height), this.outdated = arg.outdated || arg2.outdated, this.size = arg.size + arg2.size, this.length = arg.length + this.break + arg2.length, this);
  }
  updateHeight(arg, arg2 = 0, arg3 = !1, arg4) {
    let {
        left,
        right
      } = this,
      value = arg2 + left.length + this.break,
      value2 = null;
    return arg4 && arg4.from <= arg2 + left.length && arg4.more ? value2 = left = left.updateHeight(arg, arg2, arg3, arg4) : left.updateHeight(arg, arg2, arg3), arg4 && arg4.from <= value + right.length && arg4.more ? value2 = right = right.updateHeight(arg, value, arg3, arg4) : right.updateHeight(arg, value, arg3), value2 ? this.balanced(left, right) : (this.height = this.left.height + this.right.height, this.outdated = !1, this);
  }
  toString() {
    return this.left + (this.break ? " " : "-") + this.right;
  }
}

function fn_Bn2(arg, arg2) {
  let value, value2;
  arg[arg2] == null && (value = arg[arg2 - 1]) instanceof Class_z && (value2 = arg[arg2 + 1]) instanceof Class_z && arg.splice(arg2 - 1, 3, new Class_z(value.length + 1 + value2.length));
}

const const_Ph = 5;

class Class_Ks {
  constructor(writtenTo, oracle) {
    this.pos = writtenTo, this.oracle = oracle, this.nodes = [], this.lineStart = -1, this.lineEnd = -1, this.covering = null, this.writtenTo = writtenTo;
  }
  get isCovered() {
    return this.covering && this.nodes[this.nodes.length - 1] == this.covering;
  }
  span(arg, pos) {
    if (this.lineStart > -1) {
      let writtenTo = Math.min(pos, this.lineEnd),
        value = this.nodes[this.nodes.length - 1];
      value instanceof Class_Q ? value.length += writtenTo - this.pos : (writtenTo > this.pos || !this.isCovered) && this.nodes.push(new Class_Q(writtenTo - this.pos, -1, 0)), this.writtenTo = writtenTo, pos > writtenTo && (this.nodes.push(null), this.writtenTo++, this.lineStart = -1);
    }
    this.pos = pos;
  }
  point(arg, arg2, arg3) {
    if (arg < arg2 || arg3.heightRelevant) {
      let lineHeight = arg3.widget ? arg3.widget.estimatedHeight : 0,
        value = arg3.widget ? arg3.widget.lineBreaks : 0;
      lineHeight < 0 && (lineHeight = this.oracle.lineHeight);
      let value2 = arg2 - arg;
      arg3.block ? this.addBlock(new Class_ao(value2, lineHeight, arg3)) : (value2 || value || lineHeight >= const_Ph) && this.addLineDeco(lineHeight, value, value2);
    } else arg2 > arg && this.span(arg, arg2);
    this.lineEnd > -1 && this.lineEnd < this.pos && (this.lineEnd = this.oracle.doc.lineAt(this.pos).to);
  }
  enterLine() {
    if (this.lineStart > -1) return;
    let {
      from,
      to: lineEnd
    } = this.oracle.doc.lineAt(this.pos);
    this.lineStart = from, this.lineEnd = lineEnd, this.writtenTo < from && ((this.writtenTo < from - 1 || this.nodes[this.nodes.length - 1] == null) && this.nodes.push(this.blankContent(this.writtenTo, from - 1)), this.nodes.push(null)), this.pos > from && this.nodes.push(new Class_Q(this.pos - from, -1, 0)), this.writtenTo = this.pos;
  }
  blankContent(arg, arg2) {
    let value = new Class_z(arg2 - arg);
    return this.oracle.doc.lineAt(arg).to == arg2 && (value.flags |= 4), value;
  }
  ensureLine() {
    this.enterLine();
    let value = this.nodes.length ? this.nodes[this.nodes.length - 1] : null;
    if (value instanceof Class_Q) return value;
    let value2 = new Class_Q(0, -1, 0);
    return this.nodes.push(value2), value2;
  }
  addBlock(covering) {
    this.enterLine();
    let deco = covering.deco;
    deco && deco.startSide > 0 && !this.isCovered && this.ensureLine(), this.nodes.push(covering), this.writtenTo = this.pos = this.pos + covering.length, deco && deco.endSide > 0 && (this.covering = covering);
  }
  addLineDeco(arg, breaks, collapsed) {
    let value = this.ensureLine();
    value.length += collapsed, value.collapsed += collapsed, value.widgetHeight = Math.max(value.widgetHeight, arg), value.breaks += breaks, this.writtenTo = this.pos = this.pos + collapsed;
  }
  finish(arg) {
    let value = this.nodes.length == 0 ? null : this.nodes[this.nodes.length - 1];
    this.lineStart > -1 && !(value instanceof Class_Q) && !this.isCovered ? this.nodes.push(new Class_Q(0, -1, 0)) : (this.writtenTo < this.pos || value == null) && this.nodes.push(this.blankContent(this.writtenTo, this.pos));
    let value2 = arg;
    for (let node of this.nodes) node instanceof Class_Q && node.updateHeight(this.oracle, value2), value2 += node ? node.length : 1;
    return this.nodes;
  }
  static build(arg, arg2, arg3, arg4) {
    let value = new Class_Ks(arg3, arg);
    return Class_T.spans(arg2, arg3, arg4, value, 0), value.finish(arg3);
  }
}

function fn_Rh(arg, arg2, arg3) {
  let value = new Class_Bh();
  return Class_T.compare(arg, arg2, arg3, value, 0), value.changes;
}

class Class_Bh {
  constructor() {
    this.changes = [];
  }
  compareRange() {}
  comparePoint(arg, arg2, arg3, arg4) {
    (arg < arg2 || arg3 && arg3.heightRelevant || arg4 && arg4.heightRelevant) && fn_Qt2(arg, arg2, this.changes, 5);
  }
}

function fn_Lh2(arg, arg2) {
  let boundingClientRect = arg.getBoundingClientRect(),
    ownerDocument = arg.ownerDocument,
    defaultView = ownerDocument.defaultView || window,
    value = Math.max(0, boundingClientRect.left),
    value2 = Math.min(defaultView.innerWidth, boundingClientRect.right),
    value3 = Math.max(0, boundingClientRect.top),
    value4 = Math.min(defaultView.innerHeight, boundingClientRect.bottom);
  for (let parentNode = arg.parentNode; parentNode && parentNode != ownerDocument.body;) if (fn_V(parentNode)) {
    let computedStyle = window.getComputedStyle(parentNode);
    if ((parentNode.scrollHeight > parentNode.clientHeight || parentNode.scrollWidth > parentNode.clientWidth) && computedStyle.overflow != "visible") {
      let boundingClientRect2 = parentNode.getBoundingClientRect();
      value = Math.max(value, boundingClientRect2.left), value2 = Math.min(value2, boundingClientRect2.right), value3 = Math.max(value3, boundingClientRect2.top), value4 = Math.min(parentNode == arg.parentNode ? defaultView.innerHeight : value4, boundingClientRect2.bottom);
    }
    parentNode = computedStyle.position == "absolute" || computedStyle.position == "fixed" ? parentNode.offsetParent : parentNode.parentNode;
  } else if (parentNode.nodeType == 11) parentNode = parentNode.host;else break;
  return {
    left: value - boundingClientRect.left,
    right: Math.max(value, value2) - boundingClientRect.left,
    top: value3 - (boundingClientRect.top + arg2),
    bottom: Math.max(value3, value4) - (boundingClientRect.top + arg2)
  };
}

function fn_Eh(arg) {
  let boundingClientRect = arg.getBoundingClientRect(),
    defaultView = arg.ownerDocument.defaultView || window;
  return boundingClientRect.left < defaultView.innerWidth && boundingClientRect.right > 0 && boundingClientRect.top < defaultView.innerHeight && boundingClientRect.bottom > 0;
}

function fn_Ih(arg, top) {
  let boundingClientRect = arg.getBoundingClientRect();
  return {
    left: 0,
    right: boundingClientRect.right - boundingClientRect.left,
    top,
    bottom: boundingClientRect.bottom - (boundingClientRect.top + top)
  };
}

class Class_Ni {
  constructor(from, to, size, displaySize) {
    this.from = from, this.to = to, this.size = size, this.displaySize = displaySize;
  }
  static same(arg, arg2) {
    if (arg.length != arg2.length) return !1;
    for (let count = 0; count < arg.length; count++) {
      let value = arg[count],
        value2 = arg2[count];
      if (value.from != value2.from || value.to != value2.to || value.size != value2.size) return !1;
    }
    return !0;
  }
  draw(arg, arg2) {
    return Class_W2.replace({
      widget: new Class_Nh(this.displaySize * (arg2 ? arg.scaleY : arg.scaleX), arg2)
    }).range(this.from, this.to);
  }
}

class Class_Nh extends Class_xi {
  constructor(size, vertical) {
    super(), this.size = size, this.vertical = vertical;
  }
  eq(arg) {
    return arg.size == this.size && arg.vertical == this.vertical;
  }
  toDOM() {
    let element = document.createElement("div");
    return this.vertical ? element.style.height = this.size + "px" : (element.style.width = this.size + "px", element.style.height = "2px", element.style.display = "inline-block"), element;
  }
  get estimatedHeight() {
    return this.vertical ? this.size : -1;
  }
}

class Class_Ln {
  constructor(view, state) {
    this.view = view, this.state = state, this.pixelViewport = {
      left: 0,
      right: window.innerWidth,
      top: 0,
      bottom: 0
    }, this.inView = !0, this.paddingTop = 0, this.paddingBottom = 0, this.contentDOMWidth = 0, this.contentDOMHeight = 0, this.editorHeight = 0, this.editorWidth = 0, this.scaleX = 1, this.scaleY = 1, this.scrollOffset = 0, this.scrolledToBottom = !1, this.scrollAnchorPos = 0, this.scrollAnchorHeight = -1, this.scaler = const_xs, this.scrollTarget = null, this.printing = !1, this.mustMeasureContent = !0, this.defaultTextDirection = const_E.LTR, this.visibleRanges = [], this.mustEnforceCursorAssoc = !1;
    let value = state.facet(const_Fs2).some(item => typeof item != "function" && item.class == "cm-lineWrapping");
    this.heightOracle = new Class_Mh(value), this.stateDeco = fn_En2(state), this.heightMap = Class_U.empty().applyChanges(this.stateDeco, Class_O.empty, this.heightOracle.setDoc(state.doc), [new Class__(0, 0, 0, state.doc.length)]);
    for (let count = 0; count < 2 && (this.viewport = this.getViewport(0, null), !!this.updateForViewport()); count++);
    this.updateViewportLines(), this.lineGaps = this.ensureLineGaps([]), this.lineGapDeco = Class_W2.set(this.lineGaps.map(lineGap => lineGap.draw(this, !1))), this.scrollParent = view.scrollDOM, this.computeVisibleRanges();
  }
  updateForViewport() {
    let list = [this.viewport],
      {
        main
      } = this.state.selection;
    for (let count = 0; count <= 1; count++) {
      let value = count ? main.head : main.anchor;
      if (!list.some(({
        from,
        to
      }) => value >= from && value <= to)) {
        let {
          from,
          to
        } = this.lineBlockAt(value);
        list.push(new Class_ze(from, to));
      }
    }
    return this.viewports = list.sort((value, value2) => value.from - value2.from), this.updateScaler();
  }
  updateScaler() {
    let scaler = this.scaler;
    return this.scaler = this.heightMap.height <= 7e6 ? const_xs : Class_ui.get(this.heightOracle, this.heightMap, this.viewports), scaler.eq(this.scaler) ? 0 : 2;
  }
  updateViewportLines() {
    this.viewportLines = [], this.heightMap.forEachLine(this.viewport.from, this.viewport.to, this.heightOracle.setDoc(this.state.doc), 0, 0, arg => {
      this.viewportLines.push(fn_me(arg, this.scaler));
    });
  }
  update(arg, scrollTarget = null) {
    this.state = arg.state;
    let stateDeco = this.stateDeco;
    this.stateDeco = fn_En2(this.state);
    let changedRanges = arg.changedRanges,
      value = Class__.extendWithRanges(changedRanges, fn_Rh(stateDeco, this.stateDeco, arg ? arg.changes : Class_F.empty(this.state.doc.length))),
      height = this.heightMap.height,
      value2 = this.scrolledToBottom ? null : this.scrollAnchorAt(this.scrollOffset);
    fn_Rn2(), this.heightMap = this.heightMap.applyChanges(this.stateDeco, arg.startState.doc, this.heightOracle.setDoc(this.state.doc), value), (this.heightMap.height != height || const_re2) && (arg.flags |= 2), value2 ? (this.scrollAnchorPos = arg.changes.mapPos(value2.from, -1), this.scrollAnchorHeight = value2.top) : (this.scrollAnchorPos = -1, this.scrollAnchorHeight = height);
    let viewport = value.length ? this.mapViewport(this.viewport, arg.changes) : this.viewport;
    (scrollTarget && (scrollTarget.range.head < viewport.from || scrollTarget.range.head > viewport.to) || !this.viewportIsAppropriate(viewport)) && (viewport = this.getViewport(0, scrollTarget));
    let value3 = viewport.from != this.viewport.from || viewport.to != this.viewport.to;
    this.viewport = viewport, arg.flags |= this.updateForViewport(), (value3 || !arg.changes.empty || arg.flags & 2) && this.updateViewportLines(), (this.lineGaps.length || this.viewport.to - this.viewport.from > 4e3) && this.updateLineGaps(this.ensureLineGaps(this.mapLineGaps(this.lineGaps, arg.changes))), arg.flags |= this.computeVisibleRanges(arg.changes), scrollTarget && (this.scrollTarget = scrollTarget), !this.mustEnforceCursorAssoc && (arg.selectionSet || arg.focusChanged) && arg.view.lineWrapping && arg.state.selection.main.empty && arg.state.selection.main.assoc && !arg.state.facet(const_Vr) && (this.mustEnforceCursorAssoc = !0);
  }
  measure() {
    let {
        view
      } = this,
      contentDOM = view.contentDOM,
      computedStyle = window.getComputedStyle(contentDOM),
      heightOracle = this.heightOracle,
      whiteSpace = computedStyle.whiteSpace;
    this.defaultTextDirection = computedStyle.direction == "rtl" ? const_E.RTL : const_E.LTR;
    let value = this.heightOracle.mustRefreshForWrapping(whiteSpace) || this.mustMeasureContent === "refresh",
      boundingClientRect = contentDOM.getBoundingClientRect(),
      value2 = value || this.mustMeasureContent || this.contentDOMHeight != boundingClientRect.height;
    this.contentDOMHeight = boundingClientRect.height, this.mustMeasureContent = !1;
    let count = 0,
      count2 = 0;
    if (boundingClientRect.width && boundingClientRect.height) {
      let {
        scaleX,
        scaleY
      } = fn_yr(contentDOM, boundingClientRect);
      (scaleX > .005 && Math.abs(this.scaleX - scaleX) > .005 || scaleY > .005 && Math.abs(this.scaleY - scaleY) > .005) && (this.scaleX = scaleX, this.scaleY = scaleY, count |= 16, value = value2 = !0);
    }
    let paddingTop = (parseInt(computedStyle.paddingTop) || 0) * this.scaleY,
      paddingBottom = (parseInt(computedStyle.paddingBottom) || 0) * this.scaleY;
    (this.paddingTop != paddingTop || this.paddingBottom != paddingBottom) && (this.paddingTop = paddingTop, this.paddingBottom = paddingBottom, count |= 18), this.editorWidth != view.scrollDOM.clientWidth && (heightOracle.lineWrapping && (value2 = !0), this.editorWidth = view.scrollDOM.clientWidth, count |= 16);
    let scrollParent = fn_kr(this.view.contentDOM, !1).y;
    scrollParent != this.scrollParent && (this.scrollParent = scrollParent, this.scrollAnchorHeight = -1, this.scrollOffset = 0);
    let scrollOffset = this.getScrollOffset();
    this.scrollOffset != scrollOffset && (this.scrollAnchorHeight = -1, this.scrollOffset = scrollOffset), this.scrolledToBottom = fn_Ar(this.scrollParent || view.win);
    let pixelViewport = (this.printing ? fn_Ih : fn_Lh2)(contentDOM, this.paddingTop),
      value3 = pixelViewport.top - this.pixelViewport.top,
      value4 = pixelViewport.bottom - this.pixelViewport.bottom;
    this.pixelViewport = pixelViewport;
    let inView = this.pixelViewport.bottom > this.pixelViewport.top && this.pixelViewport.right > this.pixelViewport.left;
    if (inView != this.inView && (this.inView = inView, inView && (value2 = !0)), !this.inView && !this.scrollTarget && !fn_Eh(view.dom)) return 0;
    let width = boundingClientRect.width;
    if ((this.contentDOMWidth != width || this.editorHeight != view.scrollDOM.clientHeight) && (this.contentDOMWidth = boundingClientRect.width, this.editorHeight = view.scrollDOM.clientHeight, count |= 16), value2) {
      let value6 = view.docView.measureVisibleLineHeights(this.viewport);
      if (heightOracle.mustRefreshForHeights(value6) && (value = !0), value || heightOracle.lineWrapping && Math.abs(width - this.contentDOMWidth) > heightOracle.charWidth) {
        let {
          lineHeight,
          charWidth,
          textHeight
        } = view.docView.measureTextSize();
        value = lineHeight > 0 && heightOracle.refresh(whiteSpace, lineHeight, charWidth, textHeight, Math.max(5, width / charWidth), value6), value && (view.docView.minWidth = 0, count |= 16);
      }
      value3 > 0 && value4 > 0 ? count2 = Math.max(value3, value4) : value3 < 0 && value4 < 0 && (count2 = Math.min(value3, value4)), fn_Rn2();
      for (let viewport of this.viewports) {
        let value7 = viewport.from == this.viewport.from ? value6 : view.docView.measureVisibleLineHeights(viewport);
        this.heightMap = (value ? Class_U.empty().applyChanges(this.stateDeco, Class_O.empty, this.heightOracle, [new Class__(0, 0, 0, view.state.doc.length)]) : this.heightMap).updateHeight(heightOracle, 0, value, new Class_Th(viewport.from, value7));
      }
      const_re2 && (count |= 2);
    }
    let value5 = !this.viewportIsAppropriate(this.viewport, count2) || this.scrollTarget && (this.scrollTarget.range.head < this.viewport.from || this.scrollTarget.range.head > this.viewport.to);
    return value5 && (count & 2 && (count |= this.updateScaler()), this.viewport = this.getViewport(count2, this.scrollTarget), count |= this.updateForViewport()), (count & 2 || value5) && this.updateViewportLines(), (this.lineGaps.length || this.viewport.to - this.viewport.from > 4e3) && this.updateLineGaps(this.ensureLineGaps(value ? [] : this.lineGaps, view)), count |= this.computeVisibleRanges(), this.mustEnforceCursorAssoc && (this.mustEnforceCursorAssoc = !1, view.docView.enforceCursorAssoc()), count;
  }
  get visibleTop() {
    return this.scaler.fromDOM(this.pixelViewport.top);
  }
  get visibleBottom() {
    return this.scaler.fromDOM(this.pixelViewport.bottom);
  }
  getViewport(arg, arg2) {
    let value = .5 - Math.max(-.5, Math.min(.5, arg / 1e3 / 2)),
      heightMap = this.heightMap,
      heightOracle = this.heightOracle,
      {
        visibleTop,
        visibleBottom
      } = this,
      value2 = new Class_ze(heightMap.lineAt(visibleTop - value * 1e3, const_B.ByHeight, heightOracle, 0, 0).from, heightMap.lineAt(visibleBottom + (1 - value) * 1e3, const_B.ByHeight, heightOracle, 0, 0).to);
    if (arg2) {
      let {
        head
      } = arg2.range;
      if (head < value2.from || head > value2.to) {
        let value3 = Math.min(this.editorHeight, this.pixelViewport.bottom - this.pixelViewport.top),
          value4 = heightMap.lineAt(head, const_B.ByPos, heightOracle, 0, 0),
          top;
        arg2.y == "center" ? top = (value4.top + value4.bottom) / 2 - value3 / 2 : arg2.y == "start" || arg2.y == "nearest" && head < value2.from ? top = value4.top : top = value4.bottom - value3, value2 = new Class_ze(heightMap.lineAt(top - 1e3 / 2, const_B.ByHeight, heightOracle, 0, 0).from, heightMap.lineAt(top + value3 + 1e3 / 2, const_B.ByHeight, heightOracle, 0, 0).to);
      }
    }
    return value2;
  }
  mapViewport(arg, arg2) {
    let value = arg2.mapPos(arg.from, -1),
      value2 = arg2.mapPos(arg.to, 1);
    return new Class_ze(this.heightMap.lineAt(value, const_B.ByPos, this.heightOracle, 0, 0).from, this.heightMap.lineAt(value2, const_B.ByPos, this.heightOracle, 0, 0).to);
  }
  viewportIsAppropriate({
    from,
    to
  }, arg = 0) {
    if (!this.inView) return !0;
    let {
        top
      } = this.heightMap.lineAt(from, const_B.ByPos, this.heightOracle, 0, 0),
      {
        bottom
      } = this.heightMap.lineAt(to, const_B.ByPos, this.heightOracle, 0, 0),
      {
        visibleTop,
        visibleBottom
      } = this;
    return (from == 0 || top <= visibleTop - Math.max(10, Math.min(-arg, 250))) && (to == this.state.doc.length || bottom >= visibleBottom + Math.max(10, Math.min(arg, 250))) && top > visibleTop - 2 * 1e3 && bottom < visibleBottom + 2 * 1e3;
  }
  mapLineGaps(arg, arg2) {
    if (!arg.length || arg2.empty) return arg;
    let list = [];
    for (let item of arg) arg2.touchesRange(item.from, item.to) || list.push(new Class_Ni(arg2.mapPos(item.from), arg2.mapPos(item.to), item.size, item.displaySize));
    return list;
  }
  ensureLineGaps(arg, arg2) {
    let lineWrapping = this.heightOracle.lineWrapping,
      value = lineWrapping ? 1e4 : 2e3,
      value2 = value >> 1,
      value3 = value << 1;
    if (this.defaultTextDirection != const_E.LTR && !lineWrapping) return [];
    let list = [],
      fn = (arg3, arg4, arg5, arg6) => {
        if (arg4 - arg3 < value2) return;
        let main = this.state.selection.main,
          list2 = [main.from];
        main.empty || list2.push(main.to);
        for (let item of list2) if (item > arg3 && item < arg4) {
          fn(arg3, item - 10, arg5, arg6), fn(item + 10, arg4, arg5, arg6);
          return;
        }
        let value4 = fn_Hh2(arg, arg7 => arg7.from >= arg5.from && arg7.to <= arg5.to && Math.abs(arg7.from - arg3) < value2 && Math.abs(arg7.to - arg4) < value2 && !list2.some(item => arg7.from < item && arg7.to > item));
        if (!value4) {
          if (arg4 < arg5.to && arg2 && lineWrapping && arg2.visibleRanges.some(visibleRange => visibleRange.from <= arg4 && visibleRange.to >= arg4)) {
            let head = arg2.moveToLineBoundary(Class_w.cursor(arg4), !1, !0).head;
            head > arg3 && (arg4 = head);
          }
          let value5 = this.gapSize(arg5, arg3, arg4, arg6),
            value6 = lineWrapping || value5 < 2e6 ? value5 : 2e6;
          value4 = new Class_Ni(arg3, arg4, value5, value6);
        }
        list.push(value4);
      },
      fn2 = arg3 => {
        if (arg3.length < value3 || arg3.type != const_q.Text) return;
        let value4 = fn_Wh2(arg3.from, arg3.to, this.stateDeco);
        if (value4.total < value3) return;
        let value5 = this.scrollTarget ? this.scrollTarget.range.head : null,
          value6,
          value7;
        if (lineWrapping) {
          let value8 = value / this.heightOracle.lineLength * this.heightOracle.lineHeight,
            value9,
            value10;
          if (value5 != null) {
            let value11 = fn_qe(value4, value5),
              value12 = ((this.visibleBottom - this.visibleTop) / 2 + value8) / arg3.height;
            value9 = value11 - value12, value10 = value11 + value12;
          } else value9 = (this.visibleTop - arg3.top - value8) / arg3.height, value10 = (this.visibleBottom - arg3.top + value8) / arg3.height;
          value6 = fn_Ke2(value4, value9), value7 = fn_Ke2(value4, value10);
        } else {
          let value8 = value4.total * this.heightOracle.charWidth,
            value9 = value * this.heightOracle.charWidth,
            count = 0;
          if (value8 > 2e6) for (let item of arg) item.from >= arg3.from && item.from < arg3.to && item.size != item.displaySize && item.from * this.heightOracle.charWidth + count < this.pixelViewport.left && (count = item.size - item.displaySize);
          let value10 = this.pixelViewport.left + count,
            value11 = this.pixelViewport.right + count,
            value12,
            value13;
          if (value5 != null) {
            let value14 = fn_qe(value4, value5),
              value15 = ((value11 - value10) / 2 + value9) / value8;
            value12 = value14 - value15, value13 = value14 + value15;
          } else value12 = (value10 - value9) / value8, value13 = (value11 + value9) / value8;
          value6 = fn_Ke2(value4, value12), value7 = fn_Ke2(value4, value13);
        }
        value6 > arg3.from && fn(arg3.from, value6, arg3, value4), value7 < arg3.to && fn(value7, arg3.to, arg3, value4);
      };
    for (let viewportLine of this.viewportLines) Array.isArray(viewportLine.type) ? viewportLine.type.forEach(fn2) : fn2(viewportLine);
    return list;
  }
  gapSize(arg, arg2, arg3, arg4) {
    let value = fn_qe(arg4, arg3) - fn_qe(arg4, arg2);
    return this.heightOracle.lineWrapping ? arg.height * value : arg4.total * this.heightOracle.charWidth * value;
  }
  updateLineGaps(lineGaps) {
    Class_Ni.same(lineGaps, this.lineGaps) || (this.lineGaps = lineGaps, this.lineGapDeco = Class_W2.set(lineGaps.map(lineGap => lineGap.draw(this, this.heightOracle.lineWrapping))));
  }
  computeVisibleRanges(arg) {
    let stateDeco = this.stateDeco;
    this.lineGaps.length && (stateDeco = stateDeco.concat(this.lineGapDeco));
    let visibleRanges = [];
    Class_T.spans(stateDeco, this.viewport.from, this.viewport.to, {
      span(from, to) {
        visibleRanges.push({
          from,
          to
        });
      },
      point() {}
    }, 20);
    let count = 0;
    if (visibleRanges.length != this.visibleRanges.length) count = 12;else for (let count2 = 0; count2 < visibleRanges.length && !(count & 8); count2++) {
      let value = this.visibleRanges[count2],
        value2 = visibleRanges[count2];
      (value.from != value2.from || value.to != value2.to) && (count |= 4, arg && arg.mapPos(value.from, -1) == value2.from && arg.mapPos(value.to, 1) == value2.to || (count |= 8));
    }
    return this.visibleRanges = visibleRanges, count;
  }
  lineBlockAt(arg) {
    return arg >= this.viewport.from && arg <= this.viewport.to && this.viewportLines.find(viewportLine => viewportLine.from <= arg && viewportLine.to >= arg) || fn_me(this.heightMap.lineAt(arg, const_B.ByPos, this.heightOracle, 0, 0), this.scaler);
  }
  lineBlockAtHeight(arg) {
    return arg >= this.viewportLines[0].top && arg <= this.viewportLines[this.viewportLines.length - 1].bottom && this.viewportLines.find(viewportLine => viewportLine.top <= arg && viewportLine.bottom >= arg) || fn_me(this.heightMap.lineAt(this.scaler.fromDOM(arg), const_B.ByHeight, this.heightOracle, 0, 0), this.scaler);
  }
  getScrollOffset() {
    return this.scrollParent == this.view.scrollDOM ? this.scrollParent.scrollTop * this.scaleY : (this.scrollParent ? this.scrollParent.getBoundingClientRect().top : 0) - this.view.contentDOM.getBoundingClientRect().top;
  }
  scrollAnchorAt(arg) {
    let value = this.lineBlockAtHeight(arg + 12 - this.paddingTop);
    return value.from >= this.viewport.from || this.viewportLines[0].top - arg > 200 ? value : this.viewportLines[0];
  }
  elementAtHeight(arg) {
    return fn_me(this.heightMap.blockAt(this.scaler.fromDOM(arg), this.heightOracle, 0, 0), this.scaler);
  }
  get docHeight() {
    return this.scaler.toDOM(this.heightMap.height);
  }
  get contentHeight() {
    return this.docHeight + this.paddingTop + this.paddingBottom;
  }
}

class Class_ze {
  constructor(from, to) {
    this.from = from, this.to = to;
  }
}

function fn_Wh2(arg, to, arg2) {
  let ranges = [],
    from = arg,
    total = 0;
  return Class_T.spans(arg2, arg, to, {
    span() {},
    point(to2, arg3) {
      to2 > from && (ranges.push({
        from,
        to: to2
      }), total += to2 - from), from = arg3;
    }
  }, 20), from < to && (ranges.push({
    from,
    to
  }), total += to - from), {
    total,
    ranges
  };
}

function fn_Ke2({
  total,
  ranges
}, arg) {
  if (arg <= 0) return ranges[0].from;
  if (arg >= 1) return ranges[ranges.length - 1].to;
  let value = Math.floor(total * arg);
  for (let count = 0;; count++) {
    let {
        from,
        to
      } = ranges[count],
      value2 = to - from;
    if (value <= value2) return from + value;
    value -= value2;
  }
}

function fn_qe(arg, arg2) {
  let count = 0;
  for (let {
    from,
    to
  } of arg.ranges) {
    if (arg2 <= to) {
      count += arg2 - from;
      break;
    }
    count += to - from;
  }
  return count / arg.total;
}

function fn_Hh2(arg, arg2) {
  for (let item of arg) if (arg2(item)) return item;
}

const const_xs = {
  toDOM(arg) {
    return arg;
  },
  fromDOM(arg) {
    return arg;
  },
  scale: 1,
  eq(arg) {
    return arg == this;
  }
};

function fn_En2(arg) {
  let value = arg.facet(const_yi).filter(item => typeof item != "function"),
    value2 = arg.facet(const_Vs).filter(item => typeof item != "function");
  return value2.length && value.push(Class_T.join(value2)), value;
}

class Class_ui {
  constructor(scale, viewports) {
    this.scale = scale, this.viewports = viewports;
  }
  static get(arg, arg2, arg3) {
    let count = 0,
      bottom = 0,
      count2 = 0,
      value = arg3.map(({
        from,
        to
      }) => {
        let top = arg2.lineAt(from, const_B.ByPos, arg, 0, 0).top,
          bottom2 = arg2.lineAt(to, const_B.ByPos, arg, 0, 0).bottom;
        return count += bottom2 - top, {
          from,
          to,
          top,
          bottom: bottom2,
          domTop: 0,
          domBottom: 0
        };
      });
    if (arg2.height - count < 10) return const_xs;
    let value2 = (7e6 - count) / (arg2.height - count);
    for (let item of value) item.domTop = count2 + (item.top - bottom) * value2, count2 = item.domBottom = item.domTop + (item.bottom - item.top), bottom = item.bottom;
    return new Class_ui(value2, value);
  }
  toDOM(arg) {
    for (let count = 0, bottom = 0, domBottom = 0;; count++) {
      let value = count < this.viewports.length ? this.viewports[count] : null;
      if (!value || arg < value.top) return domBottom + (arg - bottom) * this.scale;
      if (arg <= value.bottom) return value.domTop + (arg - value.top);
      bottom = value.bottom, domBottom = value.domBottom;
    }
  }
  fromDOM(arg) {
    for (let count = 0, bottom = 0, domBottom = 0;; count++) {
      let value = count < this.viewports.length ? this.viewports[count] : null;
      if (!value || arg < value.domTop) return bottom + (arg - domBottom) / this.scale;
      if (arg <= value.domBottom) return value.top + (arg - value.domTop);
      bottom = value.bottom, domBottom = value.domBottom;
    }
  }
  eq(arg) {
    return arg instanceof Class_ui ? this.scale == arg.scale && this.viewports.length == arg.viewports.length && this.viewports.every((viewport, index) => viewport.from == arg.viewports[index].from && viewport.to == arg.viewports[index].to) : !1;
  }
}

function fn_me(arg, arg2) {
  if (arg2.scale == 1) return arg;
  let dOM = arg2.toDOM(arg.top),
    dOM2 = arg2.toDOM(arg.bottom);
  return new Class_et(arg.from, arg.length, dOM, dOM2 - dOM, Array.isArray(arg._content) ? arg._content.map(item => fn_me(item, arg2)) : arg._content);
}

const const_Se = Class_y.define({
  combine: arg => arg.join(" ")
});

const const_ys = Class_y.define({
  combine: arg => arg.indexOf(!0) > -1
});

const const_ks = Class_Tt.newName();

const const_fo = Class_Tt.newName();

const const_co = Class_Tt.newName();

const const_uo = {
  "&light": "." + const_fo,
  "&dark": "." + const_co
};

function fn_Ss(arg, arg2, arg3) {
  return new Class_Tt(arg2, {
    finish(arg4) {
      return /&/.test(arg4) ? arg4.replace(/&\w*/, arg5 => {
        if (arg5 == "&") return arg;
        if (!arg3 || !arg3[arg5]) throw new RangeError(`Unsupported selector: ${arg5}`);
        return arg3[arg5];
      }) : arg + " " + arg4;
    }
  });
}

const const_Fh = fn_Ss("." + const_ks, {
  "&": {
    position: "relative !important",
    boxSizing: "border-box",
    "&.cm-focused": {
      outline: "1px dotted #212121"
    },
    display: "flex !important",
    flexDirection: "column"
  },
  ".cm-scroller": {
    display: "flex !important",
    alignItems: "flex-start !important",
    fontFamily: "monospace",
    lineHeight: 1.4,
    height: "100%",
    overflowX: "auto",
    position: "relative",
    zIndex: 0,
    overflowAnchor: "none"
  },
  ".cm-content": {
    margin: 0,
    flexGrow: 2,
    flexShrink: 0,
    display: "block",
    whiteSpace: "pre",
    wordWrap: "normal",
    boxSizing: "border-box",
    minHeight: "100%",
    padding: "4px 0",
    outline: "none",
    "&[contenteditable=true]": {
      WebkitUserModify: "read-write-plaintext-only"
    }
  },
  ".cm-lineWrapping": {
    whiteSpace_fallback: "pre-wrap",
    whiteSpace: "break-spaces",
    wordBreak: "break-word",
    overflowWrap: "anywhere",
    flexShrink: 1
  },
  "&light .cm-content": {
    caretColor: "black"
  },
  "&dark .cm-content": {
    caretColor: "white"
  },
  ".cm-line": {
    display: "block",
    padding: "0 2px 0 6px"
  },
  ".cm-layer": {
    userSelect: "none",
    position: "absolute",
    left: 0,
    top: 0,
    contain: "size style",
    "& > *": {
      position: "absolute"
    }
  },
  "&light .cm-selectionBackground": {
    background: "#d9d9d9"
  },
  "&dark .cm-selectionBackground": {
    background: "#222"
  },
  "&light.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground": {
    background: "#d7d4f0"
  },
  "&dark.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground": {
    background: "#233"
  },
  ".cm-cursorLayer": {
    pointerEvents: "none"
  },
  "&.cm-focused > .cm-scroller > .cm-cursorLayer": {
    animation: "steps(1) cm-blink 1.2s infinite"
  },
  "@keyframes cm-blink": {
    "0%": {},
    "50%": {
      opacity: 0
    },
    "100%": {}
  },
  "@keyframes cm-blink2": {
    "0%": {},
    "50%": {
      opacity: 0
    },
    "100%": {}
  },
  ".cm-cursor, .cm-dropCursor": {
    borderLeft: "1.2px solid black",
    marginLeft: "-0.6px",
    pointerEvents: "none"
  },
  ".cm-cursor": {
    display: "none"
  },
  "&dark .cm-cursor": {
    borderLeftColor: "#ddd"
  },
  ".cm-selectionHandle": {
    backgroundColor: "currentColor",
    width: "1.5px"
  },
  ".cm-selectionHandle-start::before, .cm-selectionHandle-end::before": {
    content: '""',
    backgroundColor: "inherit",
    borderRadius: "50%",
    width: "8px",
    height: "8px",
    position: "absolute",
    left: "-3.25px"
  },
  ".cm-selectionHandle-start::before": {
    top: "-8px"
  },
  ".cm-selectionHandle-end::before": {
    bottom: "-8px"
  },
  ".cm-dropCursor": {
    position: "absolute"
  },
  "&.cm-focused > .cm-scroller > .cm-cursorLayer .cm-cursor": {
    display: "block"
  },
  ".cm-iso": {
    unicodeBidi: "isolate"
  },
  ".cm-announced": {
    position: "fixed",
    top: "-10000px"
  },
  "@media print": {
    ".cm-announced": {
      display: "none"
    }
  },
  "&light .cm-activeLine": {
    backgroundColor: "#cceeff44"
  },
  "&dark .cm-activeLine": {
    backgroundColor: "#99eeff33"
  },
  "&light .cm-specialChar": {
    color: "red"
  },
  "&dark .cm-specialChar": {
    color: "#f78"
  },
  ".cm-gutters": {
    flexShrink: 0,
    display: "flex",
    height: "100%",
    boxSizing: "border-box",
    zIndex: 200
  },
  ".cm-gutters-before": {
    insetInlineStart: 0
  },
  ".cm-gutters-after": {
    insetInlineEnd: 0
  },
  "&light .cm-gutters": {
    backgroundColor: "#f5f5f5",
    color: "#6c6c6c",
    border: "0px solid #ddd",
    "&.cm-gutters-before": {
      borderRightWidth: "1px"
    },
    "&.cm-gutters-after": {
      borderLeftWidth: "1px"
    }
  },
  "&dark .cm-gutters": {
    backgroundColor: "#333338",
    color: "#ccc"
  },
  ".cm-gutter": {
    display: "flex !important",
    flexDirection: "column",
    flexShrink: 0,
    boxSizing: "border-box",
    minHeight: "100%",
    overflow: "hidden"
  },
  ".cm-gutterElement": {
    boxSizing: "border-box"
  },
  ".cm-lineNumbers .cm-gutterElement": {
    padding: "0 3px 0 5px",
    minWidth: "20px",
    textAlign: "right",
    whiteSpace: "nowrap"
  },
  "&light .cm-activeLineGutter": {
    backgroundColor: "#e2f2ff"
  },
  "&dark .cm-activeLineGutter": {
    backgroundColor: "#222227"
  },
  ".cm-panels": {
    boxSizing: "border-box",
    position: "sticky",
    left: 0,
    right: 0,
    zIndex: 300
  },
  "&light .cm-panels": {
    backgroundColor: "#f5f5f5",
    color: "black"
  },
  ".cm-panels-top": {
    top: "0"
  },
  ".cm-panels-bottom": {
    bottom: "0"
  },
  "&light .cm-panels-top": {
    borderBottom: "1px solid #ddd"
  },
  "&light .cm-panels-bottom": {
    borderTop: "1px solid #ddd"
  },
  "&dark .cm-panels": {
    backgroundColor: "#333338",
    color: "white"
  },
  ".cm-dialog": {
    padding: "2px 19px 4px 6px",
    position: "relative",
    "& label": {
      fontSize: "80%"
    }
  },
  ".cm-dialog-close": {
    position: "absolute",
    top: "3px",
    right: "4px",
    backgroundColor: "inherit",
    border: "none",
    font: "inherit",
    fontSize: "14px",
    padding: "0"
  },
  ".cm-tab": {
    display: "inline-block",
    overflow: "hidden",
    verticalAlign: "bottom"
  },
  ".cm-widgetBuffer": {
    verticalAlign: "baseline",
    height: "1em",
    width: 0,
    display: "inline"
  },
  ".cm-placeholder": {
    color: "#888",
    display: "inline-block",
    verticalAlign: "top",
    userSelect: "none"
  },
  ".cm-highlightSpace": {
    background: "radial-gradient(circle at 50% 55%, #aaa 20%, transparent 0) no-repeat",
    backgroundSize: ".4em",
    backgroundPosition: "calc(min(50%, 0px)) center"
  },
  ".cm-highlightTab": {
    backgroundImage: `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="20"><path stroke="%23888" stroke-width="1" fill="none" d="M1 10H196L190 5M190 15L196 10M197 4L197 16"/></svg>')`,
    backgroundSize: "auto 100%",
    backgroundPosition: "right 90%",
    backgroundRepeat: "no-repeat"
  },
  ".cm-trailingSpace": {
    backgroundColor: "#ff332255"
  },
  ".cm-button": {
    verticalAlign: "middle",
    color: "inherit",
    fontSize: "70%",
    padding: ".2em 1em",
    borderRadius: "1px"
  },
  "&light .cm-button": {
    backgroundImage: "linear-gradient(#eff1f5, #d9d9df)",
    border: "1px solid #888",
    "&:active": {
      backgroundImage: "linear-gradient(#b4b4b4, #d0d3d6)"
    }
  },
  "&dark .cm-button": {
    backgroundImage: "linear-gradient(#393939, #111)",
    border: "1px solid #888",
    "&:active": {
      backgroundImage: "linear-gradient(#111, #333)"
    }
  },
  ".cm-textfield": {
    verticalAlign: "middle",
    color: "inherit",
    fontSize: "70%",
    border: "1px solid silver",
    padding: ".2em .5em"
  },
  "&light .cm-textfield": {
    backgroundColor: "white"
  },
  "&dark .cm-textfield": {
    border: "1px solid #555",
    backgroundColor: "inherit"
  }
}, const_uo);

const const_Vh = {
  childList: !0,
  characterData: !0,
  subtree: !0,
  attributes: !0,
  characterDataOldValue: !0
};

const ie3 = const_x.ie && const_x.ie_version <= 11;

class Class_zh {
  constructor(view) {
    this.view = view, this.active = !1, this.editContext = null, this.selectionRange = new Class_ml(), this.selectionChanged = !1, this.delayedFlush = -1, this.resizeTimeout = -1, this.queue = [], this.delayedAndroidKey = null, this.flushingAndroidKey = -1, this.lastChange = 0, this.scrollTargets = [], this.intersection = null, this.resizeScroll = null, this.intersecting = !1, this.gapIntersection = null, this.gaps = [], this.printQuery = null, this.parentCheck = -1, this.dom = view.contentDOM, this.observer = new MutationObserver(arg => {
      for (let item of arg) this.queue.push(item);
      (const_x.ie && const_x.ie_version <= 11 || const_x.ios && view.composing) && arg.some(item => item.type == "childList" && item.removedNodes.length || item.type == "characterData" && item.oldValue.length > item.target.nodeValue.length) ? this.flushSoon() : this.flush();
    }), window.EditContext && const_x.android && view.constructor.EDIT_CONTEXT !== !1 && !(const_x.chrome && const_x.chrome_version < 126) && (this.editContext = new const_inputType(view), view.state.facet(const_mt) && (view.contentDOM.editContext = this.editContext.editContext)), ie3 && (this.onCharData = arg => {
      this.queue.push({
        target: arg.target,
        type: "characterData",
        oldValue: arg.prevValue
      }), this.flushSoon();
    }), this.onSelectionChange = this.onSelectionChange.bind(this), this.onResize = this.onResize.bind(this), this.onPrint = this.onPrint.bind(this), this.onScroll = this.onScroll.bind(this), window.matchMedia && (this.printQuery = window.matchMedia("print")), typeof ResizeObserver == "function" && (this.resizeScroll = new ResizeObserver(() => {
      var docView;
      ((docView = this.view.docView) === null || docView === void 0 ? void 0 : docView.lastUpdate) < Date.now() - 75 && this.onResize();
    }), this.resizeScroll.observe(view.scrollDOM)), this.addWindowListeners(this.win = view.win), this.start(), typeof IntersectionObserver == "function" && (this.intersection = new IntersectionObserver(arg => {
      this.parentCheck < 0 && (this.parentCheck = setTimeout(this.listenForScroll.bind(this), 1e3)), arg.length > 0 && arg[arg.length - 1].intersectionRatio > 0 != this.intersecting && (this.intersecting = !this.intersecting, this.intersecting != this.view.inView && this.onScrollChanged(document.createEvent("Event")));
    }, {
      threshold: [0, .001]
    }), this.intersection.observe(this.dom), this.gapIntersection = new IntersectionObserver(arg => {
      arg.length > 0 && arg[arg.length - 1].intersectionRatio > 0 && this.onScrollChanged(document.createEvent("Event"));
    }, {})), this.listenForScroll(), this.readSelectionRange();
  }
  onScrollChanged(arg) {
    this.view.inputState.runHandlers("scroll", arg), this.intersecting && this.view.measure();
  }
  onScroll(arg) {
    this.intersecting && this.flush(this.pendingRecords().length > 0), this.editContext && this.view.requestMeasure(this.editContext.measureReq), this.onScrollChanged(arg);
  }
  onResize() {
    this.resizeTimeout < 0 && (this.resizeTimeout = setTimeout(() => {
      this.resizeTimeout = -1, this.view.requestMeasure();
    }, 50));
  }
  onPrint(arg) {
    (arg.type == "change" || !arg.type) && !arg.matches || (this.view.viewState.printing = !0, this.view.measure(), setTimeout(() => {
      this.view.viewState.printing = !1, this.view.requestMeasure();
    }, 500));
  }
  updateGaps(gaps) {
    if (this.gapIntersection && (gaps.length != this.gaps.length || this.gaps.some((gap, index) => gap != gaps[index]))) {
      this.gapIntersection.disconnect();
      for (let gap of gaps) this.gapIntersection.observe(gap);
      this.gaps = gaps;
    }
  }
  onSelectionChange(arg) {
    let selectionChanged = this.selectionChanged;
    if (!this.readSelectionRange() || this.delayedAndroidKey) return;
    let {
        view
      } = this,
      selectionRange = this.selectionRange;
    if (view.state.facet(const_mt) ? view.root.activeElement != this.dom : !fn_xe(this.dom, selectionRange)) return;
    let anchorNode = selectionRange.anchorNode && view.docView.tile.nearest(selectionRange.anchorNode);
    if (anchorNode && anchorNode.isWidget() && anchorNode.widget.ignoreEvent(arg)) {
      selectionChanged || (this.selectionChanged = !1);
      return;
    }
    (const_x.ie && const_x.ie_version <= 11 || const_x.android && const_x.chrome) && !view.state.selection.main.empty && selectionRange.focusNode && fn_ye2(selectionRange.focusNode, selectionRange.focusOffset, selectionRange.anchorNode, selectionRange.anchorOffset) ? this.flushSoon() : this.flush(!1);
  }
  readSelectionRange() {
    let {
        view
      } = this,
      value = fn_Te2(view.root);
    if (!value) return !1;
    let value2 = const_x.safari && view.root.nodeType == 11 && view.root.activeElement == this.dom && fn_Kh2(this.view, value) || value;
    if (!value2 || this.selectionRange.eq(value2)) return !1;
    let value3 = fn_xe(this.dom, value2);
    return value3 && !this.selectionChanged && view.inputState.lastFocusTime > Date.now() - 200 && view.inputState.lastTouchTime < Date.now() - 300 && fn_wl(this.dom, value2) ? (this.view.inputState.lastFocusTime = 0, view.docView.updateSelection(), !1) : (this.selectionRange.setRange(value2), value3 && (this.selectionChanged = !0), !0);
  }
  setSelectionRange(arg, arg2) {
    this.selectionRange.set(arg.node, arg.offset, arg2.node, arg2.offset), this.selectionChanged = !1;
  }
  clearSelectionRange() {
    this.selectionRange.set(null, 0, null, 0);
  }
  listenForScroll() {
    this.parentCheck = -1;
    let count = 0,
      scrollTargets = null;
    for (let dom = this.dom; dom;) if (fn_V(dom)) !scrollTargets && count < this.scrollTargets.length && this.scrollTargets[count] == dom ? count++ : scrollTargets || (scrollTargets = this.scrollTargets.slice(0, count)), scrollTargets && scrollTargets.push(dom), dom = dom.assignedSlot || dom.parentNode;else if (dom.nodeType == 11) dom = dom.host;else break;
    if (count < this.scrollTargets.length && !scrollTargets && (scrollTargets = this.scrollTargets.slice(0, count)), scrollTargets) {
      for (let scrollTarget of this.scrollTargets) scrollTarget.removeEventListener("scroll", this.onScroll);
      for (let item of this.scrollTargets = scrollTargets) item.addEventListener("scroll", this.onScroll);
    }
  }
  ignore(arg) {
    if (!this.active) return arg();
    try {
      return this.stop(), arg();
    } finally {
      this.start(), this.clear();
    }
  }
  start() {
    this.active || (this.observer.observe(this.dom, const_Vh), ie3 && this.dom.addEventListener("DOMCharacterDataModified", this.onCharData), this.active = !0);
  }
  stop() {
    this.active && (this.active = !1, this.observer.disconnect(), ie3 && this.dom.removeEventListener("DOMCharacterDataModified", this.onCharData));
  }
  clear() {
    this.processRecords(), this.queue.length = 0, this.selectionChanged = !1;
  }
  delayAndroidKey(arg, keyCode) {
    var delayedAndroidKey;
    if (!this.delayedAndroidKey) {
      let fn = () => {
        let delayedAndroidKey2 = this.delayedAndroidKey;
        delayedAndroidKey2 && (this.clearDelayedAndroidKey(), this.view.inputState.lastKeyCode = delayedAndroidKey2.keyCode, this.view.inputState.lastKeyTime = Date.now(), !this.flush() && delayedAndroidKey2.force && fn_Zt(this.dom, delayedAndroidKey2.key, delayedAndroidKey2.keyCode));
      };
      this.flushingAndroidKey = this.view.win.requestAnimationFrame(fn);
    }
    (!this.delayedAndroidKey || arg == "Enter") && (this.delayedAndroidKey = {
      key: arg,
      keyCode,
      force: this.lastChange < Date.now() - 50 || !!(!((delayedAndroidKey = this.delayedAndroidKey) === null || delayedAndroidKey === void 0) && delayedAndroidKey.force)
    });
  }
  clearDelayedAndroidKey() {
    this.win.cancelAnimationFrame(this.flushingAndroidKey), this.delayedAndroidKey = null, this.flushingAndroidKey = -1;
  }
  flushSoon() {
    this.delayedFlush < 0 && (this.delayedFlush = this.view.win.requestAnimationFrame(() => {
      this.delayedFlush = -1, this.flush();
    }));
  }
  forceFlush() {
    this.delayedFlush >= 0 && (this.view.win.cancelAnimationFrame(this.delayedFlush), this.delayedFlush = -1), this.flush();
  }
  pendingRecords() {
    for (let item of this.observer.takeRecords()) this.queue.push(item);
    return this.queue;
  }
  processRecords() {
    let value = this.pendingRecords();
    value.length && (this.queue = []);
    let from = -1,
      to = -1,
      typeOver = !1;
    for (let item of value) {
      let mutation = this.readMutation(item);
      mutation && (mutation.typeOver && (typeOver = !0), from == -1 ? {
        from,
        to
      } = mutation : (from = Math.min(mutation.from, from), to = Math.max(mutation.to, to)));
    }
    return {
      from,
      to,
      typeOver
    };
  }
  readChange() {
    let {
        from,
        to,
        typeOver
      } = this.processRecords(),
      selectionChanged = this.selectionChanged && fn_xe(this.dom, this.selectionRange);
    if (from < 0 && !selectionChanged) return null;
    from > -1 && (this.lastChange = Date.now()), this.view.inputState.lastFocusTime = 0, this.selectionChanged = !1;
    let value = new Class_rh(this.view, from, to, typeOver);
    return this.view.docView.domChanged = {
      newSel: value.newSel ? value.newSel.main : null
    }, value;
  }
  flush(arg = !0) {
    if (this.delayedFlush >= 0 || this.delayedAndroidKey) return !1;
    arg && this.readSelectionRange();
    let selectionChanged = this.selectionChanged,
      change = this.readChange();
    if (!change) return this.view.requestMeasure(), !1;
    let state = this.view.state,
      value = fn_selectPointer(this.view, change);
    return this.view.state == state && (change.domChanged || selectionChanged) && this.view.update([]), value;
  }
  readMutation(arg) {
    let value = this.view.docView.tile.nearest(arg.target);
    if (!value || value.isWidget()) return null;
    if (value.markDirty(arg.type == "attributes"), arg.type == "childList") {
      let value2 = fn_In(value, arg.previousSibling || arg.target.previousSibling, -1),
        value3 = fn_In(value, arg.nextSibling || arg.target.nextSibling, 1);
      return {
        from: value2 ? value.posAfter(value2) : value.posAtStart,
        to: value3 ? value.posBefore(value3) : value.posAtEnd,
        typeOver: !1
      };
    } else return arg.type == "characterData" ? {
      from: value.posAtStart,
      to: value.posAtEnd,
      typeOver: arg.target.nodeValue == arg.oldValue
    } : null;
  }
  setWindow(win) {
    win != this.win && (this.removeWindowListeners(this.win), this.win = win, this.addWindowListeners(this.win));
  }
  addWindowListeners(arg) {
    arg.addEventListener("resize", this.onResize), this.printQuery ? this.printQuery.addEventListener ? this.printQuery.addEventListener("change", this.onPrint) : this.printQuery.addListener(this.onPrint) : arg.addEventListener("beforeprint", this.onPrint), arg.addEventListener("scroll", this.onScroll), arg.document.addEventListener("selectionchange", this.onSelectionChange);
  }
  removeWindowListeners(arg) {
    arg.removeEventListener("scroll", this.onScroll), arg.removeEventListener("resize", this.onResize), this.printQuery ? this.printQuery.removeEventListener ? this.printQuery.removeEventListener("change", this.onPrint) : this.printQuery.removeListener(this.onPrint) : arg.removeEventListener("beforeprint", this.onPrint), arg.document.removeEventListener("selectionchange", this.onSelectionChange);
  }
  update(arg) {
    this.editContext && (this.editContext.update(arg), arg.startState.facet(const_mt) != arg.state.facet(const_mt) && (arg.view.contentDOM.editContext = arg.state.facet(const_mt) ? this.editContext.editContext : null));
  }
  destroy() {
    var intersection, gapIntersection, resizeScroll;
    this.stop(), (intersection = this.intersection) === null || intersection === void 0 || intersection.disconnect(), (gapIntersection = this.gapIntersection) === null || gapIntersection === void 0 || gapIntersection.disconnect(), (resizeScroll = this.resizeScroll) === null || resizeScroll === void 0 || resizeScroll.disconnect();
    for (let scrollTarget of this.scrollTargets) scrollTarget.removeEventListener("scroll", this.onScroll);
    this.removeWindowListeners(this.win), clearTimeout(this.parentCheck), clearTimeout(this.resizeTimeout), this.win.cancelAnimationFrame(this.delayedFlush), this.win.cancelAnimationFrame(this.flushingAndroidKey), this.editContext && (this.view.contentDOM.editContext = null, this.editContext.destroy());
  }
}

function fn_In(arg, arg2, arg3) {
  for (; arg2;) {
    let value = Class_I.get(arg2);
    if (value && value.parent == arg) return value;
    let parentNode = arg2.parentNode;
    arg2 = parentNode != arg.dom ? parentNode : arg3 > 0 ? arg2.nextSibling : arg2.previousSibling;
  }
  return null;
}

function fn_Nn2(arg, arg2) {
  let startContainer = arg2.startContainer,
    startOffset = arg2.startOffset,
    endContainer = arg2.endContainer,
    endOffset = arg2.endOffset,
    value = arg.docView.domAtPos(arg.state.selection.main.anchor, 1);
  return fn_ye2(value.node, value.offset, endContainer, endOffset) && ([startContainer, startOffset, endContainer, endOffset] = [endContainer, endOffset, startContainer, startOffset]), {
    anchorNode: startContainer,
    anchorOffset: startOffset,
    focusNode: endContainer,
    focusOffset: endOffset
  };
}

function fn_Kh2(arg, arg2) {
  if (arg2.getComposedRanges) {
    let value2 = arg2.getComposedRanges(arg.root)[0];
    if (value2) return fn_Nn2(arg, value2);
  }
  let value = null;
  function fn(arg3) {
    arg3.preventDefault(), arg3.stopImmediatePropagation(), value = arg3.getTargetRanges()[0];
  }
  return arg.contentDOM.addEventListener("beforeinput", fn, !0), arg.dom.ownerDocument.execCommand("indent"), arg.contentDOM.removeEventListener("beforeinput", fn, !0), value ? fn_Nn2(arg, value) : null;
}

class const_inputType {
  constructor(arg) {
    this.from = 0, this.to = 0, this.pendingContextChange = null, this.handlers = Object.create(null), this.composing = null, this.resetRange(arg.state);
    let value = this.editContext = new window.EditContext({
      text: arg.state.doc.sliceString(this.from, this.to),
      selectionStart: this.toContextPos(Math.max(this.from, Math.min(this.to, arg.state.selection.main.anchor))),
      selectionEnd: this.toContextPos(arg.state.selection.main.head)
    });
    this.handlers.textupdate = arg2 => {
      let main = arg.state.selection.main,
        {
          anchor,
          head
        } = main,
        editorPos = this.toEditorPos(arg2.updateRangeStart),
        editorPos2 = this.toEditorPos(arg2.updateRangeEnd);
      arg.inputState.composing >= 0 && !this.composing && (this.composing = {
        contextBase: arg2.updateRangeStart,
        editorBase: editorPos,
        drifted: !1
      });
      let value2 = editorPos2 - editorPos > arg2.text.length;
      editorPos == this.from && anchor < this.from ? editorPos = anchor : editorPos2 == this.to && anchor > this.to && (editorPos2 = anchor);
      let value3 = fn_to(arg.state.sliceDoc(editorPos, editorPos2), arg2.text, (value2 ? main.from : main.to) - editorPos, value2 ? "end" : null);
      if (!value3) {
        let selection = Class_w.single(this.toEditorPos(arg2.selectionStart), this.toEditorPos(arg2.selectionEnd));
        fn_bs2(selection, main) || arg.dispatch({
          selection,
          userEvent: "select"
        });
        return;
      }
      let pendingContextChange = {
        from: value3.from + editorPos,
        to: value3.toA + editorPos,
        insert: Class_O.of(arg2.text.slice(value3.from, value3.toB).split(`
`))
      };
      if ((const_x.mac || const_x.android) && pendingContextChange.from == head - 1 && /^\. ?$/.test(arg2.text) && arg.contentDOM.getAttribute("autocorrect") == "off" && (pendingContextChange = {
        from: editorPos,
        to: editorPos2,
        insert: Class_O.of([arg2.text.replace(".", " ")])
      }), this.pendingContextChange = pendingContextChange, !arg.state.readOnly) {
        let value4 = this.to - this.from + (pendingContextChange.to - pendingContextChange.from + pendingContextChange.insert.length);
        fn_zs2(arg, pendingContextChange, Class_w.single(this.toEditorPos(arg2.selectionStart, value4), this.toEditorPos(arg2.selectionEnd, value4)));
      }
      this.pendingContextChange && (this.revertPending(arg.state), this.setSelection(arg.state)), pendingContextChange.from < pendingContextChange.to && !pendingContextChange.insert.length && arg.inputState.composing >= 0 && !/[\\p{Alphabetic}\\p{Number}_]/.test(value.text.slice(Math.max(0, arg2.updateRangeStart - 1), Math.min(value.text.length, arg2.updateRangeStart + 1))) && this.handlers.compositionend(arg2);
    }, this.handlers.characterboundsupdate = arg2 => {
      let list = [],
        value2 = null;
      for (let editorPos = this.toEditorPos(arg2.rangeStart), editorPos2 = this.toEditorPos(arg2.rangeEnd); editorPos < editorPos2; editorPos++) {
        let value3 = arg.coordsForChar(editorPos);
        value2 = value3 && new DOMRect(value3.left, value3.top, value3.right - value3.left, value3.bottom - value3.top) || value2 || new DOMRect(), list.push(value2);
      }
      value.updateCharacterBounds(arg2.rangeStart, list);
    }, this.handlers.textformatupdate = arg2 => {
      let list = [];
      for (let textFormat of arg2.getTextFormats()) {
        let underlineStyle = textFormat.underlineStyle,
          underlineThickness = textFormat.underlineThickness;
        if (!/none/i.test(underlineStyle) && !/none/i.test(underlineThickness)) {
          let editorPos = this.toEditorPos(textFormat.rangeStart),
            editorPos2 = this.toEditorPos(textFormat.rangeEnd);
          if (editorPos < editorPos2) {
            let style = `text-decoration: underline ${/^[a-z]/.test(underlineStyle) ? underlineStyle + " " : underlineStyle == "Dashed" ? "dashed " : underlineStyle == "Squiggle" ? "wavy " : ""}${/thin/i.test(underlineThickness) ? 1 : 2}px`;
            list.push(Class_W2.mark({
              attributes: {
                style
              }
            }).range(editorPos, editorPos2));
          }
        }
      }
      arg.dispatch({
        effects: const_Kr.of(Class_W2.set(list))
      });
    }, this.handlers.compositionstart = () => {
      arg.inputState.composing < 0 && (arg.inputState.composing = 0, arg.inputState.compositionFirstChange = !0);
    }, this.handlers.compositionend = () => {
      if (arg.inputState.composing = -1, arg.inputState.compositionFirstChange = null, this.composing) {
        let {
          drifted
        } = this.composing;
        this.composing = null, drifted && this.reset(arg.state);
      }
    };
    for (let value2 in this.handlers) value.addEventListener(value2, this.handlers[value2]);
    this.measureReq = {
      read: arg2 => {
        let value2 = fn_Te2(arg2.root);
        value2 && value2.rangeCount && this.editContext.updateSelectionBounds(value2.getRangeAt(0).getBoundingClientRect());
      }
    };
  }
  applyEdits(arg) {
    let count = 0,
      value = !1,
      pendingContextChange = this.pendingContextChange;
    return arg.changes.iterChanges((arg2, arg3, arg4, arg5, arg6) => {
      if (value) return;
      let from = arg6.length - (arg3 - arg2);
      if (pendingContextChange && arg3 >= pendingContextChange.to) if (pendingContextChange.from == arg2 && pendingContextChange.to == arg3 && pendingContextChange.insert.eq(arg6)) {
        pendingContextChange = this.pendingContextChange = null, count += from, this.to += from;
        return;
      } else pendingContextChange = null, this.revertPending(arg.state);
      if (arg2 += count, arg3 += count, arg3 <= this.from) this.from += from, this.to += from;else if (arg2 < this.to) {
        if (arg2 < this.from || arg3 > this.to || this.to - this.from + arg6.length > 3e4) {
          value = !0;
          return;
        }
        this.editContext.updateText(this.toContextPos(arg2), this.toContextPos(arg3), arg6.toString()), this.to += from;
      }
      count += from;
    }), pendingContextChange && !value && this.revertPending(arg.state), !value;
  }
  update(arg) {
    let pendingContextChange = this.pendingContextChange,
      main = arg.startState.selection.main;
    this.composing && (this.composing.drifted || !arg.changes.touchesRange(main.from, main.to) && arg.transactions.some(transaction => !transaction.isUserEvent("input.type") && transaction.changes.touchesRange(this.from, this.to))) ? (this.composing.drifted = !0, this.composing.editorBase = arg.changes.mapPos(this.composing.editorBase)) : !this.applyEdits(arg) || !this.rangeIsValid(arg.state) ? (this.pendingContextChange = null, this.reset(arg.state)) : (arg.docChanged || arg.selectionSet || pendingContextChange) && this.setSelection(arg.state), (arg.geometryChanged || arg.docChanged || arg.selectionSet) && arg.view.requestMeasure(this.measureReq);
  }
  resetRange(arg) {
    let {
      head
    } = arg.selection.main;
    this.from = Math.max(0, head - 1e4), this.to = Math.min(arg.doc.length, head + 1e4);
  }
  reset(arg) {
    this.resetRange(arg), this.editContext.updateText(0, this.editContext.text.length, arg.doc.sliceString(this.from, this.to)), this.setSelection(arg);
  }
  revertPending(arg) {
    let pendingContextChange = this.pendingContextChange;
    this.pendingContextChange = null, this.editContext.updateText(this.toContextPos(pendingContextChange.from), this.toContextPos(pendingContextChange.from + pendingContextChange.insert.length), arg.doc.sliceString(pendingContextChange.from, pendingContextChange.to));
  }
  setSelection(arg) {
    let {
        main
      } = arg.selection,
      contextPos = this.toContextPos(Math.max(this.from, Math.min(this.to, main.anchor))),
      contextPos2 = this.toContextPos(main.head);
    (this.editContext.selectionStart != contextPos || this.editContext.selectionEnd != contextPos2) && this.editContext.updateSelection(contextPos, contextPos2);
  }
  rangeIsValid(arg) {
    let {
      head
    } = arg.selection.main;
    return !(this.from > 0 && head - this.from < 500 || this.to < arg.doc.length && this.to - head < 500 || this.to - this.from > 1e4 * 3);
  }
  toEditorPos(arg, arg2 = this.to - this.from) {
    arg = Math.min(arg, arg2);
    let composing = this.composing;
    return composing && composing.drifted ? composing.editorBase + (arg - composing.contextBase) : arg + this.from;
  }
  toContextPos(arg) {
    let composing = this.composing;
    return composing && composing.drifted ? composing.contextBase + (arg - composing.editorBase) : arg - this.from;
  }
  destroy() {
    for (let value in this.handlers) this.editContext.removeEventListener(value, this.handlers[value]);
  }
}

export class const_selectPointer2 {
  get state() {
    return this.viewState.state;
  }
  get viewport() {
    return this.viewState.viewport;
  }
  get visibleRanges() {
    return this.viewState.visibleRanges;
  }
  get inView() {
    return this.viewState.inView;
  }
  get composing() {
    return !!this.inputState && this.inputState.composing > 0;
  }
  get compositionStarted() {
    return !!this.inputState && this.inputState.composing >= 0;
  }
  get root() {
    return this._root;
  }
  get win() {
    return this.dom.ownerDocument.defaultView || window;
  }
  constructor(arg = {}) {
    var fonts;
    this.plugins = [], this.pluginMap = new Map(), this.editorAttrs = {}, this.contentAttrs = {}, this.bidiCache = [], this.destroyed = !1, this.updateState = 2, this.measureScheduled = -1, this.measureRequests = [], this.clearAnnouncement = -1, this.contentDOM = document.createElement("div"), this.scrollDOM = document.createElement("div"), this.scrollDOM.tabIndex = -1, this.scrollDOM.className = "cm-scroller", this.scrollDOM.appendChild(this.contentDOM), this.announceDOM = document.createElement("div"), this.announceDOM.className = "cm-announced", this.announceDOM.setAttribute("aria-live", "polite"), this.dom = document.createElement("div"), this.dom.appendChild(this.announceDOM), this.dom.appendChild(this.scrollDOM), arg.parent && arg.parent.appendChild(this.dom);
    let {
      dispatch
    } = arg;
    this.dispatchTransactions = arg.dispatchTransactions || dispatch && (arg2 => arg2.forEach(item => dispatch(item, this))) || (arg2 => this.update(arg2)), this.dispatch = this.dispatch.bind(this), this._root = arg.root || fn_bl(arg.parent) || document, this.viewState = new Class_Ln(this, arg.state || Class_P.create(arg)), arg.scrollTo && arg.scrollTo.is(const_He) && (this.viewState.scrollTarget = arg.scrollTo.value.clip(this.viewState.state)), this.plugins = this.state.facet(const_jt).map(item => new Class_Ri(item));
    for (let plugin of this.plugins) plugin.update(this);
    this.observer = new Class_zh(this), this.inputState = new Class_ah(this), this.inputState.ensureHandlers(this.plugins), this.docView = new Class_yn(this), this.mountStyles(), this.updateAttrs(), this.updateState = 0, this.requestMeasure(), !((fonts = document.fonts) === null || fonts === void 0) && fonts.ready && document.fonts.ready.then(() => {
      this.viewState.mustMeasureContent = "refresh", this.requestMeasure();
    });
  }
  dispatch(...arg) {
    let value = arg.length == 1 && arg[0] instanceof Class_j ? arg : arg.length == 1 && Array.isArray(arg[0]) ? arg[0] : [this.state.update(...arg)];
    this.dispatchTransactions(value, this);
  }
  update(arg) {
    if (this.updateState != 0) throw new Error("Calls to EditorView.update are not allowed while an update is in progress");
    let value = !1,
      value2 = !1,
      value3,
      state = this.state;
    for (let item of arg) {
      if (item.startState != state) throw new RangeError("Trying to update state with a transaction that doesn't start from the previous state.");
      state = item.state;
    }
    if (this.destroyed) {
      this.viewState.state = state;
      return;
    }
    let notifiedFocused = this.hasFocus,
      flags = 0,
      value4 = null;
    arg.some(item => item.annotation(const_oo)) ? (this.inputState.notifiedFocused = notifiedFocused, flags = 1) : notifiedFocused != this.inputState.notifiedFocused && (this.inputState.notifiedFocused = notifiedFocused, value4 = fn_lo(state, notifiedFocused), value4 || (flags = 1));
    let delayedAndroidKey = this.observer.delayedAndroidKey,
      change = null;
    if (delayedAndroidKey ? (this.observer.clearDelayedAndroidKey(), change = this.observer.readChange(), (change && !this.state.doc.eq(state.doc) || !this.state.selection.eq(state.selection)) && (change = null)) : this.observer.clear(), state.facet(Class_P.phrases) != this.state.facet(Class_P.phrases)) return this.setState(state);
    value3 = Class_hi.create(this, state, arg), value3.flags |= flags;
    let scrollTarget = this.viewState.scrollTarget;
    try {
      this.updateState = 2;
      for (let item of arg) {
        if (scrollTarget && (scrollTarget = scrollTarget.map(item.changes)), item.scrollIntoView) {
          let {
              main
            } = item.state.selection,
            {
              x: value5,
              y: value6
            } = this.state.facet(const_selectPointer2.cursorScrollMargin);
          scrollTarget = new Class__t(main.empty ? main : Class_w.cursor(main.head, main.head > main.anchor ? -1 : 1), "nearest", "nearest", value6, value5);
        }
        for (let effect of item.effects) effect.is(const_He) && (scrollTarget = effect.value.clip(this.state));
      }
      this.viewState.update(value3, scrollTarget), this.bidiCache = Class_di.update(this.bidiCache, value3.changes), value3.empty || (this.updatePlugins(value3), this.inputState.update(value3)), value = this.docView.update(value3), this.state.facet(const_ge) != this.styleModules && this.mountStyles(), value2 = this.updateAttrs(), this.showAnnouncements(arg), this.docView.updateSelection(value, arg.some(item => item.isUserEvent("select.pointer")));
    } finally {
      this.updateState = 0;
    }
    if (value3.startState.facet(const_Se) != value3.state.facet(const_Se) && (this.viewState.mustMeasureContent = !0), (value || value2 || scrollTarget || this.viewState.mustEnforceCursorAssoc || this.viewState.mustMeasureContent) && this.requestMeasure(), value && this.docViewUpdate(), !value3.empty) for (let item of this.state.facet(const_ds)) try {
      item(value3);
    } catch (error) {
      fn_ct(this.state, error, "update listener");
    }
    (value4 || change) && Promise.resolve().then(() => {
      value4 && this.state == value4.startState && this.dispatch(value4), change && !fn_selectPointer(this, change) && delayedAndroidKey.force && fn_Zt(this.contentDOM, delayedAndroidKey.key, delayedAndroidKey.keyCode);
    });
  }
  setState(state) {
    if (this.updateState != 0) throw new Error("Calls to EditorView.setState are not allowed while an update is in progress");
    if (this.destroyed) {
      this.viewState.state = state;
      return;
    }
    this.updateState = 2;
    let hasFocus = this.hasFocus;
    try {
      for (let plugin of this.plugins) plugin.destroy(this);
      this.viewState = new Class_Ln(this, state), this.plugins = state.facet(const_jt).map(item => new Class_Ri(item)), this.pluginMap.clear();
      for (let plugin of this.plugins) plugin.update(this);
      this.docView.destroy(), this.docView = new Class_yn(this), this.inputState.ensureHandlers(this.plugins), this.mountStyles(), this.updateAttrs(), this.bidiCache = [];
    } finally {
      this.updateState = 0;
    }
    hasFocus && this.focus(), this.requestMeasure();
  }
  updatePlugins(mustUpdate) {
    let value = mustUpdate.startState.facet(const_jt),
      value2 = mustUpdate.state.facet(const_jt);
    if (value != value2) {
      let plugins = [];
      for (let item of value2) {
        let value3 = value.indexOf(item);
        if (value3 < 0) plugins.push(new Class_Ri(item));else {
          let value4 = this.plugins[value3];
          value4.mustUpdate = mustUpdate, plugins.push(value4);
        }
      }
      for (let plugin of this.plugins) plugin.mustUpdate != mustUpdate && plugin.destroy(this);
      this.plugins = plugins, this.pluginMap.clear();
    } else for (let plugin of this.plugins) plugin.mustUpdate = mustUpdate;
    for (let count = 0; count < this.plugins.length; count++) this.plugins[count].update(this);
    value != value2 && this.inputState.ensureHandlers(this.plugins);
  }
  docViewUpdate() {
    for (let plugin of this.plugins) {
      let value = plugin.value;
      if (value && value.docViewUpdate) try {
        value.docViewUpdate(this);
      } catch (error) {
        fn_ct(this.state, error, "doc view update listener");
      }
    }
  }
  measure(arg = !0) {
    if (this.destroyed) return;
    if (this.measureScheduled > -1 && this.win.cancelAnimationFrame(this.measureScheduled), this.observer.delayedAndroidKey) {
      this.measureScheduled = -1, this.requestMeasure();
      return;
    }
    this.measureScheduled = 0, arg && this.observer.forceFlush();
    let value = null,
      scrollParent = this.viewState.scrollParent,
      scrollOffset = this.viewState.getScrollOffset(),
      {
        scrollAnchorPos,
        scrollAnchorHeight,
        scaleY
      } = this.viewState;
    Math.abs(scrollOffset - this.viewState.scrollOffset) > 1 && (scrollAnchorHeight = -1), this.viewState.scrollAnchorHeight = -1;
    try {
      for (let count = 0;; count++) {
        if (scrollAnchorHeight < 0) {
          if (fn_Ar(scrollParent || this.win)) scrollAnchorPos = -1, scrollAnchorHeight = this.viewState.heightMap.height / this.viewState.scaleY;else {
            let value5 = this.viewState.scrollAnchorAt(scrollOffset);
            scrollAnchorPos = value5.from, scrollAnchorHeight = value5.top;
          }
          scaleY = this.viewState.scaleY;
        }
        this.updateState = 1;
        let flags = this.viewState.measure();
        if (!flags && !this.measureRequests.length && this.viewState.scrollTarget == null) break;
        if (count > 5) {
          console.warn(this.measureRequests.length ? "Measure loop restarted more than 5 times" : "Viewport failed to stabilize");
          break;
        }
        let list = [];
        flags & 4 || ([this.measureRequests, list] = [list, this.measureRequests]);
        let value2 = list.map(item => {
            try {
              return item.read(this);
            } catch (error) {
              return fn_ct(this.state, error), const_Wn;
            }
          }),
          value3 = Class_hi.create(this, this.state, []),
          value4 = !1;
        value3.flags |= flags, value ? value.flags |= flags : value = value3, this.updateState = 2, value3.empty || (this.updatePlugins(value3), this.inputState.update(value3), this.updateAttrs(), value4 = this.docView.update(value3), value4 && this.docViewUpdate());
        for (let count2 = 0; count2 < list.length; count2++) if (value2[count2] != const_Wn) try {
          let value5 = list[count2];
          value5.write && value5.write(value2[count2], this);
        } catch (error) {
          fn_ct(this.state, error);
        }
        if (value4 && this.docView.updateSelection(!0), !value3.viewportChanged && this.measureRequests.length == 0) {
          if (this.viewState.editorHeight) if (this.viewState.scrollTarget) {
            this.docView.scrollIntoView(this.viewState.scrollTarget), this.viewState.scrollTarget = null, scrollAnchorHeight = -1;
            continue;
          } else {
            let scrollTop = (scrollAnchorPos < 0 ? this.viewState.heightMap.height : this.viewState.lineBlockAt(scrollAnchorPos).top) / this.viewState.scaleY - scrollAnchorHeight / scaleY;
            if ((scrollTop > 1 || scrollTop < -1) && !(const_x.ios && this.inputState.lastIOSMomentumScroll > Date.now() - 100) && (scrollParent == this.scrollDOM || this.hasFocus || Math.max(this.inputState.lastWheelEvent, this.inputState.lastTouchTime) > Date.now() - 100)) {
              scrollOffset = scrollOffset + scrollTop, scrollParent ? scrollAnchorPos < 0 ? scrollParent.scrollTop = scrollParent.scrollHeight : scrollParent.scrollTop += scrollTop : this.win.scrollBy(0, scrollTop), scrollAnchorHeight = -1;
              continue;
            }
          }
          break;
        }
      }
    } finally {
      this.updateState = 0, this.measureScheduled = -1;
    }
    if (value && !value.empty) for (let item of this.state.facet(const_ds)) item(value);
  }
  get themeClasses() {
    return const_ks + " " + (this.state.facet(const_ys) ? const_co : const_fo) + " " + this.state.facet(const_Se);
  }
  updateAttrs() {
    let editorAttrs = fn_Hn(this, const_qr, {
        class: "cm-editor" + (this.hasFocus ? " cm-focused " : " ") + this.themeClasses
      }),
      contentAttrs = {
        spellcheck: "false",
        autocorrect: "off",
        autocapitalize: "off",
        writingsuggestions: "false",
        translate: "no",
        contenteditable: this.state.facet(const_mt) ? "true" : "false",
        class: "cm-content",
        style: `${const_x.tabSize}: ${this.state.tabSize}`,
        role: "textbox",
        "aria-multiline": "true"
      };
    this.state.readOnly && (contentAttrs["aria-readonly"] = "true"), fn_Hn(this, const_Fs2, contentAttrs);
    let value = this.observer.ignore(() => {
      let value2 = fn_pn(this.contentDOM, this.contentAttrs, contentAttrs),
        value3 = fn_pn(this.dom, this.editorAttrs, editorAttrs);
      return value2 || value3;
    });
    return this.editorAttrs = editorAttrs, this.contentAttrs = contentAttrs, value;
  }
  showAnnouncements(arg) {
    let value = !0;
    for (let item of arg) for (let textContent of item.effects) if (textContent.is(const_selectPointer2.announce)) {
      value && (this.announceDOM.textContent = "", this.win.clearTimeout(this.clearAnnouncement), this.clearAnnouncement = this.win.setTimeout(() => {
        this.announceDOM.textContent = "\xA0";
      }, 200), value = !1);
      let value2 = this.announceDOM.appendChild(document.createElement("div"));
      value2.textContent = textContent.value;
    }
  }
  mountStyles() {
    this.styleModules = this.state.facet(const_ge);
    let nonce = this.state.facet(const_selectPointer2.cspNonce);
    Class_Tt.mount(this.root, this.styleModules.concat(const_Fh).reverse(), nonce ? {
      nonce
    } : void 0);
  }
  readMeasured() {
    if (this.updateState == 2) throw new Error("Reading the editor layout isn't allowed during an update");
    this.updateState == 0 && this.measureScheduled > -1 && this.measure(!1);
  }
  requestMeasure(arg) {
    if (this.measureScheduled < 0 && (this.measureScheduled = this.win.requestAnimationFrame(() => this.measure())), arg) {
      if (this.measureRequests.indexOf(arg) > -1) return;
      if (arg.key != null) {
        for (let count = 0; count < this.measureRequests.length; count++) if (this.measureRequests[count].key === arg.key) {
          this.measureRequests[count] = arg;
          return;
        }
      }
      this.measureRequests.push(arg);
    }
  }
  plugin(arg) {
    let value = this.pluginMap.get(arg);
    return (value === void 0 || value && value.plugin != arg) && this.pluginMap.set(arg, value = this.plugins.find(plugin => plugin.plugin == arg) || null), value && value.update(this).value;
  }
  get documentTop() {
    return this.contentDOM.getBoundingClientRect().top + this.viewState.paddingTop;
  }
  get documentPadding() {
    return {
      top: this.viewState.paddingTop,
      bottom: this.viewState.paddingBottom
    };
  }
  get scaleX() {
    return this.viewState.scaleX;
  }
  get scaleY() {
    return this.viewState.scaleY;
  }
  elementAtHeight(arg) {
    return this.readMeasured(), this.viewState.elementAtHeight(arg);
  }
  lineBlockAtHeight(arg) {
    return this.readMeasured(), this.viewState.lineBlockAtHeight(arg);
  }
  get viewportLineBlocks() {
    return this.viewState.viewportLines;
  }
  lineBlockAt(arg) {
    return this.viewState.lineBlockAt(arg);
  }
  get contentHeight() {
    return this.viewState.contentHeight;
  }
  moveByChar(arg, arg2, arg3) {
    return fn_Ii(this, arg, fn_kn(this, arg, arg2, arg3));
  }
  moveByGroup(arg, arg2) {
    return fn_Ii(this, arg, fn_kn(this, arg, arg2, arg3 => fn__l(this, arg.head, arg3)));
  }
  visualLineSide(arg, arg2) {
    return arg2 ? Class_w.cursor(arg.to, 1) : Class_w.cursor(arg.from, -1);
  }
  moveToLineBoundary(arg, arg2, arg3 = !0) {
    return fn_Zl2(this, arg, arg2, arg3);
  }
  moveVertically(arg, arg2, arg3) {
    return fn_Ii(this, arg, fn_th(this, arg, arg2, arg3));
  }
  domAtPos(arg, arg2 = 1) {
    return this.docView.domAtPos(arg, arg2);
  }
  posAtDOM(arg, arg2 = 0) {
    return this.docView.posFromDOM(arg, arg2);
  }
  posAtCoords(arg, arg2 = !0) {
    this.readMeasured();
    let value = fn_ms(this, arg, arg2);
    return value && value.pos;
  }
  posAndSideAtCoords(arg, arg2 = !0) {
    return this.readMeasured(), fn_ms(this, arg, arg2);
  }
  coordsAtPos(arg, arg2 = 1) {
    this.readMeasured();
    let value = this.state.doc.lineAt(arg),
      value2 = this.bidiSpans(value),
      value3 = value2[Class_ft.find(value2, arg - value.from, -1, arg2)];
    return value.length && (arg == value.from && arg2 < 0 || arg == value.to && arg2 > 0) && value3.dir != this.textDirectionAt(value.from) && (arg == value.to ? (arg = value.from + value3.from, arg2 = 1) : (arg = value.from + value3.to, arg2 = -1)), this.docView.coordsAt(arg, arg2, value3.dir == const_E.RTL);
  }
  coordsForChar(arg) {
    return this.readMeasured(), this.docView.coordsForChar(arg);
  }
  get defaultCharacterWidth() {
    return this.viewState.heightOracle.charWidth;
  }
  get defaultLineHeight() {
    return this.viewState.heightOracle.lineHeight;
  }
  get textDirection() {
    return this.viewState.defaultTextDirection;
  }
  textDirectionAt(arg) {
    return !this.state.facet(const_Fr2) || arg < this.viewport.from || arg > this.viewport.to ? this.textDirection : (this.readMeasured(), this.docView.textDirectionAt(arg));
  }
  get lineWrapping() {
    return this.viewState.heightOracle.lineWrapping;
  }
  bidiSpans(arg) {
    if (arg.length > const_Sh) return fn_Rr2(arg.length);
    let value = this.textDirectionAt(arg.from),
      value2;
    for (let item of this.bidiCache) if (item.from == arg.from && item.dir == value && (item.fresh || fn_Pr2(item.isolates, value2 = fn_bn(this, arg)))) return item.order;
    value2 || (value2 = fn_bn(this, arg));
    let value3 = fn_Al(arg.text, value, value2);
    return this.bidiCache.push(new Class_di(arg.from, arg.to, value, value2, !0, value3)), value3;
  }
  get hasFocus() {
    var inputState;
    return (this.dom.ownerDocument.hasFocus() || const_x.safari && ((inputState = this.inputState) === null || inputState === void 0 ? void 0 : inputState.lastContextMenu) > Date.now() - 3e4) && this.root.activeElement == this.contentDOM;
  }
  focus() {
    this.observer.ignore(() => {
      fn_Cr(this.contentDOM), this.docView.updateSelection();
    });
  }
  setRoot(_root) {
    this._root != _root && (this._root = _root, this.observer.setWindow((_root.nodeType == 9 ? _root : _root.ownerDocument).defaultView || window), this.mountStyles());
  }
  destroy() {
    this.root.activeElement == this.contentDOM && this.contentDOM.blur();
    for (let plugin of this.plugins) plugin.destroy(this);
    this.plugins = [], this.inputState.destroy(), this.docView.destroy(), this.dom.remove(), this.observer.destroy(), this.win.clearTimeout(this.clearAnnouncement), this.measureScheduled > -1 && this.win.cancelAnimationFrame(this.measureScheduled), this.destroyed = !0;
  }
  static scrollIntoView(arg, arg2 = {}) {
    var value, value2, yMargin, xMargin;
    return const_He.of(new Class__t(typeof arg == "number" ? Class_w.cursor(arg) : arg, (value = arg2.y) !== null && value !== void 0 ? value : "nearest", (value2 = arg2.x) !== null && value2 !== void 0 ? value2 : "nearest", (yMargin = arg2.yMargin) !== null && yMargin !== void 0 ? yMargin : 5, (xMargin = arg2.xMargin) !== null && xMargin !== void 0 ? xMargin : 5));
  }
  scrollSnapshot() {
    let {
        scrollTop,
        scrollLeft
      } = this.scrollDOM,
      value = this.viewState.scrollAnchorAt(scrollTop);
    return const_He.of(new Class__t(Class_w.cursor(value.from), "start", "start", value.top - scrollTop, scrollLeft, !0));
  }
  setTabFocusMode(arg) {
    arg == null ? this.inputState.tabFocusMode = this.inputState.tabFocusMode < 0 ? 0 : -1 : typeof arg == "boolean" ? this.inputState.tabFocusMode = arg ? 0 : -1 : this.inputState.tabFocusMode != 0 && (this.inputState.tabFocusMode = Date.now() + arg);
  }
  static domEventHandlers(eventHandlers) {
    return Class_ut.define(() => ({}), {
      eventHandlers
    });
  }
  static domEventObservers(eventObservers) {
    return Class_ut.define(() => ({}), {
      eventObservers
    });
  }
  static theme(arg, arg2) {
    let value = Class_Tt.newName(),
      list = [const_Se.of(value), const_ge.of(fn_Ss(`.${value}`, arg))];
    return arg2 && arg2.dark && list.push(const_ys.of(!0)), list;
  }
  static baseTheme(arg) {
    return const_mi.lowest(const_ge.of(fn_Ss("." + const_ks, arg, const_uo)));
  }
  static findFromDOM(arg) {
    var root;
    let element = arg.querySelector(".cm-content");
    return ((root = (element && Class_I.get(element) || Class_I.get(arg))?.root) === null || root === void 0 ? void 0 : root.view) || null;
  }
}

const_selectPointer2.styleModule = const_ge, const_selectPointer2.inputHandler = const_Wr2, const_selectPointer2.clipboardInputFilter = const_Ws, const_selectPointer2.clipboardOutputFilter = const_Hs, const_selectPointer2.scrollHandler = const_zr, const_selectPointer2.focusChangeEffect = const_Hr2, const_selectPointer2.perLineTextDirection = const_Fr2, const_selectPointer2.exceptionSink = const_Nr, const_selectPointer2.updateListener = const_ds, const_selectPointer2.editable = const_mt, const_selectPointer2.mouseSelectionStyle = const_Ir, const_selectPointer2.dragMovesSelection = const_Er, const_selectPointer2.clickAddsSelectionRange = const_Lr, const_selectPointer2.decorations = const_yi, const_selectPointer2.blockWrappers = const_Sr, const_selectPointer2.outerDecorations = const_Vs, const_selectPointer2.atomicRanges = const_Re, const_selectPointer2.bidiIsolatedRanges = const_jr, const_selectPointer2.cursorScrollMargin = Class_y.define({
  combine: arg => {
    let count = 5,
      count2 = 5;
    for (let item of arg) typeof item == "number" ? count = count2 = item : {
      x: count,
      y: count2
    } = item;
    return {
      x: count,
      y: count2
    };
  }
}), const_selectPointer2.scrollMargins = const_Ur2, const_selectPointer2.darkTheme = const_ys, const_selectPointer2.cspNonce = Class_y.define({
  combine: arg => arg.length ? arg[0] : ""
}), const_selectPointer2.contentAttributes = const_Fs2, const_selectPointer2.editorAttributes = const_qr, const_selectPointer2.lineWrapping = const_selectPointer2.contentAttributes.of({
  class: "cm-lineWrapping"
}), const_selectPointer2.announce = Class_H.define();

const const_Sh = 4096;

const const_Wn = {};

class Class_di {
  constructor(from, to, dir, isolates, fresh, order) {
    this.from = from, this.to = to, this.dir = dir, this.isolates = isolates, this.fresh = fresh, this.order = order;
  }
  static update(arg, arg2) {
    if (arg2.empty && !arg.some(item => item.fresh)) return arg;
    let list = [],
      value = arg.length ? arg[arg.length - 1].dir : const_E.LTR;
    for (let value2 = Math.max(0, arg.length - 10); value2 < arg.length; value2++) {
      let value3 = arg[value2];
      value3.dir == value && !arg2.touchesRange(value3.from, value3.to) && list.push(new Class_di(arg2.mapPos(value3.from, 1), arg2.mapPos(value3.to, -1), value3.dir, value3.isolates, !1, value3.order));
    }
    return list;
  }
}

function fn_Hn(arg, arg2, arg3) {
  for (let value = arg.state.facet(arg2), value2 = value.length - 1; value2 >= 0; value2--) {
    let value3 = value[value2],
      value4 = typeof value3 == "function" ? value3(arg) : value3;
    value4 && fn_Es2(value4, arg3);
  }
  return arg3;
}

const const_jh = const_x.mac ? "mac" : const_x.windows ? "win" : const_x.linux ? "linux" : "key";

function fn_Gh2(arg, arg2) {
  const value = arg.split(/-(?!$)/);
  let value2 = value[value.length - 1];
  value2 == "Space" && (value2 = " ");
  let value3, value4, value5, value6;
  for (let count = 0; count < value.length - 1; ++count) {
    const value7 = value[count];
    if (/^(cmd|meta|m)$/i.test(value7)) value6 = !0;else if (/^a(lt)?$/i.test(value7)) value3 = !0;else if (/^(c|ctrl|control)$/i.test(value7)) value4 = !0;else if (/^s(hift)?$/i.test(value7)) value5 = !0;else if (/^mod$/i.test(value7)) arg2 == "mac" ? value6 = !0 : value4 = !0;else throw new Error("Unrecognized modifier name: " + value7);
  }
  return value3 && (value2 = "Alt-" + value2), value4 && (value2 = "Ctrl-" + value2), value6 && (value2 = "Meta-" + value2), value5 && (value2 = "Shift-" + value2), value2;
}

function fn_je2(arg, arg2, arg3) {
  return arg2.altKey && (arg = "Alt-" + arg), arg2.ctrlKey && (arg = "Ctrl-" + arg), arg2.metaKey && (arg = "Meta-" + arg), arg3 !== !1 && arg2.shiftKey && (arg = "Shift-" + arg), arg;
}

const enables = const_mi.default(const_selectPointer2.domEventHandlers({
  keydown(arg, arg2) {
    return fn_Zh(fn_Xh2(arg2.state), arg, arg2, "editor");
  }
}));

export const const_Yh = Class_y.define({
  enables
});

const weakMap = new WeakMap();

function fn_Xh2(arg) {
  let value = arg.facet(const_Yh),
    value2 = weakMap.get(value);
  return value2 || weakMap.set(value, value2 = fn_Qh(value.reduce((total, item) => total.concat(item), []))), value2;
}

let const_At = null;

const const_Jh2 = 4e3;

function fn_Qh(arg, arg2 = const_jh) {
  let value = Object.create(null),
    value2 = Object.create(null),
    fn = (arg3, arg4) => {
      let value3 = value2[arg3];
      if (value3 == null) value2[arg3] = arg4;else if (value3 != arg4) throw new Error("Key binding " + arg3 + " is used both as a regular binding and as a multi-stroke prefix");
    },
    fn2 = (scope, arg3, arg4, arg5, arg6) => {
      var _any, value3;
      let value4 = value[scope] || (value[scope] = Object.create(null)),
        value5 = arg3.split(/ (?!$)/).map(item => fn_Gh2(item, arg2));
      for (let count = 1; count < value5.length; count++) {
        let prefix = value5.slice(0, count).join(" ");
        fn(prefix, !0), value4[prefix] || (value4[prefix] = {
          preventDefault: !0,
          stopPropagation: !1,
          run: [view => {
            let value8 = const_At = {
              view,
              prefix,
              scope
            };
            return setTimeout(() => {
              const_At == value8 && (const_At = null);
            }, const_Jh2), !0;
          }]
        });
      }
      let value6 = value5.join(" ");
      fn(value6, !1);
      let value7 = value4[value6] || (value4[value6] = {
        preventDefault: !1,
        stopPropagation: !1,
        run: ((value3 = (_any = value4._any) === null || _any === void 0 ? void 0 : _any.run) === null || value3 === void 0 ? void 0 : value3.slice()) || []
      });
      arg4 && value7.run.push(arg4), arg5 && (value7.preventDefault = !0), arg6 && (value7.stopPropagation = !0);
    };
  for (let item of arg) {
    let value3 = item.scope ? item.scope.split(" ") : ["editor"];
    if (item.any) for (let item2 of value3) {
      let value5 = value[item2] || (value[item2] = Object.create(null));
      value5._any || (value5._any = {
        preventDefault: !1,
        stopPropagation: !1,
        run: []
      });
      let {
        any
      } = item;
      for (let value6 in value5) value5[value6].run.push(arg3 => any(arg3, const_vs2));
    }
    let value4 = item[arg2] || item.key;
    if (value4) for (let item2 of value3) fn2(item2, value4, item.run, item.preventDefault, item.stopPropagation), item.shift && fn2(item2, "Shift-" + value4, item.shift, item.preventDefault, item.stopPropagation);
  }
  return value;
}

let const_vs2 = null;

function fn_Zh(arg, arg2, arg3, arg4) {
  const_vs2 = arg2;
  let value = fn_fl(arg2),
    value2 = fn_jo(value, 0),
    value3 = fn_Go(value2) == value.length && value != " ",
    value4 = "",
    value5 = !1,
    value6 = !1,
    value7 = !1;
  const_At && const_At.view == arg3 && const_At.scope == arg4 && (value4 = const_At.prefix + " ", const_io.indexOf(arg2.keyCode) < 0 && (value6 = !0, const_At = null));
  let set2 = new Set(),
    fn = arg5 => {
      if (arg5) {
        for (let item of arg5.run) if (!set2.has(item) && (set2.add(item), item(arg3))) return arg5.stopPropagation && (value7 = !0), !0;
        arg5.preventDefault && (arg5.stopPropagation && (value7 = !0), value6 = !0);
      }
      return !1;
    },
    value8 = arg[arg4],
    value9,
    value10;
  return value8 && (fn(value8[value4 + fn_je2(value, arg2, !value3)]) ? value5 = !0 : value3 && (arg2.altKey || arg2.metaKey || arg2.ctrlKey) && !(const_x.windows && arg2.ctrlKey && arg2.altKey) && !(const_x.mac && arg2.altKey && !(arg2.ctrlKey || arg2.metaKey)) && (value9 = const_Dt[arg2.keyCode]) && value9 != value ? (fn(value8[value4 + fn_je2(value9, arg2, !0)]) || arg2.shiftKey && (value10 = const_Ae[arg2.keyCode]) != value && value10 != value9 && fn(value8[value4 + fn_je2(value10, arg2, !1)])) && (value5 = !0) : value3 && arg2.shiftKey && fn(value8[value4 + fn_je2(value, arg2, !0)]) && (value5 = !0), !value5 && fn(value8._any) && (value5 = !0)), value6 && (value5 = !0), value5 && value7 && arg2.stopPropagation(), const_vs2 = null, value5;
}

class Class_Nt {
  constructor(className, left, top, width, height) {
    this.className = className, this.left = left, this.top = top, this.width = width, this.height = height;
  }
  draw() {
    let element = document.createElement("div");
    return element.className = this.className, this.adjust(element), element;
  }
  update(arg, arg2) {
    return arg2.className != this.className ? !1 : (this.adjust(arg), !0);
  }
  adjust(arg) {
    arg.style.left = this.left + "px", arg.style.top = this.top + "px", this.width != null && (arg.style.width = this.width + "px"), arg.style.height = this.height + "px";
  }
  eq(arg) {
    return this.left == arg.left && this.top == arg.top && this.width == arg.width && this.height == arg.height && this.className == arg.className;
  }
  static forRange(arg, arg2, arg3) {
    if (arg3.empty) {
      let value = arg.coordsAtPos(arg3.head, arg3.assoc || 1);
      if (!value) return [];
      let value2 = fn_po(arg);
      return [new Class_Nt(arg2, value.left - value2.left, value.top - value2.top, null, value.bottom - value.top)];
    } else return fn__h(arg, arg2, arg3);
  }
}

function fn_po(arg) {
  let boundingClientRect = arg.scrollDOM.getBoundingClientRect();
  return {
    left: (arg.textDirection == const_E.LTR ? boundingClientRect.left : boundingClientRect.right - arg.scrollDOM.clientWidth * arg.scaleX) - arg.scrollDOM.scrollLeft * arg.scaleX,
    top: boundingClientRect.top - arg.scrollDOM.scrollTop * arg.scaleY
  };
}

function fn_Vn2(arg, arg2, arg3, arg4) {
  let value = arg.coordsAtPos(arg2, arg3 * 2);
  if (!value) return arg4;
  let boundingClientRect = arg.dom.getBoundingClientRect(),
    value2 = (value.top + value.bottom) / 2,
    value3 = arg.posAtCoords({
      x: boundingClientRect.left + 1,
      y: value2
    }),
    value4 = arg.posAtCoords({
      x: boundingClientRect.right - 1,
      y: value2
    });
  return value3 == null || value4 == null ? arg4 : {
    from: Math.max(arg4.from, Math.min(value3, value4)),
    to: Math.min(arg4.to, Math.max(value3, value4))
  };
}

function fn__h(arg, arg2, arg3) {
  if (arg3.to <= arg.viewport.from || arg3.from >= arg.viewport.to) return [];
  let value = Math.max(arg3.from, arg.viewport.from),
    value2 = Math.min(arg3.to, arg.viewport.to),
    value3 = arg.textDirection == const_E.LTR,
    contentDOM = arg.contentDOM,
    boundingClientRect = contentDOM.getBoundingClientRect(),
    value4 = fn_po(arg),
    element = contentDOM.querySelector(".cm-line"),
    value5 = element && window.getComputedStyle(element),
    value6 = boundingClientRect.left + (value5 ? parseInt(value5.paddingLeft) + Math.min(0, parseInt(value5.textIndent)) : 0),
    value7 = boundingClientRect.right - (value5 ? parseInt(value5.paddingRight) : 0),
    value8 = fn_gs(arg, value, 1),
    value9 = fn_gs(arg, value2, -1),
    value10 = value8.type == const_q.Text ? value8 : null,
    value11 = value9.type == const_q.Text ? value9 : null;
  if (value10 && (arg.lineWrapping || value8.widgetLineBreaks) && (value10 = fn_Vn2(arg, value, 1, value10)), value11 && (arg.lineWrapping || value9.widgetLineBreaks) && (value11 = fn_Vn2(arg, value2, -1, value11)), value10 && value11 && value10.from == value11.from && value10.to == value11.to) return fn2(fn3(arg3.from, arg3.to, value10));
  {
    let value12 = value10 ? fn3(arg3.from, null, value10) : fn4(value8, !1),
      value13 = value11 ? fn3(null, arg3.to, value11) : fn4(value9, !0),
      list = [];
    return (value10 || value8).to < (value11 || value9).from - (value10 && value11 ? 1 : 0) || value8.widgetLineBreaks > 1 && value12.bottom + arg.defaultLineHeight / 2 < value13.top ? list.push(fn(value6, value12.bottom, value7, value13.top)) : value12.bottom < value13.top && arg.elementAtHeight((value12.bottom + value13.top) / 2).type == const_q.Text && (value12.bottom = value13.top = (value12.bottom + value13.top) / 2), fn2(value12).concat(list).concat(fn2(value13));
  }
  function fn(arg4, arg5, arg6, arg7) {
    return new Class_Nt(arg2, arg4 - value4.left, arg5 - value4.top, Math.max(0, arg6 - arg4), arg7 - arg5);
  }
  function fn2({
    top,
    bottom,
    horizontal
  }) {
    let list = [];
    for (let count = 0; count < horizontal.length; count += 2) list.push(fn(horizontal[count], top, horizontal[count + 1], bottom));
    return list;
  }
  function fn3(arg4, arg5, arg6) {
    let top = 1e9,
      bottom = -1e9,
      horizontal = [];
    function fn5(arg7, arg8, arg9, arg10, arg11) {
      let value14 = arg.coordsAtPos(arg7, arg7 == arg6.to ? -2 : 2),
        value15 = arg.coordsAtPos(arg9, arg9 == arg6.from ? 2 : -2);
      !value14 || !value15 || (top = Math.min(value14.top, value15.top, top), bottom = Math.max(value14.bottom, value15.bottom, bottom), arg11 == const_E.LTR ? horizontal.push(value3 && arg8 ? value6 : value14.left, value3 && arg10 ? value7 : value15.right) : horizontal.push(!value3 && arg10 ? value6 : value15.left, !value3 && arg8 ? value7 : value14.right));
    }
    let value12 = arg4 ?? arg6.from,
      value13 = arg5 ?? arg6.to;
    for (let visibleRange of arg.visibleRanges) if (visibleRange.to > value12 && visibleRange.from < value13) for (let value14 = Math.max(visibleRange.from, value12), value15 = Math.min(visibleRange.to, value13);;) {
      let value16 = arg.state.doc.lineAt(value14);
      for (let item of arg.bidiSpans(value16)) {
        let value17 = item.from + value16.from,
          value18 = item.to + value16.from;
        if (value17 >= value15) break;
        value18 > value14 && fn5(Math.max(value17, value14), arg4 == null && value17 <= value12, Math.min(value18, value15), arg5 == null && value18 >= value13, item.dir);
      }
      if (value14 = value16.to + 1, value14 >= value15) break;
    }
    return horizontal.length == 0 && fn5(value12, arg4 == null, value13, arg5 == null, arg.textDirection), {
      top,
      bottom,
      horizontal
    };
  }
  function fn4(arg4, arg5) {
    let bottom = boundingClientRect.top + (arg5 ? arg4.top : arg4.bottom);
    return {
      top: bottom,
      bottom,
      horizontal: []
    };
  }
}

function fn_ta(arg, arg2) {
  return arg.constructor == arg2.constructor && arg.eq(arg2);
}

class Class_ea {
  constructor(view, layer) {
    this.view = view, this.layer = layer, this.drawn = [], this.scaleX = 1, this.scaleY = 1, this.measureReq = {
      read: this.measure.bind(this),
      write: this.draw.bind(this)
    }, this.dom = view.scrollDOM.appendChild(document.createElement("div")), this.dom.classList.add("cm-layer"), layer.above && this.dom.classList.add("cm-layer-above"), layer.class && this.dom.classList.add(layer.class), this.scale(), this.dom.setAttribute("aria-hidden", "true"), this.setOrder(view.state), view.requestMeasure(this.measureReq), layer.mount && layer.mount(this.dom, view);
  }
  update(arg) {
    arg.startState.facet(const_Ze) != arg.state.facet(const_Ze) && this.setOrder(arg.state), (this.layer.update(arg, this.dom) || arg.geometryChanged) && (this.scale(), arg.view.requestMeasure(this.measureReq));
  }
  docViewUpdate(arg) {
    this.layer.updateOnDocViewUpdate !== !1 && arg.requestMeasure(this.measureReq);
  }
  setOrder(arg) {
    let count = 0,
      value = arg.facet(const_Ze);
    for (; count < value.length && value[count] != this.layer;) count++;
    this.dom.style.zIndex = String((this.layer.above ? 150 : -1) - count);
  }
  measure() {
    return this.layer.markers(this.view);
  }
  scale() {
    let {
      scaleX,
      scaleY
    } = this.view;
    (scaleX != this.scaleX || scaleY != this.scaleY) && (this.scaleX = scaleX, this.scaleY = scaleY, this.dom.style.transform = `scale(${1 / scaleX}, ${1 / scaleY})`);
  }
  draw(drawn) {
    if (drawn.length != this.drawn.length || drawn.some((item, index) => !fn_ta(item, this.drawn[index]))) {
      let firstChild = this.dom.firstChild,
        count = 0;
      for (let item of drawn) item.update && firstChild && item.constructor && this.drawn[count].constructor && item.update(firstChild, this.drawn[count]) ? (firstChild = firstChild.nextSibling, count++) : this.dom.insertBefore(item.draw(), firstChild);
      for (; firstChild;) {
        let nextSibling = firstChild.nextSibling;
        firstChild.remove(), firstChild = nextSibling;
      }
      this.drawn = drawn, const_x.webkit && (this.dom.style.display = this.dom.firstChild ? "" : "none");
    }
  }
  destroy() {
    this.layer.destroy && this.layer.destroy(this.dom, this.view), this.dom.remove();
  }
}

const const_Ze = Class_y.define();

function fn_go2(arg) {
  return [Class_ut.define(arg2 => new Class_ea(arg2, arg)), const_Ze.of(arg)];
}

const const_Cs = !const_x.ios;

const const_oe = Class_y.define({
  combine(arg) {
    return fn_mr(arg, {
      cursorBlinkRate: 1200,
      drawRangeCursor: !0,
      iosSelectionHandles: !0
    }, {
      cursorBlinkRate: (arg2, arg3) => Math.min(arg2, arg3),
      drawRangeCursor: (arg2, arg3) => arg2 || arg3
    });
  }
});

export function fn_Ga(arg = {}) {
  return [const_oe.of(arg), const_ia, const_sa, const_ra, const_Vr.of(!0)];
}

function fn_mo(arg) {
  return arg.startState.facet(const_oe) != arg.state.facet(const_oe);
}

const const_ia = fn_go2({
  above: !0,
  markers(arg) {
    let {
        state
      } = arg,
      value = state.facet(const_oe),
      list = [];
    for (let range of state.selection.ranges) {
      let value2 = range == state.selection.main;
      if (range.empty || value.drawRangeCursor && !(value2 && const_x.ios && value.iosSelectionHandles)) {
        let value3 = value2 ? "cm-cursor cm-cursor-primary" : "cm-cursor cm-cursor-secondary",
          value4 = range.empty ? range : Class_w.cursor(range.head, range.assoc);
        for (let item of Class_Nt.forRange(arg, value3, value4)) list.push(item);
      }
    }
    return list;
  },
  update(arg, arg2) {
    arg.transactions.some(transaction => transaction.selection) && (arg2.style.animationName = arg2.style.animationName == "cm-blink" ? "cm-blink2" : "cm-blink");
    let value = fn_mo(arg);
    return value && fn_zn2(arg.state, arg2), arg.docChanged || arg.selectionSet || value;
  },
  mount(arg, arg2) {
    fn_zn2(arg2.state, arg);
  },
  class: "cm-cursorLayer"
});

function fn_zn2(arg, arg2) {
  arg2.style.animationDuration = arg.facet(const_oe).cursorBlinkRate + "ms";
}

const const_sa = fn_go2({
  above: !1,
  markers(arg) {
    let list = [],
      {
        main,
        ranges
      } = arg.state.selection;
    for (let range of ranges) if (!range.empty && (const_Cs || range != main)) for (let item of Class_Nt.forRange(arg, "cm-selectionBackground", range)) list.push(item);
    if (const_x.ios && !main.empty && arg.state.facet(const_oe).iosSelectionHandles) {
      for (let item of Class_Nt.forRange(arg, "cm-selectionHandle cm-selectionHandle-start", Class_w.cursor(main.from, 1))) list.push(item);
      for (let item of Class_Nt.forRange(arg, "cm-selectionHandle cm-selectionHandle-end", Class_w.cursor(main.to, 1))) list.push(item);
    }
    return list;
  },
  update(arg, arg2) {
    return arg.docChanged || arg.selectionSet || arg.viewportChanged || fn_mo(arg);
  },
  class: "cm-selectionLayer"
});

const const_na = const_x.gecko && const_x.gecko_version == 153 ? "#ffffff01" : "transparent";

const const_ra = const_mi.highest(const_selectPointer2.theme({
  ".cm-line": {
    ...(const_Cs ? {
      "& ::selection, &::selection": {
        backgroundColor: `${const_na} !important`
      }
    } : {}),
    caretColor: "transparent !important"
  },
  ".cm-content": {
    caretColor: "transparent !important",
    "& :focus": {
      caretColor: "initial !important",
      ...(const_Cs ? {
        "&::selection, & ::selection": {
          backgroundColor: "Highlight !important"
        }
      } : {})
    }
  }
}));

export function fn_Ua() {
  return const_la;
}

const const_oa = Class_W2.line({
  class: "cm-activeLine"
});

const const_la = Class_ut.fromClass(class {
  constructor(arg) {
    this.decorations = this.getDeco(arg);
  }
  update(arg) {
    (arg.docChanged || arg.selectionSet) && (this.decorations = this.getDeco(arg.view));
  }
  getDeco(arg) {
    let from = -1,
      list = [];
    for (let range of arg.state.selection.ranges) {
      let value = arg.lineBlockAt(range.head);
      value.from > from && (list.push(const_oa.range(value.from)), from = value.from);
    }
    return Class_W2.set(list);
  }
}, {
  decorations: arg => arg.decorations
});

class Class_Pt extends Class_Wt {
  compare(arg) {
    return this == arg || this.constructor == arg.constructor && this.eq(arg);
  }
  eq(arg) {
    return !1;
  }
  destroy(arg) {}
}

Class_Pt.prototype.elementClass = "", Class_Pt.prototype.toDOM = void 0, Class_Pt.prototype.mapMode = const_Z.TrackBefore, Class_Pt.prototype.startSide = Class_Pt.prototype.endSide = -1, Class_Pt.prototype.point = !0;

const const__e = Class_y.define();

const const_ha = Class_y.define();

const const_ti = Class_y.define();

const const_Kn = Class_y.define({
  combine: arg => arg.some(item => item)
});

function fn_aa(arg) {
  return [const_fa];
}

const const_fa = Class_ut.fromClass(class {
  constructor(view) {
    this.view = view, this.domAfter = null, this.prevViewport = view.viewport, this.dom = document.createElement("div"), this.dom.className = "cm-gutters cm-gutters-before", this.dom.setAttribute("aria-hidden", "true"), this.dom.style.minHeight = this.view.contentHeight / this.view.scaleY + "px", this.gutters = view.state.facet(const_ti).map(item => new Class_Sn2(view, item)), this.fixed = !view.state.facet(const_Kn);
    for (let gutter of this.gutters) gutter.config.side == "after" ? this.getDOMAfter().appendChild(gutter.dom) : this.dom.appendChild(gutter.dom);
    this.fixed && (this.dom.style.position = "sticky"), this.syncGutters(!1), view.scrollDOM.insertBefore(this.dom, view.contentDOM);
  }
  getDOMAfter() {
    return this.domAfter || (this.domAfter = document.createElement("div"), this.domAfter.className = "cm-gutters cm-gutters-after", this.domAfter.setAttribute("aria-hidden", "true"), this.domAfter.style.minHeight = this.view.contentHeight / this.view.scaleY + "px", this.domAfter.style.position = this.fixed ? "sticky" : "", this.view.scrollDOM.appendChild(this.domAfter)), this.domAfter;
  }
  update(arg) {
    if (this.updateGutters(arg)) {
      let prevViewport = this.prevViewport,
        viewport = arg.view.viewport,
        value = Math.min(prevViewport.to, viewport.to) - Math.max(prevViewport.from, viewport.from);
      this.syncGutters(value < (viewport.to - viewport.from) * .8);
    }
    if (arg.geometryChanged) {
      let minHeight = this.view.contentHeight / this.view.scaleY + "px";
      this.dom.style.minHeight = minHeight, this.domAfter && (this.domAfter.style.minHeight = minHeight);
    }
    this.view.state.facet(const_Kn) != !this.fixed && (this.fixed = !this.fixed, this.dom.style.position = this.fixed ? "sticky" : "", this.domAfter && (this.domAfter.style.position = this.fixed ? "sticky" : "")), this.prevViewport = arg.view.viewport;
  }
  syncGutters(arg) {
    let nextSibling = this.dom.nextSibling;
    arg && (this.dom.remove(), this.domAfter && this.domAfter.remove());
    let value = Class_T.iter(this.view.state.facet(const__e), this.view.viewport.from),
      list = [],
      value2 = this.gutters.map(gutter => new Class_ca(gutter, this.view.viewport, -this.view.documentPadding.top));
    for (let viewportLineBlock of this.view.viewportLineBlocks) if (list.length && (list = []), Array.isArray(viewportLineBlock.type)) {
      let value3 = !0;
      for (let item of viewportLineBlock.type) if (item.type == const_q.Text && value3) {
        fn_As2(value, list, item.from);
        for (let item2 of value2) item2.line(this.view, item, list);
        value3 = !1;
      } else if (item.widget) for (let item2 of value2) item2.widget(this.view, item);
    } else if (viewportLineBlock.type == const_q.Text) {
      fn_As2(value, list, viewportLineBlock.from);
      for (let item of value2) item.line(this.view, viewportLineBlock, list);
    } else if (viewportLineBlock.widget) for (let item of value2) item.widget(this.view, viewportLineBlock);
    for (let item of value2) item.finish();
    arg && (this.view.scrollDOM.insertBefore(this.dom, nextSibling), this.domAfter && this.view.scrollDOM.appendChild(this.domAfter));
  }
  updateGutters(arg) {
    let value = arg.startState.facet(const_ti),
      value2 = arg.state.facet(const_ti),
      value3 = arg.docChanged || arg.heightChanged || arg.viewportChanged || !Class_T.eq(arg.startState.facet(const__e), arg.state.facet(const__e), arg.view.viewport.from, arg.view.viewport.to);
    if (value == value2) for (let gutter of this.gutters) gutter.update(arg) && (value3 = !0);else {
      value3 = !0;
      let gutters = [];
      for (let item of value2) {
        let value4 = value.indexOf(item);
        value4 < 0 ? gutters.push(new Class_Sn2(this.view, item)) : (this.gutters[value4].update(arg), gutters.push(this.gutters[value4]));
      }
      for (let gutter of this.gutters) gutter.dom.remove(), gutters.indexOf(gutter) < 0 && gutter.destroy();
      for (let gutter of gutters) gutter.config.side == "after" ? this.getDOMAfter().appendChild(gutter.dom) : this.dom.appendChild(gutter.dom);
      this.gutters = gutters;
    }
    return value3;
  }
  destroy() {
    for (let gutter of this.gutters) gutter.destroy();
    this.dom.remove(), this.domAfter && this.domAfter.remove();
  }
}, {
  provide: arg => const_selectPointer2.scrollMargins.of(arg2 => {
    let value = arg2.plugin(arg);
    if (!value || value.gutters.length == 0 || !value.fixed) return null;
    let right = value.dom.offsetWidth * arg2.scaleX,
      right2 = value.domAfter ? value.domAfter.offsetWidth * arg2.scaleX : 0;
    return arg2.textDirection == const_E.LTR ? {
      left: right,
      right: right2
    } : {
      right,
      left: right2
    };
  })
});

function fn_qn(arg) {
  return Array.isArray(arg) ? arg : [arg];
}

function fn_As2(arg, arg2, arg3) {
  for (; arg.value && arg.from <= arg3;) arg.from == arg3 && arg2.push(arg.value), arg.next();
}

class Class_ca {
  constructor(gutter, arg, height) {
    this.gutter = gutter, this.height = height, this.i = 0, this.cursor = Class_T.iter(gutter.markers, arg.from);
  }
  addElement(arg, arg2, arg3) {
    let {
        gutter
      } = this,
      value = (arg2.top - this.height) / arg.scaleY,
      value2 = arg2.height / arg.scaleY;
    if (this.i == gutter.elements.length) {
      let value3 = new Class_bo(arg, value2, value, arg3);
      gutter.elements.push(value3), gutter.dom.appendChild(value3.dom);
    } else gutter.elements[this.i].update(arg, value2, value, arg3);
    this.height = arg2.bottom, this.i++;
  }
  line(arg, arg2, arg3) {
    let list = [];
    fn_As2(this.cursor, list, arg2.from), arg3.length && (list = list.concat(arg3));
    let value = this.gutter.config.lineMarker(arg, arg2, list);
    value && list.unshift(value);
    let gutter = this.gutter;
    list.length == 0 && !gutter.config.renderEmptyElements || this.addElement(arg, arg2, list);
  }
  widget(arg, arg2) {
    let value = this.gutter.config.widgetMarker(arg, arg2.widget, arg2),
      value2 = value ? [value] : null;
    for (let item of arg.state.facet(const_ha)) {
      let value3 = item(arg, arg2.widget, arg2);
      value3 && (value2 || (value2 = [])).push(value3);
    }
    value2 && this.addElement(arg, arg2, value2);
  }
  finish() {
    let gutter = this.gutter;
    for (; gutter.elements.length > this.i;) {
      let value = gutter.elements.pop();
      gutter.dom.removeChild(value.dom), value.destroy();
    }
  }
}

class Class_Sn2 {
  constructor(view, config) {
    this.view = view, this.config = config, this.elements = [], this.spacer = null, this.dom = document.createElement("div"), this.dom.className = "cm-gutter" + (this.config.class ? " " + this.config.class : "");
    for (let value in config.domEventHandlers) this.dom.addEventListener(value, event => {
      let target = event.target,
        clientY;
      if (target != this.dom && this.dom.contains(target)) {
        for (; target.parentNode != this.dom;) target = target.parentNode;
        let boundingClientRect = target.getBoundingClientRect();
        clientY = (boundingClientRect.top + boundingClientRect.bottom) / 2;
      } else clientY = event.clientY;
      let value2 = view.lineBlockAtHeight(clientY - view.documentTop);
      config.domEventHandlers[value](view, value2, event) && event.preventDefault();
    });
    this.markers = fn_qn(config.markers(view)), config.initialSpacer && (this.spacer = new Class_bo(view, 0, 0, [config.initialSpacer(view)]), this.dom.appendChild(this.spacer.dom), this.spacer.dom.style.cssText += "visibility: hidden; pointer-events: none");
  }
  update(arg) {
    let markers = this.markers;
    if (this.markers = fn_qn(this.config.markers(arg.view)), this.spacer && this.config.updateSpacer) {
      let value = this.config.updateSpacer(this.spacer.markers[0], arg);
      value != this.spacer.markers[0] && this.spacer.update(arg.view, 0, 0, [value]);
    }
    let viewport = arg.view.viewport;
    return !Class_T.eq(this.markers, markers, viewport.from, viewport.to) || (this.config.lineMarkerChange ? this.config.lineMarkerChange(arg) : !1);
  }
  destroy() {
    for (let element of this.elements) element.destroy();
  }
}

class Class_bo {
  constructor(arg, arg2, arg3, arg4) {
    this.height = -1, this.above = 0, this.markers = [], this.dom = document.createElement("div"), this.dom.className = "cm-gutterElement", this.update(arg, arg2, arg3, arg4);
  }
  update(arg, height, above, arg2) {
    this.height != height && (this.height = height, this.dom.style.height = height + "px"), this.above != above && (this.dom.style.marginTop = (this.above = above) ? above + "px" : ""), fn_ua2(this.markers, arg2) || this.setMarkers(arg, arg2);
  }
  setMarkers(arg, markers) {
    let className = "cm-gutterElement",
      firstChild = this.dom.firstChild;
    for (let count = 0, count2 = 0;;) {
      let length = count2,
        value = count < markers.length ? markers[count++] : null,
        value2 = !1;
      if (value) {
        let elementClass = value.elementClass;
        elementClass && (className += " " + elementClass);
        for (let value3 = count2; value3 < this.markers.length; value3++) if (this.markers[value3].compare(value)) {
          length = value3, value2 = !0;
          break;
        }
      } else length = this.markers.length;
      for (; count2 < length;) {
        let value3 = this.markers[count2++];
        if (value3.toDOM) {
          value3.destroy(firstChild);
          let nextSibling = firstChild.nextSibling;
          firstChild.remove(), firstChild = nextSibling;
        }
      }
      if (!value) break;
      value.toDOM && (value2 ? firstChild = firstChild.nextSibling : this.dom.insertBefore(value.toDOM(arg), firstChild)), value2 && count2++;
    }
    this.dom.className = className, this.markers = markers;
  }
  destroy() {
    this.setMarkers(null, []);
  }
}

function fn_ua2(arg, arg2) {
  if (arg.length != arg2.length) return !1;
  for (let count = 0; count < arg.length; count++) if (!arg[count].compare(arg2[count])) return !1;
  return !0;
}

const const_da = Class_y.define();

const const_pa = Class_y.define();

const const_Gt = Class_y.define({
  combine(arg) {
    return fn_mr(arg, {
      formatNumber: String,
      domEventHandlers: {}
    }, {
      domEventHandlers(arg2, arg3) {
        let value = Object.assign({}, arg2);
        for (let value2 in arg3) {
          let value3 = value[value2],
            value4 = arg3[value2];
          value[value2] = value3 ? (arg4, arg5, arg6) => value3(arg4, arg5, arg6) || value4(arg4, arg5, arg6) : value4;
        }
        return value;
      }
    });
  }
});

class Class_Hi2 extends Class_Pt {
  constructor(number) {
    super(), this.number = number;
  }
  eq(arg) {
    return this.number == arg.number;
  }
  toDOM() {
    return document.createTextNode(this.number);
  }
}

function fn_Fi(arg, arg2) {
  return arg.state.facet(const_Gt).formatNumber(arg2, arg.state);
}

const const_ga = const_ti.compute([const_Gt], arg => ({
  class: "cm-lineNumbers",
  renderEmptyElements: !1,
  markers(arg2) {
    return arg2.state.facet(const_da);
  },
  lineMarker(arg2, arg3, arg4) {
    return arg4.some(item => item.toDOM) ? null : new Class_Hi2(fn_Fi(arg2, arg2.state.doc.lineAt(arg3.from).number));
  },
  widgetMarker: (arg2, arg3, arg4) => {
    for (let item of arg2.state.facet(const_pa)) {
      let value = item(arg2, arg3, arg4);
      if (value) return value;
    }
    return null;
  },
  lineMarkerChange: arg2 => arg2.startState.facet(const_Gt) != arg2.state.facet(const_Gt),
  initialSpacer(arg2) {
    return new Class_Hi2(fn_Fi(arg2, fn_jn(arg2.state.doc.lines)));
  },
  updateSpacer(arg2, arg3) {
    let value = fn_Fi(arg3.view, fn_jn(arg3.view.state.doc.lines));
    return value == arg2.number ? arg2 : new Class_Hi2(value);
  },
  domEventHandlers: arg.facet(const_Gt).domEventHandlers,
  side: "before"
}));

export function fn_Ya(arg = {}) {
  return [const_Gt.of(arg), fn_aa(), const_ga];
}

function fn_jn(arg) {
  let count = 9;
  for (; count < arg;) count = count * 10 + 9;
  return count;
}

const const_ma = new class extends Class_Pt {
  constructor() {
    super(...arguments), this.elementClass = "cm-activeLineGutter";
  }
}();

const const_ba = const__e.compute(["selection"], arg => {
  let list = [],
    value = -1;
  for (let range of arg.selection.ranges) {
    let from = arg.doc.lineAt(range.head).from;
    from > value && (value = from, list.push(const_ma.range(from)));
  }
  return Class_T.of(list);
});

export function fn_Xa() {
  return const_ba;
}

var const_Vi;

export const const_Ut = new Class_A();

export function fn_wa(arg) {
  return Class_y.define({
    combine: arg ? arg2 => arg2.concat(arg) : void 0
  });
}

export const const_xa = new Class_A();

export class Class_nt2 {
  constructor(data, parser, arg = [], name = "") {
    this.data = data, this.name = name, Class_P.prototype.hasOwnProperty("tree") || Object.defineProperty(Class_P.prototype, "tree", {
      get() {
        return fn_Vt(this);
      }
    }), this.parser = parser, this.extension = [const_he2.of(this), Class_P.languageData.of((arg2, arg3, arg4) => {
      let value = fn_Gn2(arg2, arg3, arg4),
        value2 = value.type.prop(const_Ut);
      if (!value2) return [];
      let value3 = arg2.facet(value2),
        value4 = value.type.prop(const_xa);
      if (value4) {
        let value5 = value.resolve(arg3 - value.from, arg4);
        for (let item of value4) if (item.test(value5, arg2)) {
          let value6 = arg2.facet(item.facet);
          return item.type == "replace" ? value6 : value6.concat(value3);
        }
      }
      return value3;
    })].concat(arg);
  }
  isActiveAt(arg, arg2, arg3 = -1) {
    return fn_Gn2(arg, arg2, arg3).type.prop(const_Ut) == this.data;
  }
  findRegions(arg) {
    let value = arg.facet(const_he2);
    if (value?.data == this.data) return [{
      from: 0,
      to: arg.doc.length
    }];
    if (!value || !value.allowsNesting) return [];
    let list = [],
      fn = (arg2, from) => {
        if (arg2.prop(const_Ut) == this.data) {
          list.push({
            from,
            to: from + arg2.length
          });
          return;
        }
        let value2 = arg2.prop(Class_A.mounted);
        if (value2) {
          if (value2.tree.prop(const_Ut) == this.data) {
            if (value2.overlay) for (let item of value2.overlay) list.push({
              from: item.from + from,
              to: item.to + from
            });else list.push({
              from,
              to: from + arg2.length
            });
            return;
          } else if (value2.overlay) {
            let length = list.length;
            if (fn(value2.tree, value2.overlay[0].from + from), list.length > length) return;
          }
        }
        for (let count = 0; count < arg2.children.length; count++) {
          let value3 = arg2.children[count];
          value3 instanceof Class_j2 && fn(value3, arg2.positions[count] + from);
        }
      };
    return fn(fn_Vt(arg), 0), list;
  }
  get allowsNesting() {
    return !0;
  }
}

Class_nt2.setState = Class_H.define();

function fn_Gn2(arg, arg2, arg3) {
  let value = arg.facet(const_he2),
    topNode = fn_Vt(arg).topNode;
  if (!value || value.allowsNesting) for (let value2 = topNode; value2; value2 = value2.enter(arg2, arg3, const_w.ExcludeBuffers | const_w.EnterBracketed)) value2.type.isTop && (topNode = value2);
  return topNode;
}

export class Class_Ms extends Class_nt2 {
  constructor(arg, parser, arg2) {
    super(arg, parser, [], arg2), this.parser = parser;
  }
  static define(arg) {
    let value = fn_wa(arg.languageData);
    return new Class_Ms(value, arg.parser.configure({
      props: [const_Ut.add(arg2 => arg2.isTop ? value : void 0)]
    }), arg.name);
  }
  configure(arg, arg2) {
    return new Class_Ms(this.data, this.parser.configure(arg), arg2 || this.name);
  }
  get allowsNesting() {
    return this.parser.hasWrappers();
  }
}

export function fn_Vt(arg) {
  let value = arg.field(Class_nt2.state, !1);
  return value ? value.tree : Class_j2.empty;
}

class Class_ya {
  constructor(doc) {
    this.doc = doc, this.cursorPos = 0, this.string = "", this.cursor = doc.iter();
  }
  get length() {
    return this.doc.length;
  }
  syncTo(arg) {
    return this.string = this.cursor.next(arg - this.cursorPos).value, this.cursorPos = arg + this.string.length, this.cursorPos - this.string.length;
  }
  chunk(arg) {
    return this.syncTo(arg), this.string;
  }
  get lineChunks() {
    return !0;
  }
  read(arg, arg2) {
    let value = this.cursorPos - this.string.length;
    return arg < value || arg2 >= this.cursorPos ? this.doc.sliceString(arg, arg2) : this.string.slice(arg - value, arg2 - value);
  }
}

let const_de = null;

export class Class_pi {
  constructor(parser, state, fragments = [], tree, treeLen, viewport, skipped, scheduleOn) {
    this.parser = parser, this.state = state, this.fragments = fragments, this.tree = tree, this.treeLen = treeLen, this.viewport = viewport, this.skipped = skipped, this.scheduleOn = scheduleOn, this.parse = null, this.tempSkipped = [];
  }
  static create(arg, arg2, arg3) {
    return new Class_pi(arg, arg2, [], Class_j2.empty, 0, arg3, [], null);
  }
  startParse() {
    return this.parser.startParse(new Class_ya(this.state.doc), this.fragments);
  }
  work(arg, arg2) {
    return arg2 != null && arg2 >= this.state.doc.length && (arg2 = void 0), this.tree != Class_j2.empty && this.isDone(arg2 ?? this.state.doc.length) ? (this.takeTree(), !0) : this.withContext(() => {
      var stoppedAt;
      if (typeof arg == "number") {
        let value = Date.now() + arg;
        arg = () => Date.now() > value;
      }
      for (this.parse || (this.parse = this.startParse()), arg2 != null && (this.parse.stoppedAt == null || this.parse.stoppedAt > arg2) && arg2 < this.state.doc.length && this.parse.stopAt(arg2);;) {
        let tree = this.parse.advance();
        if (tree) if (this.fragments = this.withoutTempSkipped(Class_ae2.addTree(tree, this.fragments, this.parse.stoppedAt != null)), this.treeLen = (stoppedAt = this.parse.stoppedAt) !== null && stoppedAt !== void 0 ? stoppedAt : this.state.doc.length, this.tree = tree, this.parse = null, this.treeLen < (arg2 ?? this.state.doc.length)) this.parse = this.startParse();else return !0;
        if (arg()) return !1;
      }
    });
  }
  takeTree() {
    let parsedPos, tree;
    this.parse && (parsedPos = this.parse.parsedPos) >= this.treeLen && ((this.parse.stoppedAt == null || this.parse.stoppedAt > parsedPos) && this.parse.stopAt(parsedPos), this.withContext(() => {
      for (; !(tree = this.parse.advance()););
    }), this.treeLen = parsedPos, this.tree = tree, this.fragments = this.withoutTempSkipped(Class_ae2.addTree(this.tree, this.fragments, !0)), this.parse = null);
  }
  withContext(arg) {
    let value = const_de;
    const_de = this;
    try {
      return arg();
    } finally {
      const_de = value;
    }
  }
  withoutTempSkipped(arg) {
    for (let value; value = this.tempSkipped.pop();) arg = fn_Un(arg, value.from, value.to);
    return arg;
  }
  changes(arg, arg2) {
    let {
      fragments,
      tree,
      treeLen,
      viewport,
      skipped
    } = this;
    if (this.takeTree(), !arg.empty) {
      let list = [];
      if (arg.iterChangedRanges((fromA, toA, fromB, toB) => list.push({
        fromA,
        toA,
        fromB,
        toB
      })), fragments = Class_ae2.applyChanges(fragments, list), tree = Class_j2.empty, treeLen = 0, viewport = {
        from: arg.mapPos(viewport.from, -1),
        to: arg.mapPos(viewport.to, 1)
      }, this.skipped.length) {
        skipped = [];
        for (let item of this.skipped) {
          let from = arg.mapPos(item.from, 1),
            to = arg.mapPos(item.to, -1);
          from < to && skipped.push({
            from,
            to
          });
        }
      }
    }
    return new Class_pi(this.parser, arg2, fragments, tree, treeLen, viewport, skipped, this.scheduleOn);
  }
  updateViewport(viewport) {
    if (this.viewport.from == viewport.from && this.viewport.to == viewport.to) return !1;
    this.viewport = viewport;
    let length = this.skipped.length;
    for (let count = 0; count < this.skipped.length; count++) {
      let {
        from,
        to
      } = this.skipped[count];
      from < viewport.to && to > viewport.from && (this.fragments = fn_Un(this.fragments, from, to), this.skipped.splice(count--, 1));
    }
    return this.skipped.length >= length ? !1 : (this.reset(), !0);
  }
  reset() {
    this.parse && (this.takeTree(), this.parse = null);
  }
  skipUntilInView(from, to) {
    this.skipped.push({
      from,
      to
    });
  }
  static getSkippingParser(arg) {
    return new class extends Class_bt {
      createParse(arg2, arg3, arg4) {
        let from = arg4[0].from,
          parsedPos = arg4[arg4.length - 1].to;
        return {
          parsedPos: from,
          advance() {
            let value = const_de;
            if (value) {
              for (let item of arg4) value.tempSkipped.push(item);
              arg && (value.scheduleOn = value.scheduleOn ? Promise.all([value.scheduleOn, arg]) : arg);
            }
            return this.parsedPos = parsedPos, new Class_j2(Class_W.none, [], [], parsedPos - from);
          },
          stoppedAt: null,
          stopAt() {}
        };
      }
    }();
  }
  isDone(arg) {
    arg = Math.min(arg, this.state.doc.length);
    let fragments = this.fragments;
    return this.treeLen >= arg && fragments.length && fragments[0].from == 0 && fragments[0].to >= arg;
  }
  static get() {
    return const_de;
  }
}

function fn_Un(arg, fromA, toA) {
  return Class_ae2.applyChanges(arg, [{
    fromA,
    toA,
    fromB: fromA,
    toB: toA
  }]);
}

class Class_le {
  constructor(context) {
    this.context = context, this.tree = context.tree;
  }
  apply(arg) {
    if (!arg.docChanged && this.tree == this.context.tree) return this;
    let value = this.context.changes(arg.changes, arg.state),
      value2 = this.context.treeLen == arg.startState.doc.length ? void 0 : Math.max(arg.changes.mapPos(this.context.treeLen), value.viewport.to);
    return value.work(20, value2) || value.takeTree(), new Class_le(value);
  }
  static init(arg) {
    let to = Math.min(3e3, arg.doc.length),
      value = Class_pi.create(arg.facet(const_he2).parser, arg, {
        from: 0,
        to
      });
    return value.work(20, to) || value.takeTree(), new Class_le(value);
  }
}

Class_nt2.state = Class_zt.define({
  create: Class_le.init,
  update(arg, arg2) {
    for (let effect of arg2.effects) if (effect.is(Class_nt2.setState)) return effect.value;
    return arg2.startState.facet(const_he2) != arg2.state.facet(const_he2) ? Class_le.init(arg2.state) : arg.apply(arg2);
  }
});

let fn_wo2 = arg => {
  let value = setTimeout(() => arg(), 500);
  return () => clearTimeout(value);
};

typeof requestIdleCallback < "u" && (fn_wo2 = arg => {
  let value = -1,
    value2 = setTimeout(() => {
      value = requestIdleCallback(arg, {
        timeout: 400
      });
    }, 100);
  return () => value < 0 ? clearTimeout(value2) : cancelIdleCallback(value);
});

const const_zi2 = typeof navigator < "u" && !((const_Vi = navigator.scheduling) === null || const_Vi === void 0) && const_Vi.isInputPending ? () => navigator.scheduling.isInputPending() : null;

const const_ka = Class_ut.fromClass(class {
  constructor(view) {
    this.view = view, this.working = null, this.workScheduled = 0, this.chunkEnd = -1, this.chunkBudget = -1, this.work = this.work.bind(this), this.scheduleWork();
  }
  update(arg) {
    let context = this.view.state.field(Class_nt2.state).context;
    (context.updateViewport(arg.view.viewport) || this.view.viewport.to > context.treeLen) && this.scheduleWork(), (arg.docChanged || arg.selectionSet) && (this.view.hasFocus && (this.chunkBudget += 50), this.scheduleWork()), this.checkAsyncSchedule(context);
  }
  scheduleWork() {
    if (this.working) return;
    let {
        state
      } = this.view,
      value = state.field(Class_nt2.state);
    (value.tree != value.context.tree || !value.context.isDone(state.doc.length)) && (this.working = fn_wo2(this.work));
  }
  work(arg) {
    this.working = null;
    let value = Date.now();
    if (this.chunkEnd < value && (this.chunkEnd < 0 || this.view.hasFocus) && (this.chunkEnd = value + 3e4, this.chunkBudget = 3e3), this.chunkBudget <= 0) return;
    let {
        state,
        viewport: {
          to
        }
      } = this.view,
      value2 = state.field(Class_nt2.state);
    if (value2.tree == value2.context.tree && value2.context.isDone(to + 1e5)) return;
    let value3 = Date.now() + Math.min(this.chunkBudget, 100, arg && !const_zi2 ? Math.max(25, arg.timeRemaining() - 5) : 1e9),
      value4 = value2.context.treeLen < to && state.doc.length > to + 1e3,
      value5 = value2.context.work(() => const_zi2 && const_zi2() || Date.now() > value3, to + (value4 ? 0 : 1e5));
    this.chunkBudget -= Date.now() - value, (value5 || this.chunkBudget <= 0) && (value2.context.takeTree(), this.view.dispatch({
      effects: Class_nt2.setState.of(new Class_le(value2.context))
    })), this.chunkBudget > 0 && !(value5 && !value4) && this.scheduleWork(), this.checkAsyncSchedule(value2.context);
  }
  checkAsyncSchedule(arg) {
    arg.scheduleOn && (this.workScheduled++, arg.scheduleOn.then(() => this.scheduleWork()).catch(error => fn_ct(this.view.state, error)).then(() => this.workScheduled--), arg.scheduleOn = null);
  }
  destroy() {
    this.working && this.working();
  }
  isWorking() {
    return !!(this.working || this.workScheduled > 0);
  }
}, {
  eventHandlers: {
    focus() {
      this.scheduleWork();
    }
  }
});

const const_he2 = Class_y.define({
  combine(arg) {
    return arg.length ? arg[0] : null;
  },
  enables: arg => [Class_nt2.state, const_ka, const_selectPointer2.contentAttributes.compute([arg], arg2 => {
    let value = arg2.facet(arg);
    return value && value.name ? {
      "data-language": value.name
    } : {};
  })]
});

export class Class_Qa2 {
  constructor(language, support = []) {
    this.language = language, this.support = support, this.extension = [language, support];
  }
}

export class Class_xo2 {
  constructor(name, alias, extensions, filename, loadFunc, support = void 0) {
    this.name = name, this.alias = alias, this.extensions = extensions, this.filename = filename, this.loadFunc = loadFunc, this.support = support, this.loading = null;
  }
  load() {
    return this.loading || (this.loading = this.loadFunc().then(support => this.support = support, result => {
      throw this.loading = null, result;
    }));
  }
  static of(arg) {
    let {
      load,
      support
    } = arg;
    if (!load) {
      if (!support) throw new RangeError("Must pass either 'load' or 'support' to LanguageDescription.of");
      load = () => Promise.resolve(support);
    }
    return new Class_xo2(arg.name, (arg.alias || []).concat(arg.name).map(item => item.toLowerCase()), arg.extensions || [], arg.filename, load, support);
  }
  static matchFilename(arg, arg2) {
    for (let item of arg) if (item.filename && item.filename.test(arg2)) return item;
    let value = /\.([^.]+)$/.exec(arg2);
    if (value) {
      for (let item of arg) if (item.extensions.indexOf(value[1]) > -1) return item;
    }
    return null;
  }
  static matchLanguageName(arg, lowerCase, arg2 = !0) {
    lowerCase = lowerCase.toLowerCase();
    for (let item of arg) if (item.alias.some(alia => alia == lowerCase)) return item;
    if (arg2) for (let item of arg) for (let alia of item.alias) {
      let value = lowerCase.indexOf(alia);
      if (value > -1 && (alia.length > 2 || !/\w/.test(lowerCase[value - 1]) && !/\w/.test(lowerCase[value + alia.length]))) return item;
    }
    return null;
  }
}

const const_Sa2 = Class_y.define();

export const const_yo = Class_y.define({
  combine: arg => {
    if (!arg.length) return "  ";
    let value = arg[0];
    if (!value || /\S/.test(value) || Array.from(value).some(item => item != value[0])) throw new Error("Invalid indent unit: " + JSON.stringify(arg[0]));
    return value;
  }
});

export function fn_va(arg) {
  let value = arg.facet(const_yo);
  return value.charCodeAt(0) == 9 ? arg.tabSize * value.length : value.length;
}

export function fn_Za(arg, arg2) {
  let value = "",
    tabSize = arg.tabSize,
    value2 = arg.facet(const_yo)[0];
  if (value2 == "	") {
    for (; arg2 >= tabSize;) value += "	", arg2 -= tabSize;
    value2 = " ";
  }
  for (let count = 0; count < arg2; count++) value += value2;
  return value;
}

export function fn__a(arg, arg2) {
  arg instanceof Class_P && (arg = new Class_ko2(arg));
  for (let item of arg.state.facet(const_Sa2)) {
    let value2 = item(arg, arg2);
    if (value2 !== void 0) return value2;
  }
  let value = fn_Vt(arg.state);
  return value.length >= arg2 ? fn_Aa2(arg, value, arg2) : null;
}

export class Class_ko2 {
  constructor(state, options = {}) {
    this.state = state, this.options = options, this.unit = fn_va(state);
  }
  lineAt(from, arg = 1) {
    let value = this.state.doc.lineAt(from),
      {
        simulateBreak,
        simulateDoubleBreak
      } = this.options;
    return simulateBreak != null && simulateBreak >= value.from && simulateBreak <= value.to ? simulateDoubleBreak && simulateBreak == from ? {
      text: "",
      from
    } : (arg < 0 ? simulateBreak < from : simulateBreak <= from) ? {
      text: value.text.slice(simulateBreak - value.from),
      from: simulateBreak
    } : {
      text: value.text.slice(0, simulateBreak - value.from),
      from: value.from
    } : value;
  }
  textAfterPos(arg, arg2 = 1) {
    if (this.options.simulateDoubleBreak && arg == this.options.simulateBreak) return "";
    let {
      text,
      from
    } = this.lineAt(arg, arg2);
    return text.slice(arg - from, Math.min(text.length, arg + 100 - from));
  }
  column(arg, arg2 = 1) {
    let {
        text,
        from
      } = this.lineAt(arg, arg2),
      value = this.countColumn(text, arg - from),
      value2 = this.options.overrideIndentation ? this.options.overrideIndentation(from) : -1;
    return value2 > -1 && (value += value2 - this.countColumn(text, text.search(/\S|$/))), value;
  }
  countColumn(arg, arg2 = arg.length) {
    return fn_rl(arg, this.state.tabSize, arg2);
  }
  lineIndent(arg, arg2 = 1) {
    let {
        text,
        from
      } = this.lineAt(arg, arg2),
      overrideIndentation = this.options.overrideIndentation;
    if (overrideIndentation) {
      let value = overrideIndentation(from);
      if (value > -1) return value;
    }
    return this.countColumn(text, text.search(/\S|$/));
  }
  get simulatedBreak() {
    return this.options.simulateBreak || null;
  }
}

export const const_Ca = new Class_A();

function fn_Aa2(arg, arg2, arg3) {
  let next = arg2.resolveStack(arg3),
    value = arg2.resolveInner(arg3, -1).resolve(arg3, 0).enterUnfinishedNodesBefore(arg3);
  if (value != next.node) {
    let list = [];
    for (let parent = value; parent && !(parent.from < next.node.from || parent.to > next.node.to || parent.from == next.node.from && parent.type == next.node.type); parent = parent.parent) list.push(parent);
    for (let value2 = list.length - 1; value2 >= 0; value2--) next = {
      node: list[value2],
      next
    };
  }
  return fn_So2(next, arg, arg3);
}

function fn_So2(arg, arg2, arg3) {
  for (let next = arg; next; next = next.next) {
    let value = fn_Ta2(next.node);
    if (value) return value(Class_qs.create(arg2, arg3, next));
  }
  return 0;
}

function fn_Ma(arg) {
  return arg.pos == arg.options.simulateBreak && arg.options.simulateDoubleBreak;
}

function fn_Ta2(arg) {
  let value = arg.type.prop(const_Ca);
  if (value) return value;
  let firstChild = arg.firstChild,
    value2;
  if (firstChild && (value2 = firstChild.type.prop(Class_A.closedBy))) {
    let lastChild = arg.lastChild,
      value3 = lastChild && value2.indexOf(lastChild.name) > -1;
    return arg2 => fn_vo2(arg2, !0, 1, void 0, value3 && !fn_Ma(arg2) ? lastChild.from : void 0);
  }
  return arg.parent == null ? fn_Da : null;
}

function fn_Da() {
  return 0;
}

class Class_qs extends Class_ko2 {
  constructor(base, pos, context) {
    super(base.state, base.options), this.base = base, this.pos = pos, this.context = context;
  }
  get node() {
    return this.context.node;
  }
  static create(arg, arg2, arg3) {
    return new Class_qs(arg, arg2, arg3);
  }
  get textAfter() {
    return this.textAfterPos(this.pos);
  }
  get baseIndent() {
    return this.baseIndentFor(this.node);
  }
  baseIndentFor(arg) {
    let value = this.state.doc.lineAt(arg.from);
    for (;;) {
      let parent = arg.resolve(value.from);
      for (; parent.parent && parent.parent.from == parent.from;) parent = parent.parent;
      if (fn_Oa(parent, arg)) break;
      value = this.state.doc.lineAt(parent.from);
    }
    return this.lineIndent(value.from);
  }
  continue() {
    return fn_So2(this.context.next, this.base, this.pos);
  }
}

function fn_Oa(arg, arg2) {
  for (let parent = arg2; parent; parent = parent.parent) if (arg == parent) return !0;
  return !1;
}

function fn_Pa(arg) {
  let node = arg.node,
    value = node.childAfter(node.from),
    lastChild = node.lastChild;
  if (!value) return null;
  let simulateBreak = arg.options.simulateBreak,
    value2 = arg.state.doc.lineAt(value.from),
    value3 = simulateBreak == null || simulateBreak <= value2.from ? value2.to : Math.min(value2.to, simulateBreak);
  for (let to = value.to;;) {
    let value4 = node.childAfter(to);
    if (!value4 || value4 == lastChild) return null;
    if (!value4.type.isSkipped) {
      if (value4.from >= value3) return null;
      let length = /^ */.exec(value2.text.slice(value.to - value2.from))[0].length;
      return {
        from: value.from,
        to: value.to + length
      };
    }
    to = value4.to;
  }
}

export function fn_tf({
  closing,
  align = !0,
  units = 1
}) {
  return arg => fn_vo2(arg, align, units, closing);
}

function fn_vo2(arg, arg2, arg3, arg4, arg5) {
  let textAfter = arg.textAfter,
    length = textAfter.match(/^\s*/)[0].length,
    value = arg4 && textAfter.slice(length, length + arg4.length) == arg4 || arg5 == arg.pos + length,
    value2 = arg2 ? fn_Pa(arg) : null;
  return value2 ? value ? arg.column(value2.from) : arg.column(value2.to) : arg.baseIndent + (value ? 0 : arg.unit * arg3);
}

export const fn_ef = arg => arg.baseIndent;

export function fn_sf({
  except,
  units = 1
} = {}) {
  return arg => {
    let value = except && except.test(arg.textAfter);
    return arg.baseIndent + (value ? 0 : units * arg.unit);
  };
}

export const const_nf = Class_y.define();

export const const_rf = new Class_A();

export function fn_of(arg) {
  let firstChild = arg.firstChild,
    lastChild = arg.lastChild;
  return firstChild && firstChild.to < lastChild.from ? {
    from: firstChild.to,
    to: lastChild.type.isError ? arg.to : lastChild.from
  } : null;
}

export class Class_Ci {
  constructor(specs, arg) {
    this.specs = specs;
    let value;
    function fn(arg2) {
      let value2 = Class_Tt.newName();
      return (value || (value = Object.create(null)))["." + value2] = arg2, value2;
    }
    const all = typeof arg.all == "string" ? arg.all : arg.all ? fn(arg.all) : void 0,
      scope = arg.scope;
    this.scope = scope instanceof Class_nt2 ? arg2 => arg2.prop(const_Ut) == scope.data : scope ? arg2 => arg2 == scope : void 0, this.style = tagHighlighter(specs.map(spec => ({
      tag: spec.tag,
      class: spec.class || fn(Object.assign({}, spec, {
        tag: null
      }))
    })), {
      all
    }).style, this.module = value ? new Class_Tt(value) : null, this.themeType = arg.themeType;
  }
  static define(arg, arg2) {
    return new Class_Ci(arg, arg2 || {});
  }
}

const const_Ts2 = Class_y.define();

const const_Ra2 = Class_y.define({
  combine(arg) {
    return arg.length ? [arg[0]] : null;
  }
});

function fn_Ki(arg) {
  let value = arg.facet(const_Ts2);
  return value.length ? value : arg.facet(const_Ra2);
}

export function fn_lf(arg, arg2) {
  let list = [const_La2],
    themeType;
  return arg instanceof Class_Ci && (arg.module && list.push(const_selectPointer2.styleModule.of(arg.module)), themeType = arg.themeType), themeType ? list.push(const_Ts2.computeN([const_selectPointer2.darkTheme], arg3 => arg3.facet(const_selectPointer2.darkTheme) == (themeType == "dark") ? [arg] : [])) : list.push(const_Ts2.of(arg)), list;
}

class Class_Ba {
  constructor(arg) {
    this.markCache = Object.create(null), this.tree = fn_Vt(arg.state), this.decorations = this.buildDeco(arg, fn_Ki(arg.state)), this.decoratedTo = arg.viewport.to;
  }
  update(arg) {
    let tree = fn_Vt(arg.state),
      value = fn_Ki(arg.state),
      value2 = value != fn_Ki(arg.startState),
      {
        viewport
      } = arg.view,
      decoratedTo = arg.changes.mapPos(this.decoratedTo, 1);
    tree.length < viewport.to && !value2 && tree.type == this.tree.type && decoratedTo >= viewport.to ? (this.decorations = this.decorations.map(arg.changes), this.decoratedTo = decoratedTo) : (tree != this.tree || arg.viewportChanged || value2) && (this.tree = tree, this.decorations = this.buildDeco(arg.view, value), this.decoratedTo = viewport.to);
  }
  buildDeco(arg, arg2) {
    if (!arg2 || !this.tree.length) return Class_W2.none;
    let value = new Class_Jt();
    for (let {
      from,
      to
    } of arg.visibleRanges) highlightTree(this.tree, arg2, (arg3, arg4, arg5) => {
      value.add(arg3, arg4, this.markCache[arg5] || (this.markCache[arg5] = Class_W2.mark({
        class: arg5
      })));
    }, from, to);
    return value.finish();
  }
}

const const_La2 = const_mi.high(Class_ut.fromClass(Class_Ba, {
  decorations: arg => arg.decorations
}));

tags.meta, tags.link, tags.heading, tags.emphasis, tags.strong, tags.strikethrough, tags.keyword, tags.atom, tags.bool, tags.url, tags.contentSeparator, tags.labelName, tags.literal, tags.inserted, tags.string, tags.deleted, tags.regexp, tags.escape, tags.string, tags.variableName, tags.variableName, tags.typeName, tags.namespace, tags.className, tags.variableName, tags.macroName, tags.propertyName, tags.comment, tags.invalid;

const const_Ea = 1e4;

const const_Ia2 = "()[]{}";

export const const_Na2 = new Class_A();

function fn_Ds(arg, arg2, arg3) {
  let value = arg.prop(arg2 < 0 ? Class_A.openedBy : Class_A.closedBy);
  if (value) return value;
  if (arg.name.length == 1) {
    let value2 = arg3.indexOf(arg.name);
    if (value2 > -1 && value2 % 2 == (arg2 < 0 ? 1 : 0)) return [arg3[value2 + arg2]];
  }
  return null;
}

function fn_Os(arg) {
  let value = arg.type.prop(const_Na2);
  return value ? value(arg.node) : arg;
}

export function fn_hf(arg, arg2, arg3, arg4 = {}) {
  let maxScanDistance = arg4.maxScanDistance || const_Ea,
    brackets = arg4.brackets || const_Ia2,
    value = fn_Vt(arg),
    value2 = value.resolveInner(arg2, arg3);
  for (let parent = value2; parent; parent = parent.parent) {
    let value3 = fn_Ds(parent.type, arg3, brackets);
    if (value3 && parent.from < parent.to) {
      let value4 = fn_Os(parent);
      if (value4 && (arg3 > 0 ? arg2 >= value4.from && arg2 < value4.to : arg2 > value4.from && arg2 <= value4.to)) return fn_Wa2(arg, arg2, arg3, parent, value4, value3, brackets);
    }
  }
  return fn_Ha(arg, arg2, arg3, value, value2.type, maxScanDistance, brackets);
}

function fn_Wa2(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
  let parent = arg4.parent,
    start = {
      from: arg5.from,
      to: arg5.to
    },
    count = 0,
    value = parent?.cursor();
  if (value && (arg3 < 0 ? value.childBefore(arg4.from) : value.childAfter(arg4.to))) do if (arg3 < 0 ? value.to <= arg4.from : value.from >= arg4.to) {
    if (count == 0 && arg6.indexOf(value.type.name) > -1 && value.from < value.to) {
      let value2 = fn_Os(value);
      return {
        start,
        end: value2 ? {
          from: value2.from,
          to: value2.to
        } : void 0,
        matched: !0
      };
    } else if (fn_Ds(value.type, arg3, arg7)) count++;else if (fn_Ds(value.type, -arg3, arg7)) {
      if (count == 0) {
        let value2 = fn_Os(value);
        return {
          start,
          end: value2 && value2.from < value2.to ? {
            from: value2.from,
            to: value2.to
          } : void 0,
          matched: !1
        };
      }
      count--;
    }
  } while (arg3 < 0 ? value.prevSibling() : value.nextSibling());
  return {
    start,
    matched: !1
  };
}

function fn_Ha(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
  if (arg3 < 0 ? !arg2 : arg2 == arg.doc.length) return null;
  let value = arg3 < 0 ? arg.sliceDoc(arg2 - 1, arg2) : arg.sliceDoc(arg2, arg2 + 1),
    value2 = arg7.indexOf(value);
  if (value2 < 0 || value2 % 2 == 0 != arg3 > 0) return null;
  let start = {
      from: arg3 < 0 ? arg2 - 1 : arg2,
      to: arg3 > 0 ? arg2 + 1 : arg2
    },
    value3 = arg.doc.iterRange(arg2, arg3 > 0 ? arg.doc.length : 0),
    count = 0;
  for (let length = 0; !value3.next().done && length <= arg6;) {
    let value4 = value3.value;
    arg3 < 0 && (length += value4.length);
    let value5 = arg2 + length * arg3;
    for (let value6 = arg3 > 0 ? 0 : value4.length - 1, value7 = arg3 > 0 ? value4.length : -1; value6 != value7; value6 += arg3) {
      let value8 = arg7.indexOf(value4[value6]);
      if (!(value8 < 0 || arg4.resolveInner(value5 + value6, 1).type != arg5)) if (value8 % 2 == 0 == arg3 > 0) count++;else {
        if (count == 1) return {
          start,
          end: {
            from: value5 + value6,
            to: value5 + value6 + 1
          },
          matched: value8 >> 1 == value2 >> 1
        };
        count--;
      }
    }
    arg3 > 0 && (length += value4.length);
  }
  return value3.done ? {
    start,
    matched: !1
  } : null;
}

const const_Fa2 = Object.create(null);

const const_Yn = [Class_W.none];

const const_Xn = [];

const const_Jn = Object.create(null);

const const_Va = Object.create(null);

for (let [item, item2] of [["variable", "variableName"], ["variable-2", "variableName.special"], ["string-2", "string.special"], ["def", "variableName.definition"], ["tag", "tagName"], ["attribute", "attributeName"], ["type", "typeName"], ["builtin", "variableName.standard"], ["qualifier", "modifier"], ["error", "invalid"], ["header", "heading"], ["property", "propertyName"]]) const_Va[item] = fn_za2(const_Fa2, item2);

function fn_qi(arg, arg2) {
  const_Xn.indexOf(arg) > -1 || (const_Xn.push(arg), console.warn(arg2));
}

function fn_za2(arg, arg2) {
  let list = [];
  for (let item of arg2.split(" ")) {
    let list2 = [];
    for (let item2 of item.split(".")) {
      let value4 = arg[item2] || tags[item2];
      value4 ? typeof value4 == "function" ? list2.length ? list2 = list2.map(value4) : fn_qi(item2, `Modifier ${item2} used at start of tag`) : list2.length ? fn_qi(item2, `Tag ${item2} used as modifier`) : list2 = Array.isArray(value4) ? value4 : [value4] : fn_qi(item2, `Unknown highlighting tag ${item2}`);
    }
    for (let item2 of list2) list.push(item2);
  }
  if (!list.length) return 0;
  let name = arg2.replace(/ /g, "_"),
    value = name + " " + list.map(item => item.id),
    value2 = const_Jn[value];
  if (value2) return value2.id;
  let value3 = const_Jn[value] = Class_W.define({
    id: const_Yn.length,
    name,
    props: [styleTags({
      [name]: list
    })]
  });
  return const_Yn.push(value3), value3.id;
}

const_E.RTL, const_E.LTR;
