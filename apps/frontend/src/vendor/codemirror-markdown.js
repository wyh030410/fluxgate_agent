import { Class_A, Class_Fe, Class_W, Class_bt, Class_j, Tag2, const_w, fn_xt, styleTags, tags } from "@/vendor/lezer-common.js";
import { Class_P, Class_Qa2, Class_nt2, Class_pi, Class_w, Class_xo2, const_Ca, const_Ut as const_Ut2, const_Yh, const_mi, const_nf, const_rf, const_selectPointer2, const_yo, fn_Vt, fn_rl, fn_wa } from "@/vendor/codemirror-python-core.js";
import { Class_te } from "@/vendor/codemirror-autocomplete.js";
import { fn_Ct, fn__t } from "@/vendor/codemirror-html.js";

class Class__ {
  static create(arg, arg2, arg3, arg4, arg5) {
    let value = arg4 + (arg4 << 8) + arg + (arg2 << 4) | 0;
    return new Class__(arg, arg2, arg3, value, arg5, [], []);
  }
  constructor(type, value, from, hash, end, children, positions) {
    this.type = type, this.value = value, this.from = from, this.hash = hash, this.end = end, this.children = children, this.positions = positions, this.blankFirstLine = !1, this.hashProp = [[Class_A.contextHash, hash]];
  }
  addChild(arg, arg2) {
    arg.prop(Class_A.contextHash) != this.hash && (arg = new Class_j(arg.type, arg.children, arg.positions, arg.length, this.hashProp)), this.children.push(arg), this.positions.push(arg2);
  }
  toTree(arg, arg2 = this.end) {
    let value = this.children.length - 1;
    return value >= 0 && (arg2 = Math.max(arg2, this.positions[value] + this.children[value].length + this.from)), new Class_j(arg.types[this.type], this.children, this.positions, arg2 - this.from).balance({
      makeTree: (arg3, arg4, arg5) => new Class_j(Class_W.none, arg3, arg4, arg5, this.hashProp)
    });
  }
}

var const_u;

(function (arg) {
  arg[arg.Document = 1] = "Document", arg[arg.CodeBlock = 2] = "CodeBlock", arg[arg.FencedCode = 3] = "FencedCode", arg[arg.Blockquote = 4] = "Blockquote", arg[arg.HorizontalRule = 5] = "HorizontalRule", arg[arg.BulletList = 6] = "BulletList", arg[arg.OrderedList = 7] = "OrderedList", arg[arg.ListItem = 8] = "ListItem", arg[arg.ATXHeading1 = 9] = "ATXHeading1", arg[arg.ATXHeading2 = 10] = "ATXHeading2", arg[arg.ATXHeading3 = 11] = "ATXHeading3", arg[arg.ATXHeading4 = 12] = "ATXHeading4", arg[arg.ATXHeading5 = 13] = "ATXHeading5", arg[arg.ATXHeading6 = 14] = "ATXHeading6", arg[arg.SetextHeading1 = 15] = "SetextHeading1", arg[arg.SetextHeading2 = 16] = "SetextHeading2", arg[arg.HTMLBlock = 17] = "HTMLBlock", arg[arg.LinkReference = 18] = "LinkReference", arg[arg.Paragraph = 19] = "Paragraph", arg[arg.CommentBlock = 20] = "CommentBlock", arg[arg.ProcessingInstructionBlock = 21] = "ProcessingInstructionBlock", arg[arg.Escape = 22] = "Escape", arg[arg.Entity = 23] = "Entity", arg[arg.HardBreak = 24] = "HardBreak", arg[arg.Emphasis = 25] = "Emphasis", arg[arg.StrongEmphasis = 26] = "StrongEmphasis", arg[arg.Link = 27] = "Link", arg[arg.Image = 28] = "Image", arg[arg.InlineCode = 29] = "InlineCode", arg[arg.HTMLTag = 30] = "HTMLTag", arg[arg.Comment = 31] = "Comment", arg[arg.ProcessingInstruction = 32] = "ProcessingInstruction", arg[arg.Autolink = 33] = "Autolink", arg[arg.HeaderMark = 34] = "HeaderMark", arg[arg.QuoteMark = 35] = "QuoteMark", arg[arg.ListMark = 36] = "ListMark", arg[arg.LinkMark = 37] = "LinkMark", arg[arg.EmphasisMark = 38] = "EmphasisMark", arg[arg.CodeMark = 39] = "CodeMark", arg[arg.CodeText = 40] = "CodeText", arg[arg.CodeInfo = 41] = "CodeInfo", arg[arg.LinkTitle = 42] = "LinkTitle", arg[arg.LinkLabel = 43] = "LinkLabel", arg[arg.URL = 44] = "URL";
})(const_u || (const_u = {}));

class Class_At {
  constructor(start, content) {
    this.start = start, this.content = content, this.marks = [], this.parsers = [];
  }
}

class Class_xt {
  constructor() {
    this.text = "", this.baseIndent = 0, this.basePos = 0, this.depth = 0, this.markers = [], this.pos = 0, this.indent = 0, this.next = -1;
  }
  forward() {
    this.basePos > this.pos && this.forwardInner();
  }
  forwardInner() {
    let pos = this.skipSpace(this.basePos);
    this.indent = this.countIndent(pos, this.pos, this.indent), this.pos = pos, this.next = pos == this.text.length ? -1 : this.text.charCodeAt(pos);
  }
  skipSpace(arg) {
    return fn_R(this.text, arg);
  }
  reset(text) {
    for (this.text = text, this.baseIndent = this.basePos = this.pos = this.indent = 0, this.forwardInner(), this.depth = 1; this.markers.length;) this.markers.pop();
  }
  moveBase(basePos) {
    this.basePos = basePos, this.baseIndent = this.countIndent(basePos, this.pos, this.indent);
  }
  moveBaseColumn(baseIndent) {
    this.baseIndent = baseIndent, this.basePos = this.findColumn(baseIndent);
  }
  addMarker(arg) {
    this.markers.push(arg);
  }
  countIndent(arg, arg2 = 0, arg3 = 0) {
    for (let value = arg2; value < arg; value++) arg3 += this.text.charCodeAt(value) == 9 ? 4 - arg3 % 4 : 1;
    return arg3;
  }
  findColumn(arg) {
    let count = 0;
    for (let count2 = 0; count < this.text.length && count2 < arg; count++) count2 += this.text.charCodeAt(count) == 9 ? 4 - count2 % 4 : 1;
    return count;
  }
  scrub() {
    if (!this.baseIndent) return this.text;
    let value = "";
    for (let count = 0; count < this.basePos; count++) value += " ";
    return value + this.text.slice(this.basePos);
  }
}

function fn_me(arg, arg2, arg3) {
  if (arg3.pos == arg3.text.length || arg != arg2.block && arg3.indent >= arg2.stack[arg3.depth + 1].value + arg3.baseIndent) return !0;
  if (arg3.indent >= arg3.baseIndent + 4) return !1;
  let value = (arg.type == const_u.OrderedList ? fn_ae : fn_oe2)(arg3, arg2, !1);
  return value > 0 && (arg.type != const_u.BulletList || fn_ie(arg3, arg2, !1) < 0) && arg3.text.charCodeAt(arg3.pos + value - 1) == arg.value;
}

const const_ye = {
  [const_u.Blockquote](arg, arg2, arg3) {
    return arg3.next != 62 ? !1 : (arg3.markers.push(fn_g2(const_u.QuoteMark, arg2.lineStart + arg3.pos, arg2.lineStart + arg3.pos + 1)), arg3.moveBase(arg3.pos + (fn_A(arg3.text.charCodeAt(arg3.pos + 1)) ? 2 : 1)), arg.end = arg2.lineStart + arg3.text.length, !0);
  },
  [const_u.ListItem](arg, arg2, arg3) {
    return (arg3.next < 0 ? arg.blankFirstLine && arg.children.length == 1 : arg3.indent < arg3.baseIndent + arg.value) ? !1 : (arg3.moveBaseColumn(arg3.baseIndent + arg.value), !0);
  },
  [const_u.OrderedList]: fn_me,
  [const_u.BulletList]: fn_me,
  [const_u.Document]() {
    return !0;
  }
};

function fn_A(arg) {
  return arg == 32 || arg == 9 || arg == 10 || arg == 13;
}

function fn_R(arg, arg2 = 0) {
  for (; arg2 < arg.length && fn_A(arg.charCodeAt(arg2));) arg2++;
  return arg2;
}

function fn_ge(arg, arg2, arg3) {
  for (; arg2 > arg3 && fn_A(arg.charCodeAt(arg2 - 1));) arg2--;
  return arg2;
}

function fn_Ne(arg) {
  if (arg.next != 96 && arg.next != 126) return -1;
  let value = arg.pos + 1;
  for (; value < arg.text.length && arg.text.charCodeAt(value) == arg.next;) value++;
  if (value < arg.pos + 3) return -1;
  if (arg.next == 96) {
    for (let value2 = value; value2 < arg.text.length; value2++) if (arg.text.charCodeAt(value2) == 96) return -1;
  }
  return value;
}

function fn_Oe(arg) {
  return arg.next != 62 ? -1 : arg.text.charCodeAt(arg.pos + 1) == 32 ? 2 : 1;
}

function fn_ie(arg, arg2, arg3) {
  if (arg.next != 42 && arg.next != 45 && arg.next != 95) return -1;
  let count = 1;
  for (let value = arg.pos + 1; value < arg.text.length; value++) {
    let value2 = arg.text.charCodeAt(value);
    if (value2 == arg.next) count++;else if (!fn_A(value2)) return -1;
  }
  return arg3 && arg.next == 45 && fn_Te(arg) > -1 && arg.depth == arg2.stack.length && arg2.parser.leafBlockParsers.indexOf(const_Se.SetextHeading) > -1 || count < 3 ? -1 : 1;
}

function fn_Re(arg, arg2) {
  for (let value = arg.stack.length - 1; value >= 0; value--) if (arg.stack[value].type == arg2) return !0;
  return !1;
}

function fn_oe2(arg, arg2, arg3) {
  return (arg.next == 45 || arg.next == 43 || arg.next == 42) && (arg.pos == arg.text.length - 1 || fn_A(arg.text.charCodeAt(arg.pos + 1))) && (!arg3 || fn_Re(arg2, const_u.BulletList) || arg.skipSpace(arg.pos + 2) < arg.text.length) ? 1 : -1;
}

function fn_ae(arg, arg2, arg3) {
  let pos = arg.pos,
    next = arg.next;
  for (; next >= 48 && next <= 57;) {
    if (pos++, pos == arg.text.length) return -1;
    next = arg.text.charCodeAt(pos);
  }
  return pos == arg.pos || pos > arg.pos + 9 || next != 46 && next != 41 || pos < arg.text.length - 1 && !fn_A(arg.text.charCodeAt(pos + 1)) || arg3 && !fn_Re(arg2, const_u.OrderedList) && (arg.skipSpace(pos + 1) == arg.text.length || pos > arg.pos + 1 || arg.next != 49) ? -1 : pos + 1 - arg.pos;
}

function fn_ze(arg) {
  if (arg.next != 35) return -1;
  let value = arg.pos + 1;
  for (; value < arg.text.length && arg.text.charCodeAt(value) == 35;) value++;
  if (value < arg.text.length && !fn_A(arg.text.charCodeAt(value))) return -1;
  let value2 = value - arg.pos;
  return value2 > 6 ? -1 : value2;
}

function fn_Te(arg) {
  if (arg.next != 45 && arg.next != 61 || arg.indent >= arg.baseIndent + 4) return -1;
  let value = arg.pos + 1;
  for (; value < arg.text.length && arg.text.charCodeAt(value) == arg.next;) value++;
  let value2 = value;
  for (; value < arg.text.length && fn_A(arg.text.charCodeAt(value));) value++;
  return value == arg.text.length ? value2 : -1;
}

const const_ee = /^[ \t]*$/;

const const_De = /-->/;

const const_Fe = /\?>/;

const const_te = [[/^<(?:script|pre|style|textarea)(?:\s|>|$)/i, /<\/(?:script|pre|style|textarea)>/i], [/^\s*<!--/, const_De], [/^\s*<\?/, const_Fe], [/^\s*<![A-Z]/, />/], [/^\s*<!\[CDATA\[/, /\]\]>/], [/^\s*<\/?(?:address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h1|h2|h3|h4|h5|h6|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|nav|noframes|ol|optgroup|option|p|param|section|source|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul)(?:\s|\/?>|$)/i, const_ee], [/^\s*(?:<\/[a-z][\w-]*\s*>|<[a-z][\w-]*(\s+[a-z:_][\w-.]*(?:\s*=\s*(?:[^\s"'=<>`]+|'[^']*'|"[^"]*"))?)*\s*>)\s*$/i, const_ee]];

function fn_Xe(arg, arg2, arg3) {
  if (arg.next != 60) return -1;
  let value = arg.text.slice(arg.pos);
  for (let count = 0, value2 = const_te.length - (arg3 ? 1 : 0); count < value2; count++) if (const_te[count][0].test(value)) return count;
  return -1;
}

function fn_ke(arg, arg2) {
  let value = arg.countIndent(arg2, arg.pos, arg.indent),
    value2 = arg.skipSpace(arg2),
    value3 = arg.countIndent(value2, arg2, value);
  return value3 >= value + 5 || value2 == arg.text.length ? value + 1 : value3;
}

function fn_I(arg, arg2, to) {
  let value = arg.length - 1;
  value >= 0 && arg[value].to == arg2 && arg[value].type == const_u.CodeText ? arg[value].to = to : arg.push(fn_g2(const_u.CodeText, arg2, to));
}

const const_U2 = {
  LinkReference: void 0,
  IndentedCode(arg, arg2) {
    let value = arg2.baseIndent + 4;
    if (arg2.indent < value) return !1;
    let column = arg2.findColumn(value),
      value2 = arg.lineStart + column,
      value3 = arg.lineStart + arg2.text.length,
      list = [],
      list2 = [];
    for (fn_I(list, value2, value3); arg.nextLine() && arg2.depth >= arg.stack.length;) if (arg2.pos == arg2.text.length) {
      fn_I(list2, arg.lineStart - 1, arg.lineStart);
      for (let marker of arg2.markers) list2.push(marker);
    } else {
      if (arg2.indent < value) break;
      {
        if (list2.length) {
          for (let item of list2) item.type == const_u.CodeText ? fn_I(list, item.from, item.to) : list.push(item);
          list2 = [];
        }
        fn_I(list, arg.lineStart - 1, arg.lineStart);
        for (let marker of arg2.markers) list.push(marker);
        value3 = arg.lineStart + arg2.text.length;
        let value4 = arg.lineStart + arg2.findColumn(arg2.baseIndent + 4);
        value4 < value3 && fn_I(list, value4, value3);
      }
    }
    return list2.length && (list2 = list2.filter(item => item.type != const_u.CodeText), list2.length && (arg2.markers = list2.concat(arg2.markers))), arg.addNode(arg.buffer.writeElements(list, -value2).finish(const_u.CodeBlock, value3 - value2), value2), !0;
  },
  FencedCode(arg, arg2) {
    let value = fn_Ne(arg2);
    if (value < 0) return !1;
    let value2 = arg.lineStart + arg2.pos,
      next = arg2.next,
      value3 = value - arg2.pos,
      value4 = arg2.skipSpace(value),
      value5 = fn_ge(arg2.text, arg2.text.length, value4),
      list = [fn_g2(const_u.CodeMark, value2, value2 + value3)];
    value4 < value5 && list.push(fn_g2(const_u.CodeInfo, arg.lineStart + value4, arg.lineStart + value5));
    for (let value6 = !0, value7 = !0, value8 = !1; arg.nextLine() && arg2.depth >= arg.stack.length; value6 = !1) {
      let pos = arg2.pos;
      if (arg2.indent - arg2.baseIndent < 4) for (; pos < arg2.text.length && arg2.text.charCodeAt(pos) == next;) pos++;
      if (pos - arg2.pos >= value3 && arg2.skipSpace(pos) == arg2.text.length) {
        for (let marker of arg2.markers) list.push(marker);
        value7 && value8 && fn_I(list, arg.lineStart - 1, arg.lineStart), list.push(fn_g2(const_u.CodeMark, arg.lineStart + arg2.pos, arg.lineStart + pos)), arg.nextLine();
        break;
      } else {
        value8 = !0, value6 || (fn_I(list, arg.lineStart - 1, arg.lineStart), value7 = !1);
        for (let marker of arg2.markers) list.push(marker);
        let value9 = arg.lineStart + arg2.basePos,
          value10 = arg.lineStart + arg2.text.length;
        value9 < value10 && (fn_I(list, value9, value10), value7 = !1);
      }
    }
    return arg.addNode(arg.buffer.writeElements(list, -value2).finish(const_u.FencedCode, arg.prevLineEnd() - value2), value2), !0;
  },
  Blockquote(arg, arg2) {
    let value = fn_Oe(arg2);
    return value < 0 ? !1 : (arg.startContext(const_u.Blockquote, arg2.pos), arg.addNode(const_u.QuoteMark, arg.lineStart + arg2.pos, arg.lineStart + arg2.pos + 1), arg2.moveBase(arg2.pos + value), null);
  },
  HorizontalRule(arg, arg2) {
    if (fn_ie(arg2, arg, !1) < 0) return !1;
    let value = arg.lineStart + arg2.pos;
    return arg.nextLine(), arg.addNode(const_u.HorizontalRule, value), !0;
  },
  BulletList(arg, arg2) {
    let value = fn_oe2(arg2, arg, !1);
    if (value < 0) return !1;
    arg.block.type != const_u.BulletList && arg.startContext(const_u.BulletList, arg2.basePos, arg2.next);
    let value2 = fn_ke(arg2, arg2.pos + 1);
    return arg.startContext(const_u.ListItem, arg2.basePos, value2 - arg2.baseIndent), arg.addNode(const_u.ListMark, arg.lineStart + arg2.pos, arg.lineStart + arg2.pos + value), arg2.moveBaseColumn(value2), arg.block.blankFirstLine = value2 >= arg2.text.length, null;
  },
  OrderedList(arg, arg2) {
    let value = fn_ae(arg2, arg, !1);
    if (value < 0) return !1;
    arg.block.type != const_u.OrderedList && arg.startContext(const_u.OrderedList, arg2.basePos, arg2.text.charCodeAt(arg2.pos + value - 1));
    let value2 = fn_ke(arg2, arg2.pos + value);
    return arg.startContext(const_u.ListItem, arg2.basePos, value2 - arg2.baseIndent), arg.addNode(const_u.ListMark, arg.lineStart + arg2.pos, arg.lineStart + arg2.pos + value), arg2.moveBaseColumn(value2), arg.block.blankFirstLine = value2 == arg2.text.length, null;
  },
  ATXHeading(arg, arg2) {
    let value = fn_ze(arg2);
    if (value < 0) return !1;
    let pos = arg2.pos,
      value2 = arg.lineStart + pos,
      value3 = fn_ge(arg2.text, arg2.text.length, pos),
      length = value3;
    for (; length > pos && arg2.text.charCodeAt(length - 1) == arg2.next;) length--;
    (length == value3 || length == pos || !fn_A(arg2.text.charCodeAt(length - 1))) && (length = arg2.text.length);
    let value4 = arg.buffer.write(const_u.HeaderMark, 0, value).writeElements(arg.parser.parseInline(arg2.text.slice(pos + value + 1, length), value2 + value + 1), -value2);
    length < arg2.text.length && value4.write(const_u.HeaderMark, length - pos, value3 - pos);
    let value5 = value4.finish(const_u.ATXHeading1 - 1 + value, arg2.text.length - pos);
    return arg.nextLine(), arg.addNode(value5, value2), !0;
  },
  HTMLBlock(arg, arg2) {
    let value = fn_Xe(arg2, arg, !1);
    if (value < 0) return !1;
    let value2 = arg.lineStart + arg2.pos,
      value3 = const_te[value][1],
      list = [],
      value4 = value3 != const_ee;
    for (; !value3.test(arg2.text) && arg.nextLine();) {
      if (arg2.depth < arg.stack.length) {
        value4 = !1;
        break;
      }
      for (let marker of arg2.markers) list.push(marker);
    }
    value4 && arg.nextLine();
    let value5 = value3 == const_De ? const_u.CommentBlock : value3 == const_Fe ? const_u.ProcessingInstructionBlock : const_u.HTMLBlock,
      value6 = arg.prevLineEnd();
    return arg.addNode(arg.buffer.writeElements(list, -value2).finish(value5, value6 - value2), value2), !0;
  },
  SetextHeading: void 0
};

class Class_It {
  constructor(arg) {
    this.stage = 0, this.elts = [], this.pos = 0, this.start = arg.start, this.advance(arg.content);
  }
  nextLine(arg, arg2, arg3) {
    if (this.stage == -1) return !1;
    let value = arg3.content + `
` + arg2.scrub(),
      value2 = this.advance(value);
    return value2 > -1 && value2 < value.length ? this.complete(arg, arg3, value2) : !1;
  }
  finish(arg, arg2) {
    return (this.stage == 2 || this.stage == 3) && fn_R(arg2.content, this.pos) == arg2.content.length ? this.complete(arg, arg2, arg2.content.length) : !1;
  }
  complete(arg, arg2, arg3) {
    return arg.addLeafElement(arg2, fn_g2(const_u.LinkReference, this.start, this.start + arg3, this.elts)), !0;
  }
  nextStage(arg) {
    return arg ? (this.pos = arg.to - this.start, this.elts.push(arg), this.stage++, !0) : (arg === !1 && (this.stage = -1), !1);
  }
  advance(arg) {
    for (;;) {
      if (this.stage == -1) return -1;
      if (this.stage == 0) {
        if (!this.nextStage(fn_Ve(arg, this.pos, this.start, !0))) return -1;
        if (arg.charCodeAt(this.pos) != 58) return this.stage = -1;
        this.elts.push(fn_g2(const_u.LinkMark, this.pos + this.start, this.pos + this.start + 1)), this.pos++;
      } else if (this.stage == 1) {
        if (!this.nextStage(fn_Qe(arg, fn_R(arg, this.pos), this.start))) return -1;
      } else if (this.stage == 2) {
        let value = fn_R(arg, this.pos),
          count = 0;
        if (value > this.pos) {
          let value2 = fn_Ze2(arg, value, this.start);
          if (value2) {
            let value3 = fn_G(arg, value2.to - this.start);
            value3 > 0 && (this.nextStage(value2), count = value3);
          }
        }
        return count || (count = fn_G(arg, this.pos)), count > 0 && count < arg.length ? count : -1;
      } else return fn_G(arg, this.pos);
    }
  }
}

function fn_G(arg, arg2) {
  for (; arg2 < arg.length; arg2++) {
    let value = arg.charCodeAt(arg2);
    if (value == 10) break;
    if (!fn_A(value)) return -1;
  }
  return arg2;
}

class Class_Bt {
  nextLine(arg, arg2, arg3) {
    let value = arg2.depth < arg.stack.length ? -1 : fn_Te(arg2),
      next = arg2.next;
    if (value < 0) return !1;
    let value2 = fn_g2(const_u.HeaderMark, arg.lineStart + arg2.pos, arg.lineStart + value);
    return arg.nextLine(), arg.addLeafElement(arg3, fn_g2(next == 61 ? const_u.SetextHeading1 : const_u.SetextHeading2, arg3.start, arg.prevLineEnd(), [...arg.parser.parseInline(arg3.content, arg3.start), value2])), !0;
  }
  finish() {
    return !1;
  }
}

const const_Se = {
  LinkReference(arg, arg2) {
    return arg2.content.charCodeAt(0) == 91 ? new Class_It(arg2) : null;
  },
  SetextHeading() {
    return new Class_Bt();
  }
};

const const_Et = [(arg, arg2) => fn_ze(arg2) >= 0, (arg, arg2) => fn_Ne(arg2) >= 0, (arg, arg2) => fn_Oe(arg2) >= 0, (arg, arg2) => fn_oe2(arg2, arg, !0) >= 0, (arg, arg2) => fn_ae(arg2, arg, !0) >= 0, (arg, arg2) => fn_ie(arg2, arg, !0) >= 0, (arg, arg2) => fn_Xe(arg2, arg, !0) >= 0];

const const_Mt = {
  text: "",
  end: 0
};

class Class_Ht {
  constructor(parser, input, arg, ranges) {
    this.parser = parser, this.input = input, this.ranges = ranges, this.line = new Class_xt(), this.atEnd = !1, this.reusePlaceholders = new Map(), this.stoppedAt = null, this.rangeI = 0, this.to = ranges[ranges.length - 1].to, this.lineStart = this.absoluteLineStart = this.absoluteLineEnd = ranges[0].from, this.block = Class__.create(const_u.Document, 0, this.lineStart, 0, 0), this.stack = [this.block], this.fragments = arg.length ? new Class_vt(arg, input) : null, this.readLine();
  }
  get parsedPos() {
    return this.absoluteLineStart;
  }
  advance() {
    if (this.stoppedAt != null && this.absoluteLineStart > this.stoppedAt) return this.finish();
    let {
      line
    } = this;
    for (;;) {
      for (let count = 0;;) {
        let value2 = line.depth < this.stack.length ? this.stack[this.stack.length - 1] : null;
        for (; count < line.markers.length && (!value2 || line.markers[count].from < value2.end);) {
          let value3 = line.markers[count++];
          this.addNode(value3.type, value3.from, value3.to);
        }
        if (!value2) break;
        this.finishContext();
      }
      if (line.pos < line.text.length) break;
      if (!this.nextLine()) return this.finish();
    }
    if (this.fragments && this.reuseFragment(line.basePos)) return null;
    e: for (;;) {
      for (let blockParser of this.parser.blockParsers) if (blockParser) {
        let value2 = blockParser(this, line);
        if (value2 != !1) {
          if (value2 == !0) return null;
          line.forward();
          continue e;
        }
      }
      break;
    }
    if (line.pos == line.text.length) return this.nextLine() ? null : this.finish();
    let value = new Class_At(this.lineStart + line.pos, line.text.slice(line.pos));
    for (let leafBlockParser of this.parser.leafBlockParsers) if (leafBlockParser) {
      let value2 = leafBlockParser(this, value);
      value2 && value.parsers.push(value2);
    }
    e: for (; this.nextLine() && line.pos != line.text.length;) {
      if (line.indent < line.baseIndent + 4) {
        for (let item of this.parser.endLeafBlock) if (item(this, line, value)) break e;
      }
      for (let parser of value.parsers) if (parser.nextLine(this, line, value)) return null;
      value.content += `
` + line.scrub();
      for (let marker of line.markers) value.marks.push(marker);
    }
    return this.finishLeaf(value), null;
  }
  stopAt(stoppedAt) {
    if (this.stoppedAt != null && this.stoppedAt < stoppedAt) throw new RangeError("Can't move stoppedAt forward");
    this.stoppedAt = stoppedAt;
  }
  reuseFragment(arg) {
    if (!this.fragments.moveTo(this.absoluteLineStart + arg, this.absoluteLineStart) || !this.fragments.matches(this.block.hash)) return !1;
    let absoluteLineStart = this.fragments.takeNodes(this);
    return absoluteLineStart ? (this.absoluteLineStart += absoluteLineStart, this.lineStart = fn_Ke2(this.absoluteLineStart, this.ranges), this.moveRangeI(), this.absoluteLineStart < this.to ? (this.lineStart++, this.absoluteLineStart++, this.readLine()) : (this.atEnd = !0, this.readLine()), !0) : !1;
  }
  get depth() {
    return this.stack.length;
  }
  parentType(arg = this.depth - 1) {
    return this.parser.nodeSet.types[this.stack[arg].type];
  }
  nextLine() {
    return this.lineStart += this.line.text.length, this.absoluteLineEnd >= this.to ? (this.absoluteLineStart = this.absoluteLineEnd, this.atEnd = !0, this.readLine(), !1) : (this.lineStart++, this.absoluteLineStart = this.absoluteLineEnd + 1, this.moveRangeI(), this.readLine(), !0);
  }
  peekLine() {
    return this.scanLine(this.absoluteLineEnd + 1).text;
  }
  moveRangeI() {
    for (; this.rangeI < this.ranges.length - 1 && this.absoluteLineStart >= this.ranges[this.rangeI].to;) this.rangeI++, this.absoluteLineStart = Math.max(this.absoluteLineStart, this.ranges[this.rangeI].from);
  }
  scanLine(end) {
    let value = const_Mt;
    if (value.end = end, end >= this.to) value.text = "";else if (value.text = this.lineChunkAt(end), value.end += value.text.length, this.ranges.length > 1) {
      let absoluteLineStart = this.absoluteLineStart,
        rangeI = this.rangeI;
      for (; this.ranges[rangeI].to < value.end;) {
        rangeI++;
        let from = this.ranges[rangeI].from,
          value2 = this.lineChunkAt(from);
        value.end = from + value2.length, value.text = value.text.slice(0, this.ranges[rangeI - 1].to - absoluteLineStart) + value2, absoluteLineStart = value.end - value.text.length;
      }
    }
    return value;
  }
  readLine() {
    let {
        line
      } = this,
      {
        text,
        end
      } = this.scanLine(this.absoluteLineStart);
    for (this.absoluteLineEnd = end, line.reset(text); line.depth < this.stack.length; line.depth++) {
      let value = this.stack[line.depth],
        value2 = this.parser.skipContextMarkup[value.type];
      if (!value2) throw new Error("Unhandled block context " + const_u[value.type]);
      let length = this.line.markers.length;
      if (!value2(value, this, line)) {
        this.line.markers.length > length && (value.end = this.line.markers[this.line.markers.length - 1].to), line.forward();
        break;
      }
      line.forward();
    }
  }
  lineChunkAt(arg) {
    let value = this.input.chunk(arg),
      value2;
    if (this.input.lineChunks) value2 = value == `
` ? "" : value;else {
      let value3 = value.indexOf(`
`);
      value2 = value3 < 0 ? value : value.slice(0, value3);
    }
    return arg + value2.length > this.to ? value2.slice(0, this.to - arg) : value2;
  }
  prevLineEnd() {
    return this.atEnd ? this.lineStart : this.lineStart - 1;
  }
  startContext(arg, arg2, arg3 = 0) {
    this.block = Class__.create(arg, arg3, this.lineStart + arg2, this.block.hash, this.lineStart + this.line.text.length), this.stack.push(this.block);
  }
  startComposite(arg, arg2, arg3 = 0) {
    this.startContext(this.parser.getNodeType(arg), arg2, arg3);
  }
  addNode(arg, arg2, arg3) {
    typeof arg == "number" && (arg = new Class_j(this.parser.nodeSet.types[arg], const_y, const_y, (arg3 ?? this.prevLineEnd()) - arg2)), this.block.addChild(arg, arg2 - this.block.from);
  }
  addElement(arg) {
    this.block.addChild(arg.toTree(this.parser.nodeSet), arg.from - this.block.from);
  }
  addLeafElement(arg, arg2) {
    this.addNode(this.buffer.writeElements(fn_ne2(arg2.children, arg.marks), -arg2.from).finish(arg2.type, arg2.to - arg2.from), arg2.from);
  }
  finishContext() {
    let value = this.stack.pop(),
      block = this.stack[this.stack.length - 1];
    block.addChild(value.toTree(this.parser.nodeSet), value.from - block.from), this.block = block;
  }
  finish() {
    for (; this.stack.length > 1;) this.finishContext();
    return this.addGaps(this.block.toTree(this.parser.nodeSet, this.lineStart));
  }
  addGaps(arg) {
    return this.ranges.length > 1 ? fn_Ue(this.ranges, 0, arg.topNode, this.ranges[0].from, this.reusePlaceholders) : arg;
  }
  finishLeaf(arg) {
    for (let parser of arg.parsers) if (parser.finish(this, arg)) return;
    let value = fn_ne2(this.parser.parseInline(arg.content, arg.start), arg.marks);
    this.addNode(this.buffer.writeElements(value, -arg.start).finish(const_u.Paragraph, arg.content.length), arg.start);
  }
  elt(arg, arg2, arg3, arg4) {
    return typeof arg == "string" ? fn_g2(this.parser.getNodeType(arg), arg2, arg3, arg4) : new Class_qe(arg, arg2);
  }
  get buffer() {
    return new Class__e(this.parser.nodeSet);
  }
}

function fn_Ue(arg, arg2, arg3, arg4, arg5) {
  let to = arg[arg2].to,
    list = [],
    list2 = [],
    value = arg3.from + arg4;
  function fn(arg6, arg7) {
    for (; arg7 ? arg6 >= to : arg6 > to;) {
      let value2 = arg[arg2 + 1].from - to;
      arg4 += value2, arg6 += value2, arg2++, to = arg[arg2].to;
    }
  }
  for (let firstChild = arg3.firstChild; firstChild; firstChild = firstChild.nextSibling) {
    fn(firstChild.from + arg4, !0);
    let value2 = firstChild.from + arg4,
      tree,
      value3 = arg5.get(firstChild.tree);
    value3 ? tree = value3 : firstChild.to + arg4 > to ? (tree = fn_Ue(arg, arg2, firstChild, arg4, arg5), fn(firstChild.to + arg4, !1)) : tree = firstChild.toTree(), list.push(tree), list2.push(value2 - value);
  }
  return fn(arg3.to + arg4, !1), new Class_j(arg3.type, list, list2, arg3.to + arg4 - value, arg3.tree ? arg3.tree.propValues : void 0);
}

class Class_V extends Class_bt {
  constructor(nodeSet, blockParsers, leafBlockParsers, blockNames, endLeafBlock, skipContextMarkup, inlineParsers, inlineNames, wrappers) {
    super(), this.nodeSet = nodeSet, this.blockParsers = blockParsers, this.leafBlockParsers = leafBlockParsers, this.blockNames = blockNames, this.endLeafBlock = endLeafBlock, this.skipContextMarkup = skipContextMarkup, this.inlineParsers = inlineParsers, this.inlineNames = inlineNames, this.wrappers = wrappers, this.nodeTypes = Object.create(null);
    for (let type of nodeSet.types) this.nodeTypes[type.name] = type.id;
  }
  createParse(arg, arg2, arg3) {
    let value = new Class_Ht(this, arg, arg2, arg3);
    for (let wrapper of this.wrappers) value = wrapper(value, arg, arg2, arg3);
    return value;
  }
  configure(arg) {
    let value = fn_re2(arg);
    if (!value) return this;
    let {
        nodeSet,
        skipContextMarkup
      } = this,
      value2 = this.blockParsers.slice(),
      value3 = this.leafBlockParsers.slice(),
      value4 = this.blockNames.slice(),
      value5 = this.inlineParsers.slice(),
      value6 = this.inlineNames.slice(),
      value7 = this.endLeafBlock.slice(),
      wrappers = this.wrappers;
    if (fn_O(value.defineNodes)) {
      skipContextMarkup = Object.assign({}, skipContextMarkup);
      let value8 = nodeSet.types.slice(),
        value9;
      for (let name of value.defineNodes) {
        let {
          name: name2,
          block,
          composite,
          style
        } = typeof name == "string" ? {
          name
        } : name;
        if (value8.some(item => item.name == name2)) continue;
        composite && (skipContextMarkup[value8.length] = (arg2, arg3, arg4) => composite(arg3, arg4, arg2.value));
        let length = value8.length,
          value10 = composite ? ["Block", "BlockContext"] : block ? length >= const_u.ATXHeading1 && length <= const_u.SetextHeading2 ? ["Block", "LeafBlock", "Heading"] : ["Block", "LeafBlock"] : void 0;
        value8.push(Class_W.define({
          id: length,
          name: name2,
          props: value10 && [[Class_A.group, value10]]
        })), style && (value9 || (value9 = {}), Array.isArray(style) || style instanceof Tag2 ? value9[name2] = style : Object.assign(value9, style));
      }
      nodeSet = new Class_Fe(value8), value9 && (nodeSet = nodeSet.extend(styleTags(value9)));
    }
    if (fn_O(value.props) && (nodeSet = nodeSet.extend(...value.props)), fn_O(value.remove)) for (let item of value.remove) {
      let value8 = this.blockNames.indexOf(item),
        value9 = this.inlineNames.indexOf(item);
      value8 > -1 && (value2[value8] = value3[value8] = void 0), value9 > -1 && (value5[value9] = void 0);
    }
    if (fn_O(value.parseBlock)) for (let item of value.parseBlock) {
      let value8 = value4.indexOf(item.name);
      if (value8 > -1) value2[value8] = item.parse, value3[value8] = item.leaf;else {
        let value9 = item.before ? fn_j(value4, item.before) : item.after ? fn_j(value4, item.after) + 1 : value4.length - 1;
        value2.splice(value9, 0, item.parse), value3.splice(value9, 0, item.leaf), value4.splice(value9, 0, item.name);
      }
      item.endLeaf && value7.push(item.endLeaf);
    }
    if (fn_O(value.parseInline)) for (let item of value.parseInline) {
      let value8 = value6.indexOf(item.name);
      if (value8 > -1) value5[value8] = item.parse;else {
        let value9 = item.before ? fn_j(value6, item.before) : item.after ? fn_j(value6, item.after) + 1 : value6.length - 1;
        value5.splice(value9, 0, item.parse), value6.splice(value9, 0, item.name);
      }
    }
    return value.wrap && (wrappers = wrappers.concat(value.wrap)), new Class_V(nodeSet, value2, value3, value4, value7, skipContextMarkup, value5, value6, wrappers);
  }
  getNodeType(arg) {
    let value = this.nodeTypes[arg];
    if (value == null) throw new RangeError(`Unknown node type '${arg}'`);
    return value;
  }
  parseInline(arg, arg2) {
    let value = new Class_S(this, arg, arg2);
    e: for (let value2 = arg2; value2 < value.end;) {
      let value3 = value.char(value2);
      for (let inlineParser of this.inlineParsers) if (inlineParser) {
        let value4 = inlineParser(value, value3, value2);
        if (value4 >= 0) {
          value2 = value4;
          continue e;
        }
      }
      value2++;
    }
    return value.resolveMarkers(0);
  }
}

function fn_O(arg) {
  return arg != null && arg.length > 0;
}

function fn_re2(arg) {
  if (!Array.isArray(arg)) return arg;
  if (arg.length == 0) return null;
  let value = fn_re2(arg[0]);
  if (arg.length == 1) return value;
  let value2 = fn_re2(arg.slice(1));
  if (!value2 || !value) return value || value2;
  let fn = (arg2, arg3) => (arg2 || const_y).concat(arg3 || const_y),
    wrap = value.wrap,
    wrap2 = value2.wrap;
  return {
    props: fn(value.props, value2.props),
    defineNodes: fn(value.defineNodes, value2.defineNodes),
    parseBlock: fn(value.parseBlock, value2.parseBlock),
    parseInline: fn(value.parseInline, value2.parseInline),
    remove: fn(value.remove, value2.remove),
    wrap: wrap ? wrap2 ? (arg2, arg3, arg4, arg5) => wrap(wrap2(arg2, arg3, arg4, arg5), arg3, arg4, arg5) : wrap : wrap2
  };
}

function fn_j(arg, arg2) {
  let value = arg.indexOf(arg2);
  if (value < 0) throw new RangeError(`Position specified relative to unknown parser ${arg2}`);
  return value;
}

let const_je = [Class_W.none];

for (let id = 1, name; name = const_u[id]; id++) const_je[id] = Class_W.define({
  id,
  name,
  props: id >= const_u.Escape ? [] : [[Class_A.group, id in const_ye ? ["Block", "BlockContext"] : ["Block", "LeafBlock"]]],
  top: name == "Document"
});

const const_y = [];

class Class__e {
  constructor(nodeSet) {
    this.nodeSet = nodeSet, this.content = [], this.nodes = [];
  }
  write(arg, arg2, arg3, arg4 = 0) {
    return this.content.push(arg, arg2, arg3, 4 + arg4 * 4), this;
  }
  writeElements(arg, arg2 = 0) {
    for (let item of arg) item.writeTo(this, arg2);
    return this;
  }
  finish(topID, length) {
    return Class_j.build({
      buffer: this.content,
      nodeSet: this.nodeSet,
      reused: this.nodes,
      topID,
      length
    });
  }
}

class Class_D {
  constructor(type, from, to, children = const_y) {
    this.type = type, this.from = from, this.to = to, this.children = children;
  }
  writeTo(arg, arg2) {
    let length = arg.content.length;
    arg.writeElements(this.children, arg2), arg.content.push(this.type, this.from + arg2, this.to + arg2, arg.content.length + 4 - length);
  }
  toTree(arg) {
    return new Class__e(arg).writeElements(this.children, -this.from).finish(this.type, this.to - this.from);
  }
}

class Class_qe {
  constructor(tree, from) {
    this.tree = tree, this.from = from;
  }
  get to() {
    return this.from + this.tree.length;
  }
  get type() {
    return this.tree.type.id;
  }
  get children() {
    return const_y;
  }
  writeTo(arg, arg2) {
    arg.nodes.push(this.tree), arg.content.push(arg.nodes.length - 1, this.from + arg2, this.to + arg2, -1);
  }
  toTree() {
    return this.tree;
  }
}

function fn_g2(arg, arg2, arg3, arg4) {
  return new Class_D(arg, arg2, arg3, arg4);
}

const const_le = {
  resolve: "Emphasis",
  mark: "EmphasisMark"
};

const const_he = {
  resolve: "Emphasis",
  mark: "EmphasisMark"
};

const const_H = {};

const const_q = {};

class Class_C {
  constructor(type, from, to, side, size = to - from) {
    this.type = type, this.from = from, this.to = to, this.side = side, this.size = size;
  }
}

const const_Le2 = "!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~";

let const_F = /[!"#$%&'()*+,\-.\/:;<=>?@\[\\\]^_`{|}~\xA1\u2010-\u2027]/;

try {
  const_F = new RegExp("[\\p{S}|\\p{P}]", "u");
} catch {}

const const_K = {
  Escape(arg, arg2, arg3) {
    if (arg2 != 92 || arg3 == arg.end - 1) return -1;
    let value = arg.char(arg3 + 1);
    for (let count = 0; count < const_Le2.length; count++) if (const_Le2.charCodeAt(count) == value) return arg.append(fn_g2(const_u.Escape, arg3, arg3 + 2));
    return -1;
  },
  Entity(arg, arg2, arg3) {
    if (arg2 != 38) return -1;
    let value = /^(?:#\d+|#x[a-f\d]+|\w+);/i.exec(arg.slice(arg3 + 1, arg3 + 31));
    return value ? arg.append(fn_g2(const_u.Entity, arg3, arg3 + 1 + value[0].length)) : -1;
  },
  InlineCode(arg, arg2, arg3) {
    if (arg2 != 96 || arg3 && arg.char(arg3 - 1) == 96) return -1;
    let value = arg3 + 1;
    for (; value < arg.end && arg.char(value) == 96;) value++;
    let value2 = value - arg3,
      count = 0;
    for (; value < arg.end; value++) if (arg.char(value) == 96) {
      if (count++, count == value2 && arg.char(value + 1) != 96) return arg.append(fn_g2(const_u.InlineCode, arg3, value + 1, [fn_g2(const_u.CodeMark, arg3, arg3 + value2), fn_g2(const_u.CodeMark, value + 1 - value2, value + 1)]));
    } else count = 0;
    return -1;
  },
  HTMLTag(arg, arg2, arg3) {
    if (arg2 != 60 || arg3 == arg.end - 1) return -1;
    let value = arg.slice(arg3 + 1, arg.end),
      value2 = /^(?:[a-z][-\w+.]+:[^\s>]+|[a-z\d.!#$%&'*+/=?^_`{|}~-]+@[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?)*)>/i.exec(value);
    if (value2) return arg.append(fn_g2(const_u.Autolink, arg3, arg3 + 1 + value2[0].length, [fn_g2(const_u.LinkMark, arg3, arg3 + 1), fn_g2(const_u.URL, arg3 + 1, arg3 + value2[0].length), fn_g2(const_u.LinkMark, arg3 + value2[0].length, arg3 + 1 + value2[0].length)]));
    let value3 = /^!--(?:-?>|[^]*?-->)/.exec(value);
    if (value3) return arg.append(fn_g2(const_u.Comment, arg3, arg3 + 1 + value3[0].length));
    let value4 = /^\?[^]*?\?>/.exec(value);
    if (value4) return arg.append(fn_g2(const_u.ProcessingInstruction, arg3, arg3 + 1 + value4[0].length));
    let value5 = /^(?:![A-Z][^]*?>|!\[CDATA\[[^]*?\]\]>|\/[a-zA-Z][\w-]*\s*>|[a-zA-Z][\w-]*(\s+[a-zA-Z:_][\w-.:]*(?:\s*=\s*(?:[^\s"'=<>`]+|'[^']*'|"[^"]*"))?)*\s*\/?>)/.exec(value);
    return value5 ? arg.append(fn_g2(const_u.HTMLTag, arg3, arg3 + 1 + value5[0].length)) : -1;
  },
  Emphasis(arg, arg2, arg3) {
    if (arg2 != 95 && arg2 != 42) return -1;
    let value = arg3 + 1;
    for (; arg.char(value) == arg2;) value++;
    let value2 = arg.slice(arg3 - 1, arg3),
      value3 = arg.slice(value, value + 1),
      value4 = const_F.test(value2),
      value5 = const_F.test(value3),
      value6 = /\s|^$/.test(value2),
      value7 = /\s|^$/.test(value3),
      value8 = !value7 && (!value5 || value6 || value4),
      value9 = !value6 && (!value4 || value7 || value5),
      value10 = value8 && (arg2 == 42 || !value9 || value4),
      value11 = value9 && (arg2 == 42 || !value8 || value5);
    return arg.append(new Class_C(arg2 == 95 ? const_le : const_he, arg3, value, (value10 ? 1 : 0) | (value11 ? 2 : 0)));
  },
  HardBreak(arg, arg2, arg3) {
    if (arg2 == 92 && arg.char(arg3 + 1) == 10) return arg.append(fn_g2(const_u.HardBreak, arg3, arg3 + 2));
    if (arg2 == 32) {
      let value = arg3 + 1;
      for (; arg.char(value) == 32;) value++;
      if (arg.char(value) == 10 && value >= arg3 + 2) return arg.append(fn_g2(const_u.HardBreak, arg3, value + 1));
    }
    return -1;
  },
  Link(arg, arg2, arg3) {
    return arg2 == 91 ? arg.append(new Class_C(const_H, arg3, arg3 + 1, 1)) : -1;
  },
  Image(arg, arg2, arg3) {
    return arg2 == 33 && arg.char(arg3 + 1) == 91 ? arg.append(new Class_C(const_q, arg3, arg3 + 2, 1)) : -1;
  },
  LinkEnd(arg, arg2, arg3) {
    if (arg2 != 93) return -1;
    for (let value = arg.parts.length - 1; value >= 0; value--) {
      let value2 = arg.parts[value];
      if (value2 instanceof Class_C && (value2.type == const_H || value2.type == const_q)) {
        if (!value2.side || arg.skipSpace(value2.to) == arg3 && !/[(\[]/.test(arg.slice(arg3 + 1, arg3 + 2))) return arg.parts[value] = null, -1;
        let value3 = arg.takeContent(value),
          value4 = arg.parts[value] = fn_Pt(arg, value3, value2.type == const_H ? const_u.Link : const_u.Image, value2.from, arg3 + 1);
        if (value2.type == const_H) for (let count = 0; count < value; count++) {
          let value5 = arg.parts[count];
          value5 instanceof Class_C && value5.type == const_H && (value5.side = 0);
        }
        return value4.to;
      }
    }
    return -1;
  }
};

function fn_Pt(arg, arg2, arg3, arg4, arg5) {
  let {
      text
    } = arg,
    value = arg.char(arg5),
    to = arg5;
  if (arg2.unshift(fn_g2(const_u.LinkMark, arg4, arg4 + (arg3 == const_u.Image ? 2 : 1))), arg2.push(fn_g2(const_u.LinkMark, arg5 - 1, arg5)), value == 40) {
    let value2 = arg.skipSpace(arg5 + 1),
      value3 = fn_Qe(text, value2 - arg.offset, arg.offset),
      value4;
    value3 && (value2 = arg.skipSpace(value3.to), value2 != value3.to && (value4 = fn_Ze2(text, value2 - arg.offset, arg.offset), value4 && (value2 = arg.skipSpace(value4.to)))), arg.char(value2) == 41 && (arg2.push(fn_g2(const_u.LinkMark, arg5, arg5 + 1)), to = value2 + 1, value3 && arg2.push(value3), value4 && arg2.push(value4), arg2.push(fn_g2(const_u.LinkMark, value2, to)));
  } else if (value == 91) {
    let value2 = fn_Ve(text, arg5 - arg.offset, arg.offset, !1);
    value2 && (arg2.push(value2), to = value2.to);
  }
  return fn_g2(arg3, arg4, to, arg2);
}

function fn_Qe(arg, arg2, arg3) {
  if (arg.charCodeAt(arg2) == 60) {
    for (let value = arg2 + 1, value2 = !1; value < arg.length; value++) {
      let value3 = arg.charCodeAt(value);
      if (value3 == 62 && !value2) return fn_g2(const_u.URL, arg2 + arg3, value + 1 + arg3);
      if (value3 == 60 && !value2 || value3 == 10) return !1;
      value2 = value3 == 92;
    }
    return null;
  } else {
    let count = 0,
      value = arg2;
    for (let value2 = !1; value < arg.length; value++) {
      let value3 = arg.charCodeAt(value);
      if (fn_A(value3)) break;
      if (value2) value2 = !1;else if (value3 == 40) count++;else if (value3 == 41) {
        if (!count) break;
        count--;
      } else value3 == 92 && (value2 = !0);
    }
    return value > arg2 ? fn_g2(const_u.URL, arg2 + arg3, value + arg3) : value == arg.length ? null : !1;
  }
}

function fn_Ze2(arg, arg2, arg3) {
  let value = arg.charCodeAt(arg2);
  if (value != 39 && value != 34 && value != 40) return !1;
  let value2 = value == 40 ? 41 : value;
  for (let value3 = arg2 + 1, value4 = !1; value3 < arg.length; value3++) {
    let value5 = arg.charCodeAt(value3);
    if (value4) value4 = !1;else {
      if (value5 == value2) return fn_g2(const_u.LinkTitle, arg2 + arg3, value3 + 1 + arg3);
      value5 == 92 && (value4 = !0);
    }
  }
  return null;
}

function fn_Ve(arg, arg2, arg3, arg4) {
  for (let value = !1, value2 = arg2 + 1, value3 = Math.min(arg.length, value2 + 999); value2 < value3; value2++) {
    let value4 = arg.charCodeAt(value2);
    if (value) value = !1;else {
      if (value4 == 93) return arg4 ? !1 : fn_g2(const_u.LinkLabel, arg2 + arg3, value2 + 1 + arg3);
      if (arg4 && !fn_A(value4) && (arg4 = !1), value4 == 91) return !1;
      value4 == 92 && (value = !0);
    }
  }
  return null;
}

class Class_S {
  constructor(parser, text, offset) {
    this.parser = parser, this.text = text, this.offset = offset, this.parts = [];
  }
  char(arg) {
    return arg >= this.end ? -1 : this.text.charCodeAt(arg - this.offset);
  }
  get end() {
    return this.offset + this.text.length;
  }
  slice(arg, arg2) {
    return this.text.slice(arg - this.offset, arg2 - this.offset);
  }
  append(arg) {
    return this.parts.push(arg), arg.to;
  }
  addDelimiter(arg, arg2, arg3, arg4, arg5) {
    return this.append(new Class_C(arg, arg2, arg3, (arg4 ? 1 : 0) | (arg5 ? 2 : 0)));
  }
  get hasOpenLink() {
    for (let value = this.parts.length - 1; value >= 0; value--) {
      let value2 = this.parts[value];
      if (value2 instanceof Class_C && (value2.type == const_H || value2.type == const_q)) return !0;
    }
    return !1;
  }
  addElement(arg) {
    return this.append(arg);
  }
  resolveMarkers(arg) {
    for (let value = arg; value < this.parts.length; value++) {
      let value2 = this.parts[value];
      if (!(value2 instanceof Class_C && value2.type.resolve && value2.side & 2)) continue;
      let value3 = value2.type == const_le || value2.type == const_he,
        value4 = value2.to - value2.from,
        value5,
        value6 = value - 1;
      for (; value6 >= arg; value6--) {
        let value8 = this.parts[value6];
        if (value8 instanceof Class_C && value8.side & 1 && value8.type == value2.type && !(value3 && (value2.side & 1 || value8.side & 2) && (value8.size + value2.size) % 3 == 0 && (value8.size % 3 || value2.size % 3))) {
          value5 = value8;
          break;
        }
      }
      if (!value5) continue;
      let resolve = value2.type.resolve,
        list2 = [],
        from = value5.from,
        to = value2.to;
      if (value3) {
        let value8 = Math.min(2, value5.to - value5.from, value4);
        from = value5.to - value8, to = value2.from + value8, resolve = value8 == 1 ? "Emphasis" : "StrongEmphasis";
      }
      value5.type.mark && list2.push(this.elt(value5.type.mark, from, value5.to));
      for (let value8 = value6 + 1; value8 < value; value8++) this.parts[value8] instanceof Class_D && list2.push(this.parts[value8]), this.parts[value8] = null;
      value2.type.mark && list2.push(this.elt(value2.type.mark, value2.from, to));
      let value7 = this.elt(resolve, from, to, list2);
      this.parts[value6] = value3 && value5.from != from ? new Class_C(value5.type, value5.from, from, value5.side, value5.size) : null, (this.parts[value] = value3 && value2.to != to ? new Class_C(value2.type, to, value2.to, value2.side, value2.size) : null) ? this.parts.splice(value, 0, value7) : this.parts[value] = value7;
    }
    let list = [];
    for (let value = arg; value < this.parts.length; value++) {
      let value2 = this.parts[value];
      value2 instanceof Class_D && list.push(value2);
    }
    return list;
  }
  findOpeningDelimiter(arg) {
    for (let value = this.parts.length - 1; value >= 0; value--) {
      let value2 = this.parts[value];
      if (value2 instanceof Class_C && value2.type == arg && value2.side & 1) return value;
    }
    return null;
  }
  takeContent(length) {
    let value = this.resolveMarkers(length);
    return this.parts.length = length, value;
  }
  getDelimiterAt(arg) {
    let value = this.parts[arg];
    return value instanceof Class_C ? value : null;
  }
  skipSpace(arg) {
    return fn_R(this.text, arg - this.offset) + this.offset;
  }
  elt(arg, arg2, arg3, arg4) {
    return typeof arg == "string" ? fn_g2(this.parser.getNodeType(arg), arg2, arg3, arg4) : new Class_qe(arg, arg2);
  }
}

Class_S.linkStart = const_H, Class_S.imageStart = const_q, Class_S.emphasisAsterisk = const_he, Class_S.emphasisUnderscore = const_le;

function fn_ne2(arg, arg2) {
  if (!arg2.length) return arg;
  if (!arg.length) return arg2;
  let value = arg.slice(),
    count = 0;
  for (let item of arg2) {
    for (; count < value.length && value[count].to < item.to;) count++;
    if (count < value.length && value[count].from < item.from) {
      let value2 = value[count];
      value2 instanceof Class_D && (value[count] = new Class_D(value2.type, value2.from, value2.to, fn_ne2(value2.children, [item])));
    } else value.splice(count++, 0, item);
  }
  return value;
}

const const_Ge = [const_u.CodeBlock, const_u.ListItem, const_u.OrderedList, const_u.BulletList];

class Class_vt {
  constructor(fragments, input) {
    this.fragments = fragments, this.input = input, this.i = 0, this.fragment = null, this.fragmentEnd = -1, this.cursor = null, fragments.length && (this.fragment = fragments[this.i++]);
  }
  nextFragment() {
    this.fragment = this.i < this.fragments.length ? this.fragments[this.i++] : null, this.cursor = null, this.fragmentEnd = -1;
  }
  moveTo(arg, arg2) {
    for (; this.fragment && this.fragment.to <= arg;) this.nextFragment();
    if (!this.fragment || this.fragment.from > (arg ? arg - 1 : 0)) return !1;
    if (this.fragmentEnd < 0) {
      let to = this.fragment.to;
      for (; to > 0 && this.input.read(to - 1, to) != `
`;) to--;
      this.fragmentEnd = to ? to - 1 : 0;
    }
    let cursor = this.cursor;
    cursor || (cursor = this.cursor = this.fragment.tree.cursor(const_w.IncludeAnonymous | const_w.IgnoreMounts), cursor.firstChild());
    let value = arg + this.fragment.offset;
    for (; cursor.to <= value;) if (!cursor.parent()) return !1;
    for (;;) {
      if (cursor.from >= value) return this.fragment.from <= arg2;
      if (!cursor.childAfter(value)) return !1;
    }
  }
  matches(arg) {
    let tree = this.cursor.tree;
    for (; tree && tree.type.isAnonymous && tree.children[0] instanceof Class_j;) tree = tree.children[0];
    return tree && tree.prop(Class_A.contextHash) == arg;
  }
  takeNodes(arg) {
    let cursor = this.cursor,
      offset = this.fragment.offset,
      value = this.fragmentEnd - (this.fragment.openEnd ? 1 : 0),
      absoluteLineStart = arg.absoluteLineStart,
      value2 = absoluteLineStart,
      length = arg.block.children.length,
      value3 = arg.lineStart - arg.block.from >> 2,
      value4 = value2,
      length2 = length;
    e: for (;;) {
      if (cursor.to - offset > Math.min(value, arg.to) || cursor.type.isAnonymous && cursor.tree && (cursor.to - cursor.from > value3 || !fn_yt(cursor.tree))) {
        if (cursor.type.isAnonymous && cursor.firstChild()) continue;
        break;
      }
      let value5 = fn_Ke2(cursor.from - offset, arg.ranges);
      if (cursor.to - offset <= arg.ranges[arg.rangeI].to) arg.addNode(cursor.tree, value5);else {
        let value6 = new Class_j(arg.parser.nodeSet.types[const_u.Paragraph], [], [], 0, arg.block.hashProp);
        arg.reusePlaceholders.set(value6, cursor.tree), arg.addNode(value6, value5);
      }
      for ((cursor.type.isAnonymous || cursor.type.is("Block")) && (cursor.type.isAnonymous || const_Ge.indexOf(cursor.type.id) < 0 ? (value2 = cursor.to - offset, length = arg.block.children.length) : (value2 = value4, length = length2), value4 = cursor.to - offset, length2 = arg.block.children.length);;) {
        if (cursor.nextSibling()) continue e;
        if (!cursor.parent() || !cursor.type.isAnonymous) break e;
      }
    }
    for (; arg.block.children.length > length;) arg.block.children.pop(), arg.block.positions.pop();
    return value2 - absoluteLineStart;
  }
}

function fn_yt(arg) {
  for (; arg.type.isAnonymous;) {
    let value = arg.children[arg.children.length - 1];
    if (value instanceof Class_j) arg = value;else return !1;
  }
  return arg.type.is("Block") && const_Ge.indexOf(arg.type.id) < 0;
}

function fn_Ke2(arg, arg2) {
  let value = arg;
  for (let count = 1; count < arg2.length; count++) {
    let to = arg2[count - 1].to,
      from = arg2[count].from;
    to < arg && (value -= from - to);
  }
  return value;
}

const const_Nt = styleTags({
  "Blockquote/...": tags.quote,
  HorizontalRule: tags.contentSeparator,
  "ATXHeading1/... SetextHeading1/...": tags.heading1,
  "ATXHeading2/... SetextHeading2/...": tags.heading2,
  "ATXHeading3/...": tags.heading3,
  "ATXHeading4/...": tags.heading4,
  "ATXHeading5/...": tags.heading5,
  "ATXHeading6/...": tags.heading6,
  "Comment CommentBlock": tags.comment,
  Escape: tags.escape,
  Entity: tags.character,
  "Emphasis/...": tags.emphasis,
  "StrongEmphasis/...": tags.strong,
  "Link/... Image/...": tags.link,
  "OrderedList/... BulletList/...": tags.list,
  "BlockQuote/...": tags.quote,
  "InlineCode CodeText": tags.monospace,
  "URL Autolink": tags.url,
  "HeaderMark HardBreak QuoteMark ListMark LinkMark EmphasisMark CodeMark": tags.processingInstruction,
  "CodeInfo LinkLabel": tags.labelName,
  LinkTitle: tags.string,
  Paragraph: tags.content
});

const const_Ot = new Class_V(new Class_Fe(const_je).extend(const_Nt), Object.keys(const_U2).map(item => const_U2[item]), Object.keys(const_U2).map(item => const_Se[item]), Object.keys(const_U2), const_Et, const_ye, Object.keys(const_K).map(item => const_K[item]), Object.keys(const_K), []);

function fn_Rt(arg, arg2, arg3) {
  let list = [];
  for (let firstChild = arg.firstChild, from = arg2;; firstChild = firstChild.nextSibling) {
    let to = firstChild ? firstChild.from : arg3;
    if (to > from && list.push({
      from,
      to
    }), !firstChild) break;
    from = firstChild.to;
  }
  return list;
}

function fn_zt(arg) {
  let {
    codeParser,
    htmlParser
  } = arg;
  return {
    wrap: fn_xt((arg2, arg3) => {
      let id = arg2.type.id;
      if (codeParser && (id == const_u.CodeBlock || id == const_u.FencedCode)) {
        let value = "";
        if (id == const_u.FencedCode) {
          let child = arg2.node.getChild(const_u.CodeInfo);
          child && (value = arg3.read(child.from, child.to));
        }
        let parser = codeParser(value);
        if (parser) return {
          parser,
          overlay: arg4 => arg4.type.id == const_u.CodeText,
          bracketed: id == const_u.FencedCode
        };
      } else if (htmlParser && (id == const_u.HTMLBlock || id == const_u.HTMLTag || id == const_u.CommentBlock)) return {
        parser: htmlParser,
        overlay: fn_Rt(arg2.node, arg2.from, arg2.to)
      };
      return null;
    })
  };
}

const const_Tt = {
  resolve: "Strikethrough",
  mark: "StrikethroughMark"
};

const const_Dt = {
  defineNodes: [{
    name: "Strikethrough",
    style: {
      "Strikethrough/...": tags.strikethrough
    }
  }, {
    name: "StrikethroughMark",
    style: tags.processingInstruction
  }],
  parseInline: [{
    name: "Strikethrough",
    parse(arg, arg2, arg3) {
      if (arg2 != 126 || arg.char(arg3 + 1) != 126 || arg.char(arg3 + 2) == 126) return -1;
      let value = arg.slice(arg3 - 1, arg3),
        value2 = arg.slice(arg3 + 2, arg3 + 3),
        value3 = /\s|^$/.test(value),
        value4 = /\s|^$/.test(value2),
        value5 = const_F.test(value),
        value6 = const_F.test(value2);
      return arg.addDelimiter(const_Tt, arg3, arg3 + 2, !value4 && (!value6 || value3 || value5), !value3 && (!value5 || value4 || value6));
    },
    after: "Emphasis"
  }]
};

function fn_z(arg, arg2, arg3 = 0, arg4, arg5 = 0) {
  let count = 0,
    value = !0,
    value2 = -1,
    value3 = -1,
    value4 = !1,
    fn = () => {
      arg4.push(arg.elt("TableCell", arg5 + value2, arg5 + value3, arg.parser.parseInline(arg2.slice(value2, value3), arg5 + value2)));
    };
  for (let value5 = arg3; value5 < arg2.length; value5++) {
    let value6 = arg2.charCodeAt(value5);
    value6 == 124 && !value4 ? ((!value || value2 > -1) && count++, value = !1, arg4 && (value2 > -1 && fn(), arg4.push(arg.elt("TableDelimiter", value5 + arg5, value5 + arg5 + 1))), value2 = value3 = -1) : (value4 || value6 != 32 && value6 != 9) && (value2 < 0 && (value2 = value5), value3 = value5 + 1), value4 = !value4 && value6 == 92;
  }
  return value2 > -1 && (count++, arg4 && fn()), count;
}

function fn_be(arg, arg2) {
  for (let value = arg2; value < arg.length; value++) {
    let value2 = arg.charCodeAt(value);
    if (value2 == 124) return !0;
    value2 == 92 && value++;
  }
  return !1;
}

const const_Je2 = /^[>\s]*\|?(\s*:?-+:?\s*\|)+(\s*:?-+:?\s*)?$/;

class Class_we {
  constructor() {
    this.rows = null;
  }
  nextLine(arg, arg2, arg3) {
    if (this.rows == null) {
      this.rows = !1;
      let value;
      if ((arg2.next == 45 || arg2.next == 58 || arg2.next == 124) && const_Je2.test(value = arg2.text.slice(arg2.pos))) {
        let list = [];
        fn_z(arg, arg3.content, 0, list, arg3.start) == fn_z(arg, value, 0) && (this.rows = [arg.elt("TableHeader", arg3.start, arg3.start + arg3.content.length, list), arg.elt("TableDelimiter", arg.lineStart + arg2.pos, arg.lineStart + arg2.text.length)]);
      }
    } else if (this.rows) {
      let list = [];
      fn_z(arg, arg2.text, arg2.pos, list, arg.lineStart), this.rows.push(arg.elt("TableRow", arg.lineStart + arg2.pos, arg.lineStart + arg2.text.length, list));
    }
    return !1;
  }
  finish(arg, arg2) {
    return this.rows ? (arg.addLeafElement(arg2, arg.elt("Table", arg2.start, arg2.start + arg2.content.length, this.rows)), !0) : !1;
  }
}

const const_Ft = {
  defineNodes: [{
    name: "Table",
    block: !0
  }, {
    name: "TableHeader",
    style: {
      "TableHeader/...": tags.heading
    }
  }, "TableRow", {
    name: "TableCell",
    style: tags.content
  }, {
    name: "TableDelimiter",
    style: tags.processingInstruction
  }],
  parseBlock: [{
    name: "Table",
    leaf(arg, arg2) {
      return fn_be(arg2.content, 0) ? new Class_we() : null;
    },
    endLeaf(arg, arg2, arg3) {
      if (arg3.parsers.some(parser => parser instanceof Class_we) || !fn_be(arg2.text, arg2.basePos)) return !1;
      let value = arg.peekLine();
      return const_Je2.test(value) && fn_z(arg, arg2.text, arg2.basePos) == fn_z(arg, value, arg2.basePos);
    },
    before: "SetextHeading"
  }]
};

class Class_Xt2 {
  nextLine() {
    return !1;
  }
  finish(arg, arg2) {
    return arg.addLeafElement(arg2, arg.elt("Task", arg2.start, arg2.start + arg2.content.length, [arg.elt("TaskMarker", arg2.start, arg2.start + 3), ...arg.parser.parseInline(arg2.content.slice(3), arg2.start + 3)])), !0;
  }
}

const const_St = {
  defineNodes: [{
    name: "Task",
    block: !0,
    style: tags.list
  }, {
    name: "TaskMarker",
    style: tags.atom
  }],
  parseBlock: [{
    name: "TaskList",
    leaf(arg, arg2) {
      return /^\[[ xX]\][ \t]/.test(arg2.content) && arg.parentType().name == "ListItem" ? new Class_Xt2() : null;
    },
    after: "SetextHeading"
  }]
};

const const_Se2 = /(www\.)|(https?:\/\/)|([\w.+-]{1,100}@)|(mailto:|xmpp:)/gy;

const const_Ce = /[\w-]+(\.[\w-]+)+(:\d+)?(\/[^\s<]*)?/gy;

const const_Ut = /[\w-]+\.[\w-]+($|[/:])/;

const const_Ae = /[\w.+-]+@[\w-]+(\.[\w.-]+)+/gy;

const const_xe = /\/[a-zA-Z\d@.]+/gy;

function fn_Ie2(arg, arg2, arg3, arg4) {
  let count = 0;
  for (let value = arg2; value < arg3; value++) arg[value] == arg4 && count++;
  return count;
}

function fn_jt(arg, lastIndex) {
  const_Ce.lastIndex = lastIndex;
  let value = const_Ce.exec(arg);
  if (!value || const_Ut.exec(value[0])[0].indexOf("_") > -1) return -1;
  let value2 = lastIndex + value[0].length;
  for (;;) {
    let value3 = arg[value2 - 1],
      value4;
    if (/[?!.,:*_~]/.test(value3) || value3 == ")" && fn_Ie2(arg, lastIndex, value2, ")") > fn_Ie2(arg, lastIndex, value2, "(")) value2--;else if (value3 == ";" && (value4 = /&(?:#\d+|#x[a-f\d]+|\w+);$/.exec(arg.slice(lastIndex, value2)))) value2 = lastIndex + value4.index;else break;
  }
  return value2;
}

function fn_Be2(arg, lastIndex) {
  const_Ae.lastIndex = lastIndex;
  let value = const_Ae.exec(arg);
  if (!value) return -1;
  let value2 = value[0][value[0].length - 1];
  return value2 == "_" || value2 == "-" ? -1 : lastIndex + value[0].length - (value2 == "." ? 1 : 0);
}

const const__t = {
  parseInline: [{
    name: "Autolink",
    parse(arg, arg2, arg3) {
      let lastIndex = arg3 - arg.offset;
      if (lastIndex && /\w/.test(arg.text[lastIndex - 1])) return -1;
      const_Se2.lastIndex = lastIndex;
      let value = const_Se2.exec(arg.text),
        lastIndex2 = -1;
      if (!value) return -1;
      if (value[1] || value[2]) {
        if (lastIndex2 = fn_jt(arg.text, lastIndex + value[0].length), lastIndex2 > -1 && arg.hasOpenLink) {
          let value2 = /([^\[\]]|\[[^\]]*\])*/.exec(arg.text.slice(lastIndex, lastIndex2));
          lastIndex2 = lastIndex + value2[0].length;
        }
      } else value[3] ? lastIndex2 = fn_Be2(arg.text, lastIndex) : (lastIndex2 = fn_Be2(arg.text, lastIndex + value[0].length), lastIndex2 > -1 && value[0] == "xmpp:" && (const_xe.lastIndex = lastIndex2, value = const_xe.exec(arg.text), value && (lastIndex2 = value.index + value[0].length)));
      return lastIndex2 < 0 ? -1 : (arg.addElement(arg.elt("URL", arg3, lastIndex2 + arg.offset)), lastIndex2 + arg.offset);
    }
  }]
};

const const_qt = [const_Ft, const_St, const_Dt, const__t];

function fn_Ye(arg, arg2, arg3) {
  return (arg4, arg5, arg6) => {
    if (arg5 != arg || arg4.char(arg6 + 1) == arg) return -1;
    let list = [arg4.elt(arg3, arg6, arg6 + 1)];
    for (let value = arg6 + 1; value < arg4.end; value++) {
      let value2 = arg4.char(value);
      if (value2 == arg) return arg4.addElement(arg4.elt(arg2, arg6, value + 1, list.concat(arg4.elt(arg3, value, value + 1))));
      if (value2 == 92 && list.push(arg4.elt("Escape", value, value++ + 2)), fn_A(value2)) break;
    }
    return -1;
  };
}

const const_Qt2 = {
  defineNodes: [{
    name: "Superscript",
    style: tags.special(tags.content)
  }, {
    name: "SuperscriptMark",
    style: tags.processingInstruction
  }],
  parseInline: [{
    name: "Superscript",
    parse: fn_Ye(94, "Superscript", "SuperscriptMark")
  }]
};

const const_Zt = {
  defineNodes: [{
    name: "Subscript",
    style: tags.special(tags.content)
  }, {
    name: "SubscriptMark",
    style: tags.processingInstruction
  }],
  parseInline: [{
    name: "Subscript",
    parse: fn_Ye(126, "Subscript", "SubscriptMark")
  }]
};

const const_Vt = {
  defineNodes: [{
    name: "Emoji",
    style: tags.character
  }],
  parseInline: [{
    name: "Emoji",
    parse(arg, arg2, arg3) {
      let value;
      return arg2 != 58 || !(value = /^[a-zA-Z_0-9]+:/.exec(arg.slice(arg3 + 1, arg.end))) ? -1 : arg.addElement(arg.elt("Emoji", arg3, arg3 + 1 + value[0].length));
    }
  }]
};

const Document = fn_wa({
  commentTokens: {
    block: {
      open: "<!--",
      close: "-->"
    }
  }
});

const const_et2 = new Class_A();

const const_tt2 = const_Ot.configure({
  props: [const_rf.add(arg => !arg.is("Block") || arg.is("Document") || fn_se(arg) != null || fn_Gt(arg) ? void 0 : (arg2, arg3) => ({
    from: arg3.doc.lineAt(arg2.from).to,
    to: arg2.to
  })), const_et2.add(fn_se), const_Ca.add({
    Document: () => null
  }), const_Ut2.add({
    Document
  })]
});

function fn_se(arg) {
  let value = /^(?:ATX|Setext)Heading(\d)$/.exec(arg.name);
  return value ? +value[1] : void 0;
}

function fn_Gt(arg) {
  return arg.name == "OrderedList" || arg.name == "BulletList";
}

function fn_Kt(arg, arg2) {
  let value = arg;
  for (;;) {
    let nextSibling = value.nextSibling,
      value2;
    if (!nextSibling || (value2 = fn_se(nextSibling.type)) != null && value2 <= arg2) break;
    value = nextSibling;
  }
  return value.to;
}

const const_Jt = const_nf.of((arg, arg2, from) => {
  for (let parent = fn_Vt(arg).resolveInner(from, -1); parent && !(parent.from < arg2); parent = parent.parent) {
    let value = parent.type.prop(const_et2);
    if (value == null) continue;
    let to = fn_Kt(parent, value);
    if (to > from) return {
      from,
      to
    };
  }
  return null;
});

function fn_fe(arg) {
  return new Class_nt2(Document, arg, [], "markdown");
}

export const const_Yt = fn_fe(const_tt2);

const const_Wt = const_tt2.configure([const_qt, const_Zt, const_Qt2, const_Vt, {
  props: [const_rf.add({
    Table: (arg, arg2) => ({
      from: arg2.doc.lineAt(arg.from).to,
      to: arg.to
    })
  })]
}]);

export const const_Q2 = fn_fe(const_Wt);

function fn_er(arg, arg2) {
  return arg3 => {
    if (arg3 && arg) {
      let value = null;
      if (arg3 = /\S*/.exec(arg3)[0], typeof arg == "function" ? value = arg(arg3) : value = Class_xo2.matchLanguageName(arg, arg3, !0), value instanceof Class_xo2) return value.support ? value.support.language.parser : Class_pi.getSkippingParser(value.load());
      if (value) return value.parser;
    }
    return arg2 ? arg2.parser : null;
  };
}

class Class_J {
  constructor(node, from, to, spaceBefore, spaceAfter, type, item) {
    this.node = node, this.from = from, this.to = to, this.spaceBefore = spaceBefore, this.spaceAfter = spaceAfter, this.type = type, this.item = item;
  }
  blank(arg, arg2 = !0) {
    let value = this.spaceBefore + (this.node.name == "Blockquote" ? ">" : "");
    if (arg != null) {
      for (; value.length < arg;) value += " ";
      return value;
    } else {
      for (let value2 = this.to - this.from - value.length - this.spaceAfter.length; value2 > 0; value2--) value += " ";
      return value + (arg2 ? this.spaceAfter : "");
    }
  }
  marker(arg, arg2) {
    let value = this.node.name == "OrderedList" ? String(+fn_nt(this.item, arg)[2] + arg2) : "";
    return this.spaceBefore + value + this.type + this.spaceAfter;
  }
}

function fn_rt2(arg, arg2) {
  let list = [],
    list2 = [];
  for (let parent = arg; parent; parent = parent.parent) {
    if (parent.name == "FencedCode") return list2;
    (parent.name == "ListItem" || parent.name == "Blockquote") && list.push(parent);
  }
  for (let value = list.length - 1; value >= 0; value--) {
    let value2 = list[value],
      value3,
      value4 = arg2.lineAt(value2.from),
      value5 = value2.from - value4.from;
    if (value2.name == "Blockquote" && (value3 = /^ *>( ?)/.exec(value4.text.slice(value5)))) list2.push(new Class_J(value2, value5, value5 + value3[0].length, "", value3[1], ">", null));else if (value2.name == "ListItem" && value2.parent.name == "OrderedList" && (value3 = /^( *)\d+([.)])( *)/.exec(value4.text.slice(value5)))) {
      let value6 = value3[3],
        length = value3[0].length;
      value6.length >= 4 && (value6 = value6.slice(0, value6.length - 4), length -= 4), list2.push(new Class_J(value2.parent, value5, value5 + length, value3[1], value6, value3[2], value2));
    } else if (value2.name == "ListItem" && value2.parent.name == "BulletList" && (value3 = /^( *)([-+*])( {1,4}\[[ xX]\])?( +)/.exec(value4.text.slice(value5)))) {
      let value6 = value3[4],
        length = value3[0].length;
      value6.length > 4 && (value6 = value6.slice(0, value6.length - 4), length -= 4);
      let value7 = value3[2];
      value3[3] && (value7 += value3[3].replace(/[xX]/, " ")), list2.push(new Class_J(value2.parent, value5, value5 + length, value3[1], value6, value7, value2));
    }
  }
  return list2;
}

function fn_nt(arg, arg2) {
  return /^(\s*)(\d+)(?=[.)])/.exec(arg2.sliceString(arg.from, arg.from + 10));
}

function fn_Y(arg, arg2, arg3, arg4 = 0) {
  for (let value = -1, value2 = arg;;) {
    if (value2.name == "ListItem") {
      let value3 = fn_nt(value2, arg2),
        value4 = +value3[2];
      if (value >= 0) {
        if (value4 != value + 1) return;
        arg3.push({
          from: value2.from + value3[1].length,
          to: value2.from + value3[0].length,
          insert: String(value + 2 + arg4)
        });
      }
      value = value4;
    }
    let nextSibling = value2.nextSibling;
    if (!nextSibling) break;
    value2 = nextSibling;
  }
}

function fn_ue2(arg, arg2) {
  let length = /^[ \t]*/.exec(arg)[0].length;
  if (!length || arg2.facet(const_yo) != "	") return arg;
  let value = fn_rl(arg, 4, length),
    value2 = "";
  for (let value3 = value; value3 > 0;) value3 >= 4 ? (value2 += "	", value3 -= 4) : (value2 += " ", value3--);
  return value2 + arg.slice(length);
}

export const fn_tr = (arg = {}) => ({
  state,
  dispatch
}) => {
  let value = fn_Vt(state),
    {
      doc
    } = state,
    value2 = null,
    value3 = state.changeByRange(range => {
      if (!range.empty || !const_Q2.isActiveAt(state, range.from, -1) && !const_Q2.isActiveAt(state, range.from, 1)) return value2 = {
        range
      };
      let from = range.from,
        value4 = doc.lineAt(from),
        value5 = fn_rt2(value.resolveInner(from, -1), doc);
      for (; value5.length && value5[value5.length - 1].from > from - value4.from;) value5.pop();
      if (!value5.length) return value2 = {
        range
      };
      let value6 = value5[value5.length - 1];
      if (value6.to - value6.spaceAfter.length > from - value4.from) return value2 = {
        range
      };
      let value7 = from >= value6.to - value6.spaceAfter.length && !/\S/.test(value4.text.slice(value6.to));
      if (value6.item && value7) {
        if (value6.item.from < value4.from && !/^[\s>]*$/.test(value4.text.slice(0, value6.to))) return value2 = {
          range
        };
        let firstChild = value6.node.firstChild,
          child = value6.node.getChild("ListItem", "ListItem");
        if (firstChild.to >= from || child && child.to < from || value4.from > 0 && !/[^\s>]/.test(doc.lineAt(value4.from - 1).text) || arg.nonTightLists === !1) {
          let value9 = value5.length > 1 ? value5[value5.length - 2] : null,
            from3,
            insert = "";
          value9 && value9.item ? (from3 = value4.from + value9.from, insert = value9.marker(doc, 1)) : from3 = value4.from + (value9 ? value9.to : 0);
          let changes2 = [{
            from: from3,
            to: from,
            insert
          }];
          return value6.node.name == "OrderedList" && fn_Y(value6.item, doc, changes2, -2), value9 && value9.node.name == "OrderedList" && fn_Y(value9.item, doc, changes2), {
            range: Class_w.cursor(from3 + insert.length),
            changes: changes2
          };
        } else {
          let value9 = fn_Me2(value5, state, value4);
          return {
            range: Class_w.cursor(from + value9.length + 1),
            changes: {
              from: value4.from,
              insert: value9 + state.lineBreak
            }
          };
        }
      }
      if (value6.node.name == "Blockquote" && value7 && value4.from) {
        let value9 = doc.lineAt(value4.from - 1),
          value10 = />\s*$/.exec(value9.text);
        if (value10 && value10.index == value6.from) {
          let changes2 = state.changes([{
            from: value9.from + value10.index,
            to: value9.to
          }, {
            from: value4.from + value6.from,
            to: value4.to
          }]);
          return {
            range: range.map(changes2),
            changes: changes2
          };
        }
      }
      let changes = [];
      value6.node.name == "OrderedList" && fn_Y(value6.item, doc, changes);
      let item = value6.item && value6.item.from < value4.from,
        value8 = "";
      if (!item || /^[\s\d.)\-+*>]*/.exec(value4.text)[0].length >= value6.to) for (let count = 0, value9 = value5.length - 1; count <= value9; count++) value8 += count == value9 && !item ? value5[count].marker(doc, 1) : value5[count].blank(count < value9 ? fn_rl(value4.text, 4, value5[count + 1].from) - value8.length : null);
      let from2 = from;
      for (; from2 > value4.from && /\s/.test(value4.text.charAt(from2 - value4.from - 1));) from2--;
      return value8 = fn_ue2(value8, state), fn_nr(value6.node, state.doc) && (value8 = fn_Me2(value5, state, value4) + state.lineBreak + value8), changes.push({
        from: from2,
        to: from,
        insert: state.lineBreak + value8
      }), {
        range: Class_w.cursor(from2 + value8.length + 1),
        changes
      };
    });
  return value2 ? !1 : (dispatch(state.update(value3, {
    scrollIntoView: !0,
    userEvent: "input"
  })), !0);
};

export const run = fn_tr();

function fn_Ee(arg) {
  return arg.name == "QuoteMark" || arg.name == "ListMark";
}

function fn_nr(arg, arg2) {
  if (arg.name != "OrderedList" && arg.name != "BulletList") return !1;
  let firstChild = arg.firstChild,
    child = arg.getChild("ListItem", "ListItem");
  if (!child) return !1;
  let value = arg2.lineAt(firstChild.to),
    value2 = arg2.lineAt(child.from),
    value3 = /^[\s>]*$/.test(value.text);
  return value.number + (value3 ? 0 : 1) < value2.number;
}

function fn_Me2(arg, arg2, arg3) {
  let value = "";
  for (let count = 0, value2 = arg.length - 2; count <= value2; count++) value += arg[count].blank(count < value2 ? fn_rl(arg3.text, 4, arg[count + 1].from) - value.length : null, count < value2);
  return fn_ue2(value, arg2);
}

function fn_sr(arg, arg2) {
  let lastChild = arg.resolveInner(arg2, -1),
    from = arg2;
  fn_Ee(lastChild) && (from = lastChild.from, lastChild = lastChild.parent);
  for (let value; value = lastChild.childBefore(from);) if (fn_Ee(value)) from = value.from;else if (value.name == "OrderedList" || value.name == "BulletList") lastChild = value.lastChild, from = lastChild.to;else break;
  return lastChild;
}

export const run2 = ({
  state,
  dispatch
}) => {
  let value = fn_Vt(state),
    value2 = null,
    value3 = state.changeByRange(range => {
      let from = range.from,
        {
          doc
        } = state;
      if (range.empty && const_Q2.isActiveAt(state, range.from)) {
        let value4 = doc.lineAt(from),
          value5 = fn_rt2(fn_sr(value, from), doc);
        if (value5.length) {
          let value6 = value5[value5.length - 1],
            value7 = value6.to - value6.spaceAfter.length + (value6.spaceAfter ? 1 : 0);
          if (from - value4.from > value7 && !/\S/.test(value4.text.slice(value7, from - value4.from))) return {
            range: Class_w.cursor(value4.from + value7),
            changes: {
              from: value4.from + value7,
              to: from
            }
          };
          if (from - value4.from == value7 && (value6.item && value4.from <= value6.item.from || /^[\s>]*$/.test(value4.text.slice(0, value6.to)))) {
            let from2 = value4.from + value6.from;
            if (value6.item && value6.node.from < value6.item.from && /\S/.test(value4.text.slice(value6.from, value6.to))) {
              let insert = value6.blank(fn_rl(value4.text, 4, value6.to) - fn_rl(value4.text, 4, value6.from));
              return from2 == value4.from && (insert = fn_ue2(insert, state)), {
                range: Class_w.cursor(from2 + insert.length),
                changes: {
                  from: from2,
                  to: value4.from + value6.to,
                  insert
                }
              };
            }
            if (from2 < from) return {
              range: Class_w.cursor(from2),
              changes: {
                from: from2,
                to: from
              }
            };
          }
        }
      }
      return value2 = {
        range
      };
    });
  return value2 ? !1 : (dispatch(state.update(value3, {
    scrollIntoView: !0,
    userEvent: "delete"
  })), !0);
};

export const const_or = [{
  key: "Enter",
  run
}, {
  key: "Backspace",
  run: run2
}];

const extensions = fn_Ct({
  matchClosingTags: !1
});

export function fn_kr(arg = {}) {
  let {
    codeLanguages,
    defaultCodeLanguage,
    addKeymap = !0,
    base: {
      parser
    } = const_Yt,
    completeHTMLTags = !0,
    pasteURLAsLink = !0,
    htmlTagLanguage = extensions
  } = arg;
  if (!(parser instanceof Class_V)) throw new RangeError("Base parser provided to `markdown` should be a Markdown parser");
  let value = arg.extensions ? [arg.extensions] : [],
    list = [htmlTagLanguage.support, const_Jt],
    language;
  pasteURLAsLink && list.push(const_inputPaste), defaultCodeLanguage instanceof Class_Qa2 ? (list.push(defaultCodeLanguage.support), language = defaultCodeLanguage.language) : defaultCodeLanguage && (language = defaultCodeLanguage);
  let codeParser = codeLanguages || language ? fn_er(codeLanguages, language) : void 0;
  value.push(fn_zt({
    codeParser,
    htmlParser: htmlTagLanguage.language.parser
  })), addKeymap && list.push(const_mi.high(const_Yh.of(const_or)));
  let value2 = fn_fe(parser.configure(value));
  return completeHTMLTags && list.push(value2.data.of({
    autocomplete
  })), new Class_Qa2(value2, list);
}

function autocomplete(arg) {
  let {
      state,
      pos
    } = arg,
    value = /<[:\-\.\w\u00b7-\uffff]*$/.exec(state.sliceDoc(pos - 25, pos));
  if (!value) return null;
  let parent = fn_Vt(state).resolveInner(pos, -1);
  for (; parent && !parent.type.isTop;) {
    if (parent.name == "CodeBlock" || parent.name == "FencedCode" || parent.name == "ProcessingInstructionBlock" || parent.name == "CommentBlock" || parent.name == "Link" || parent.name == "Image") return null;
    parent = parent.parent;
  }
  return {
    from: pos - value[0].length,
    to: pos,
    options: fn_lr(),
    validFor: /^<[:\-\.\w\u00b7-\uffff]*$/
  };
}

let const_W = null;

function fn_lr() {
  if (const_W) return const_W;
  let value = fn__t(new Class_te(Class_P.create({
    extensions
  }), 0, !0));
  return const_W = value ? value.options : [];
}

const const_hr = /code|horizontalrule|html|link|comment|processing|escape|entity|image|mark|url/i;

export const const_inputPaste = const_selectPointer2.domEventHandlers({
  paste: (arg, arg2) => {
    var clipboardData;
    let {
      main
    } = arg2.state.selection;
    if (main.empty) return !1;
    let value = (clipboardData = arg.clipboardData) === null || clipboardData === void 0 ? void 0 : clipboardData.getData("text/plain");
    if (!value || !/^(https?:\/\/|mailto:|xmpp:|www\.)/.test(value) || (/^www\./.test(value) && (value = "https://" + value), !const_Q2.isActiveAt(arg2.state, main.from, 1))) return !1;
    let value2 = fn_Vt(arg2.state),
      value3 = !1;
    return value2.iterate({
      from: main.from,
      to: main.to,
      enter: arg3 => {
        (arg3.from > main.from || const_hr.test(arg3.name)) && (value3 = !0);
      },
      leave: arg3 => {
        arg3.to < main.to && (value3 = !0);
      }
    }), value3 ? !1 : (arg2.dispatch({
      changes: [{
        from: main.from,
        insert: "["
      }, {
        from: main.to,
        insert: `](${value})`
      }],
      userEvent: "input.paste",
      scrollIntoView: !0
    }), !0);
  }
});
