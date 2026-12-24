<script lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { Class_A, tags } from "@/vendor/lezer-common.js";
import { Class_Ci, Class_O, Class_P, Class_ae, Class_j, Class_ko2, Class_w, Class_y, Class_zt, const_E, const_Yh, const_selectPointer2, const_yo, fn_Ga, fn_Ua, fn_Vt, fn_Xa, fn_Ya, fn_Za, fn__a, fn_hf, fn_it, fn_lf, fn_mr, fn_rl, fn_va } from "@/vendor/codemirror-python-core.js";
import { fn_ze as fn_ze2 } from "@/vendor/codemirror-php.js";
import { fn_Oa } from "@/vendor/codemirror-javascript.js";
import { fn_be } from "@/vendor/codemirror-css.js";
import { fn_T } from "@/vendor/codemirror-json.js";
import { fn_Ct } from "@/vendor/codemirror-html.js";
import { fn_kr } from "@/vendor/codemirror-markdown.js";
import { Class_Z, const_inputTypeCompose, const_lt, fn_an, fn_ze } from "@/panels/files/lib/codeEditor.js";

const run = arg => {
  let {
      state
    } = arg,
    value = state.doc.lineAt(state.selection.main.from),
    value2 = fn_yt(arg.state, value.from);
  return value2.line ? const_Jr(arg) : value2.block ? const_qr(arg) : false;
};
function fn_mt(arg, arg2) {
  return ({
    state,
    dispatch
  }) => {
    if (state.readOnly) return false;
    let value = arg(arg2, state);
    return value ? (dispatch(state.update(value)), true) : false;
  };
}
const const_Jr = fn_mt(fn_Yr, 0);
const run2 = fn_mt(fn_tn, 0);
const const_qr = fn_mt((arg, arg2) => fn_tn(arg, arg2, fn_Zr(arg2)), 0);
function fn_yt(arg, arg2) {
  let value = arg.languageDataAt('commentTokens', arg2, 1);
  return value.length ? value[0] : {};
}
const const_Ce = 50;
function fn_Xr(arg, {
  open,
  close
}, arg2, arg3) {
  let value = arg.sliceDoc(arg2 - const_Ce, arg2),
    value2 = arg.sliceDoc(arg3, arg3 + const_Ce),
    length = /\s*$/.exec(value)[0].length,
    length2 = /^\s*/.exec(value2)[0].length,
    value3 = value.length - length;
  if (value.slice(value3 - open.length, value3) == open && value2.slice(length2, length2 + close.length) == close) return {
    open: {
      pos: arg2 - length,
      margin: length && 1
    },
    close: {
      pos: arg3 + length2,
      margin: length2 && 1
    }
  };
  let value4, value5;
  if (arg3 - arg2 <= 2 * const_Ce) {
    value4 = value5 = arg.sliceDoc(arg2, arg3);
  } else {
    value4 = arg.sliceDoc(arg2, arg2 + const_Ce);
    value5 = arg.sliceDoc(arg3 - const_Ce, arg3);
  }
  let length3 = /^\s*/.exec(value4)[0].length,
    length4 = /\s*$/.exec(value5)[0].length,
    value6 = value5.length - length4 - close.length;
  return value4.slice(length3, length3 + open.length) == open && value5.slice(value6, value6 + close.length) == close ? {
    open: {
      pos: arg2 + length3 + open.length,
      margin: /\s/.test(value4.charAt(length3 + open.length)) ? 1 : 0
    },
    close: {
      pos: arg3 - length4 - close.length,
      margin: /\s/.test(value5.charAt(value6 - 1)) ? 1 : 0
    }
  } : null;
}
function fn_Zr(arg) {
  let list = [];
  for (let range of arg.selection.ranges) {
    let value = arg.doc.lineAt(range.from),
      value2 = range.to <= value.to ? value : arg.doc.lineAt(range.to);
    if (value2.from > value.from && value2.from == range.to) {
      value2 = range.to == value.to + 1 ? value : arg.doc.lineAt(range.to - 1);
    }
    let value3 = list.length - 1;
    if (value3 >= 0 && list[value3].to > value.from) {
      list[value3].to = value2.to;
    } else {
      list.push({
        from: value.from + /^\s*/.exec(value.text)[0].length,
        to: value2.to
      });
    }
  }
  return list;
}
function fn_tn(arg, arg2, arg3 = arg2.selection.ranges) {
  let value = arg3.map(item => fn_yt(arg2, item.from).block);
  if (!value.every(item => item)) return null;
  let value2 = arg3.map((item, index) => fn_Xr(arg2, value[index], item.from, item.to));
  if (arg != 2 && !value2.every(item => item)) return {
    changes: arg2.changes(arg3.map((item, index) => value2[index] ? [] : [{
      from: item.from,
      insert: value[index].open + ' '
    }, {
      from: item.to,
      insert: ' ' + value[index].close
    }]))
  };
  if (arg != 1 && value2.some(item => item)) {
    let changes = [];
    for (let count = 0, value3; count < value2.length; count++) if (value3 = value2[count]) {
      let value4 = value[count],
        {
          open,
          close
        } = value3;
      changes.push({
        from: open.pos - value4.open.length,
        to: open.pos + open.margin
      }, {
        from: close.pos - close.margin,
        to: close.pos + value4.close.length
      });
    }
    return {
      changes
    };
  }
  return null;
}
function fn_Yr(arg, arg2, arg3 = arg2.selection.ranges) {
  let list = [],
    from = -1;
  e: for (let {
    from: from2,
    to
  } of arg3) {
    let length = list.length,
      indent = 1000000000,
      token;
    for (let value = from2; value <= to;) {
      let line = arg2.doc.lineAt(value);
      if (token == null && (token = fn_yt(arg2, line.from).line, !token)) continue e;
      if (line.from > from && (from2 == to || to > line.from)) {
        from = line.from;
        let indent2 = /^\s*/.exec(line.text)[0].length,
          empty = indent2 == line.length,
          comment = line.text.slice(indent2, indent2 + token.length) == token ? indent2 : -1;
        if (indent2 < line.text.length && indent2 < indent) {
          indent = indent2;
        }
        list.push({
          line,
          comment,
          token,
          indent: indent2,
          empty,
          single: false
        });
      }
      value = line.to + 1;
    }
    if (indent < 1000000000) for (let value = length; value < list.length; value++) {
      if (list[value].indent < list[value].line.text.length) {
        list[value].indent = indent;
      }
    }
    if (list.length == length + 1) {
      list[length].single = true;
    }
  }
  if (arg != 2 && list.some(item => item.comment < 0 && (!item.empty || item.single))) {
    let list2 = [];
    for (let {
      line,
      token,
      indent,
      empty,
      single
    } of list) {
      if (single || !empty) {
        list2.push({
          from: line.from + indent,
          insert: token + ' '
        });
      }
    }
    let changes = arg2.changes(list2);
    return {
      changes,
      selection: arg2.selection.map(changes, 1)
    };
  } else if (arg != 1 && list.some(item => item.comment >= 0)) {
    let changes = [];
    for (let {
      line,
      comment,
      token
    } of list) if (comment >= 0) {
      let from2 = line.from + comment,
        to = from2 + token.length;
      if (line.text[to - line.from] == ' ') {
        to++;
      }
      changes.push({
        from: from2,
        to
      });
    }
    return {
      changes
    };
  }
  return null;
}
const const_Qr2 = Class_ae.define();
const const_nn = Class_y.define({
  combine(arg) {
    return fn_mr(arg, {
      minDepth: 100,
      newGroupDelay: 500,
      joinToEvent: (arg2, arg3) => arg3
    }, {
      minDepth: Math.max,
      newGroupDelay: Math.min,
      joinToEvent: (arg2, arg3) => (arg4, arg5) => arg2(arg4, arg5) || arg3(arg4, arg5)
    });
  }
});
const const_rn = Class_zt.define({
  create() {
    return const_inputTypeCompose.empty;
  },
  update(arg, arg2) {
    let value = arg2.state.facet(const_nn),
      value2 = arg2.annotation(const_lt);
    if (value2) {
      let value7 = Class_Z.fromTransaction(arg2, value2.selection),
        side = value2.side,
        value8 = side == 0 ? arg.undone : arg.done;
      return value7 ? value8 = fn_ze(value8, value8.length, value.minDepth, value7) : value8 = fn_an(value8, arg2.startState.selection), new const_inputTypeCompose(side == 0 ? value2.rest : value8, side == 0 ? value8 : value2.rest);
    }
    let value3 = arg2.annotation(const_Qr2);
    if ((value3 == 'full' || value3 == 'before') && (arg = arg.isolate()), arg2.annotation(Class_j.addToHistory) === false) return arg2.changes.empty ? arg : arg.addMapping(arg2.changes.desc);
    let value4 = Class_Z.fromTransaction(arg2),
      value5 = arg2.annotation(Class_j.time),
      value6 = arg2.annotation(Class_j.userEvent);
    return value4 ? arg = arg.addChanges(value4, value5, value6, value, arg2) : arg2.selection && (arg = arg.addSelection(arg2.startState.selection, value5, value6, value.newGroupDelay)), (value3 == 'full' || value3 == 'after') && (arg = arg.isolate()), arg;
  },
  toJSON(arg) {
    return {
      done: arg.done.map(item => item.toJSON()),
      undone: arg.undone.map(item => item.toJSON())
    };
  },
  fromJSON(arg) {
    return new const_inputTypeCompose(arg.done.map(Class_Z.fromJSON), arg.undone.map(Class_Z.fromJSON));
  }
});
function fn_to(arg = {}) {
  return [const_rn, const_nn.of(arg), const_selectPointer2.domEventHandlers({
    beforeinput(arg2, arg3) {
      let value = arg2.inputType == 'historyUndo' ? run3 : arg2.inputType == 'historyRedo' ? run4 : null;
      return value ? (arg2.preventDefault(), value(arg3)) : false;
    }
  })];
}
function fn_Ne(arg, arg2) {
  return function ({
    state,
    dispatch
  }) {
    if (!arg2 && state.readOnly) return false;
    let value = state.field(const_rn, false);
    if (!value) return false;
    let value2 = value.pop(arg, state, arg2);
    return value2 ? (dispatch(value2), true) : false;
  };
}
const run3 = fn_Ne(0, false);
const run4 = fn_Ne(1, false);
const run5 = fn_Ne(0, true);
const run6 = fn_Ne(1, true);
const const_uo = [{
  key: 'Mod-z',
  run: run3,
  preventDefault: true
}, {
  key: 'Mod-y',
  mac: 'Mod-Shift-z',
  run: run4,
  preventDefault: true
}, {
  linux: 'Ctrl-Shift-z',
  run: run4,
  preventDefault: true
}, {
  key: 'Mod-u',
  run: run5,
  preventDefault: true
}, {
  key: 'Alt-u',
  mac: 'Mod-Shift-u',
  run: run6,
  preventDefault: true
}];
function fn_ke(arg, arg2) {
  return Class_w.create(arg.ranges.map(arg2), arg.mainIndex);
}
function fn_re(arg, selection) {
  return arg.update({
    selection,
    scrollIntoView: true,
    userEvent: 'select'
  });
}
function fn_oe({
  state,
  dispatch
}, arg) {
  let value = fn_ke(state.selection, arg);
  return value.eq(state.selection, true) ? false : (dispatch(fn_re(state, value)), true);
}
function fn_Ue(arg, arg2) {
  return Class_w.cursor(arg2 ? arg.to : arg.from);
}
function fn_ln(arg, arg2) {
  return fn_oe(arg, arg3 => arg3.empty ? arg.moveByChar(arg3, arg2) : fn_Ue(arg3, arg2));
}
function fn_H(arg) {
  return arg.textDirectionAt(arg.state.selection.main.head) == const_E.LTR;
}
const run7 = arg => fn_ln(arg, !fn_H(arg));
const run8 = arg => fn_ln(arg, fn_H(arg));
function fn_dn(arg, arg2) {
  return fn_oe(arg, arg3 => arg3.empty ? arg.moveByGroup(arg3, arg2) : fn_Ue(arg3, arg2));
}
const run9 = arg => fn_dn(arg, !fn_H(arg));
const run10 = arg => fn_dn(arg, fn_H(arg));
function fn_po(arg, arg2, arg3) {
  if (arg2.type.prop(arg3)) return true;
  let value = arg2.to - arg2.from;
  return value && (value > 2 || /[^\s,.;:]/.test(arg.sliceDoc(arg2.from, arg2.to))) || arg2.firstChild;
}
function fn_Ve(arg, arg2, arg3) {
  let value = fn_Vt(arg).resolveInner(arg2.head),
    value2 = arg3 ? Class_A.closedBy : Class_A.openedBy;
  for (let head = arg2.head;;) {
    let value6 = arg3 ? value.childAfter(head) : value.childBefore(head);
    if (!value6) break;
    if (fn_po(arg, value6, value2)) {
      value = value6;
    } else {
      head = arg3 ? value6.to : value6.from;
    }
  }
  let value3 = value.type.prop(value2),
    value4,
    value5;
  return value3 && (value4 = arg3 ? fn_hf(arg, value.from, 1) : fn_hf(arg, value.to, -1)) && value4.matched ? value5 = arg3 ? value4.end.to : value4.end.from : value5 = arg3 ? value.to : value.from, Class_w.cursor(value5, arg3 ? -1 : 1);
}
const run11 = arg => fn_oe(arg, arg2 => fn_Ve(arg.state, arg2, !fn_H(arg)));
const run12 = arg => fn_oe(arg, arg2 => fn_Ve(arg.state, arg2, fn_H(arg)));
function fn_fn(arg, arg2) {
  return fn_oe(arg, arg3 => {
    if (!arg3.empty) return fn_Ue(arg3, arg2);
    let value = arg.moveVertically(arg3, arg2);
    return value.head != arg3.head ? value : arg.moveToLineBoundary(arg3, arg2);
  });
}
const run13 = arg => fn_fn(arg, false);
const run14 = arg => fn_fn(arg, true);
function fn_mn(arg) {
  let selfScroll = arg.scrollDOM.clientHeight < arg.scrollDOM.scrollHeight - 2,
    marginTop = 0,
    marginBottom = 0,
    innerHeight;
  if (selfScroll) {
    for (let item of arg.state.facet(const_selectPointer2.scrollMargins)) {
      let value = item(arg);
      if (value?.top) {
        marginTop = Math.max(value?.top, marginTop);
      }
      if (value?.bottom) {
        marginBottom = Math.max(value?.bottom, marginBottom);
      }
    }
    innerHeight = arg.scrollDOM.clientHeight - marginTop - marginBottom;
  } else {
    innerHeight = (arg.dom.ownerDocument.defaultView || window).innerHeight;
  }
  return {
    marginTop,
    marginBottom,
    selfScroll,
    height: Math.max(arg.defaultLineHeight, innerHeight - 5)
  };
}
function fn_yn(arg, arg2) {
  let value = fn_mn(arg),
    {
      state
    } = arg,
    value2 = fn_ke(state.selection, arg3 => arg3.empty ? arg.moveVertically(arg3, arg2, value.height) : fn_Ue(arg3, arg2));
  if (value2.eq(state.selection)) return false;
  let effects;
  if (value.selfScroll) {
    let value3 = arg.coordsAtPos(state.selection.main.head),
      boundingClientRect = arg.scrollDOM.getBoundingClientRect(),
      value4 = boundingClientRect.top + value.marginTop,
      value5 = boundingClientRect.bottom - value.marginBottom;
    if (value3 && value3.top > value4 && value3.bottom < value5) {
      effects = const_selectPointer2.scrollIntoView(value2.main.head, {
        y: 'start',
        yMargin: value3.top - value4
      });
    }
  }
  return arg.dispatch(fn_re(state, value2), {
    effects
  }), true;
}
const run15 = arg => fn_yn(arg, false);
const run16 = arg => fn_yn(arg, true);
function fn_de(arg, arg2, arg3) {
  let value = arg.lineBlockAt(arg2.head),
    value2 = arg.moveToLineBoundary(arg2, arg3);
  if (value2.head == arg2.head && value2.head != (arg3 ? value.to : value.from) && (value2 = arg.moveToLineBoundary(arg2, arg3, false)), !arg3 && value2.head == value.from && value.length) {
    let length = /^\s*/.exec(arg.state.sliceDoc(value.from, Math.min(value.from + 100, value.to)))[0].length;
    if (length && arg2.head != value.from + length) {
      value2 = Class_w.cursor(value.from + length);
    }
  }
  return value2;
}
const run17 = arg => fn_oe(arg, arg2 => fn_de(arg, arg2, true));
const run18 = arg => fn_oe(arg, arg2 => fn_de(arg, arg2, false));
const run19 = arg => fn_oe(arg, arg2 => fn_de(arg, arg2, !fn_H(arg)));
const run20 = arg => fn_oe(arg, arg2 => fn_de(arg, arg2, fn_H(arg)));
const run21 = arg => fn_oe(arg, arg2 => arg.moveToLineBoundary(arg2, false, false));
const run22 = arg => fn_oe(arg, arg2 => arg.moveToLineBoundary(arg2, true, false));
function fn_Co(arg, arg2, arg3) {
  let value = false,
    value2 = fn_ke(arg.selection, arg4 => {
      let value3 = fn_hf(arg, arg4.head, -1) || fn_hf(arg, arg4.head, 1) || arg4.head > 0 && fn_hf(arg, arg4.head - 1, 1) || arg4.head < arg.doc.length && fn_hf(arg, arg4.head + 1, -1);
      if (!value3 || !value3.end) return arg4;
      value = true;
      let value4 = value3.start.from == arg4.head ? value3.end.to : value3.end.from;
      return Class_w.cursor(value4);
    });
  return value ? (arg2(fn_re(arg, value2)), true) : false;
}
const run23 = ({
  state,
  dispatch
}) => fn_Co(state, dispatch);
function fn_ee(arg, arg2, arg3) {
  let value = fn_ke(arg.state.selection, arg4 => {
    if (arg4.undirectional && arg4.head >= arg4.anchor != arg2) {
      arg4 = Class_w.range(arg4.head, arg4.anchor);
    }
    let value2 = arg3(arg4);
    return Class_w.range(arg4.anchor, value2.head, value2.goalColumn, value2.bidiLevel || undefined, value2.assoc);
  });
  return value.eq(arg.state.selection) ? false : (arg.dispatch(fn_re(arg.state, value)), true);
}
function fn_gn(arg, arg2) {
  return fn_ee(arg, arg2, arg3 => arg.moveByChar(arg3, arg2));
}
const shift = arg => fn_gn(arg, !fn_H(arg));
const shift2 = arg => fn_gn(arg, fn_H(arg));
function fn_bn(arg, arg2) {
  return fn_ee(arg, arg2, arg3 => arg.moveByGroup(arg3, arg2));
}
const shift3 = arg => fn_bn(arg, !fn_H(arg));
const shift4 = arg => fn_bn(arg, fn_H(arg));
const shift5 = arg => {
  let value = !fn_H(arg);
  return fn_ee(arg, value, arg2 => fn_Ve(arg.state, arg2, value));
};
const shift6 = arg => {
  let value = fn_H(arg);
  return fn_ee(arg, value, arg2 => fn_Ve(arg.state, arg2, value));
};
function fn_wn(arg, arg2) {
  return fn_ee(arg, arg2, arg3 => arg.moveVertically(arg3, arg2));
}
const shift7 = arg => fn_wn(arg, false);
const shift8 = arg => fn_wn(arg, true);
function fn_Sn2(arg, arg2) {
  return fn_ee(arg, arg2, arg3 => arg.moveVertically(arg3, arg2, fn_mn(arg).height));
}
const shift9 = arg => fn_Sn2(arg, false);
const shift10 = arg => fn_Sn2(arg, true);
const shift11 = arg => fn_ee(arg, true, arg2 => fn_de(arg, arg2, true));
const shift12 = arg => fn_ee(arg, false, arg2 => fn_de(arg, arg2, false));
const shift13 = arg => {
  let value = !fn_H(arg);
  return fn_ee(arg, value, arg2 => fn_de(arg, arg2, value));
};
const shift14 = arg => {
  let value = fn_H(arg);
  return fn_ee(arg, value, arg2 => fn_de(arg, arg2, value));
};
const shift15 = arg => fn_ee(arg, false, arg2 => Class_w.cursor(arg.lineBlockAt(arg2.head).from));
const shift16 = arg => fn_ee(arg, true, arg2 => Class_w.cursor(arg.lineBlockAt(arg2.head).to));
const run24 = ({
  state,
  dispatch
}) => (dispatch(fn_re(state, {
  anchor: 0
})), true);
const run25 = ({
  state,
  dispatch
}) => (dispatch(fn_re(state, {
  anchor: state.doc.length
})), true);
const shift17 = ({
  state,
  dispatch
}) => (dispatch(fn_re(state, {
  anchor: state.selection.main.anchor,
  head: 0
})), true);
const shift18 = ({
  state,
  dispatch
}) => (dispatch(fn_re(state, {
  anchor: state.selection.main.anchor,
  head: state.doc.length
})), true);
const run26 = ({
  state,
  dispatch
}) => (dispatch(state.update({
  selection: {
    anchor: 0,
    head: state.doc.length
  },
  userEvent: 'select'
})), true);
const run27 = ({
  state,
  dispatch
}) => {
  let value = fn_Ke2(state).map(({
    from,
    to
  }) => Class_w.undirectionalRange(from, Math.min(to + 1, state.doc.length)));
  return dispatch(state.update({
    selection: Class_w.create(value),
    userEvent: 'select'
  })), true;
};
const run28 = ({
  state,
  dispatch
}) => {
  let value = fn_ke(state.selection, arg => {
    let value2 = fn_Vt(state),
      value3 = value2.resolveStack(arg.from, 1);
    if (arg.empty) {
      let value4 = value2.resolveStack(arg.from, -1);
      if (value4.node.from >= value3.node.from && value4.node.to <= value3.node.to) {
        value3 = value4;
      }
    }
    for (let next = value3; next; next = next.next) {
      let {
        node
      } = next;
      if ((node.from < arg.from && node.to >= arg.to || node.to > arg.to && node.from <= arg.from) && next.next) return Class_w.undirectionalRange(node.from, node.to);
    }
    return arg;
  });
  return value.eq(state.selection) ? false : (dispatch(fn_re(state, value)), true);
};
function fn_An2(arg, arg2) {
  let {
      state
    } = arg,
    selection = state.selection,
    value = state.selection.ranges.slice();
  for (let range of state.selection.ranges) {
    let value2 = state.doc.lineAt(range.head);
    if (arg2 ? value2.to < arg.state.doc.length : value2.from > 0) for (let value3 = range;;) {
      let value4 = arg.moveVertically(value3, arg2);
      if (value4.head < value2.from || value4.head > value2.to) {
        if (!value.some(item => item.head == value4.head)) {
          value.push(value4);
        }
        break;
      } else {
        if (value4.head == value3.head) break;
        value3 = value4;
      }
    }
  }
  return value.length == selection.ranges.length ? false : (arg.dispatch(fn_re(state, Class_w.create(value, value.length - 1))), true);
}
const run29 = arg => fn_An2(arg, false);
const run30 = arg => fn_An2(arg, true);
const run31 = ({
  state,
  dispatch
}) => {
  let selection = state.selection,
    value = null;
  return selection.ranges.length > 1 ? value = Class_w.create([selection.main]) : selection.main.empty || (value = Class_w.create([Class_w.cursor(selection.main.head)])), value ? (dispatch(fn_re(state, value)), true) : false;
};
function fn_deleteSelection(arg, arg2) {
  if (arg.state.readOnly) return false;
  let userEvent = 'delete.selection',
    {
      state
    } = arg,
    value = state.changeByRange(range => {
      let {
        from,
        to
      } = range;
      if (from == to) {
        let value2 = arg2(range);
        if (value2 < from) {
          userEvent = 'delete.backward';
          value2 = fn_Le(arg, value2, false);
        } else {
          if (value2 > from) {
            userEvent = 'delete.forward';
            value2 = fn_Le(arg, value2, true);
          }
        }
        from = Math.min(from, value2);
        to = Math.max(to, value2);
      } else {
        from = fn_Le(arg, from, false);
        to = fn_Le(arg, to, true);
      }
      return from == to ? {
        range
      } : {
        changes: {
          from,
          to
        },
        range: Class_w.cursor(from, from < range.head ? -1 : 1)
      };
    });
  return value.changes.empty ? false : (arg.dispatch(state.update(value, {
    scrollIntoView: true,
    userEvent,
    effects: userEvent == 'delete.selection' ? const_selectPointer2.announce.of(state.phrase('Selection deleted')) : undefined
  })), true);
}
function fn_Le(arg, arg2, arg3) {
  if (arg instanceof const_selectPointer2) for (let item of arg.state.facet(const_selectPointer2.atomicRanges).map(item2 => item2(arg))) {
    item.between(arg2, arg2, (arg4, arg5) => {
      if (arg4 < arg2 && arg5 > arg2) {
        arg2 = arg3 ? arg5 : arg4;
      }
    });
  }
  return arg2;
}
const fn__n = (arg, arg2, arg3) => fn_deleteSelection(arg, arg4 => {
  let from = arg4.from,
    {
      state
    } = arg,
    value = state.doc.lineAt(from),
    value2,
    value3;
  if (arg3 && !arg2 && from > value.from && from < value.from + 200 && !/[^ \t]/.test(value2 = value.text.slice(0, from - value.from))) {
    if (value2[value2.length - 1] == '\t') return from - 1;
    let value4 = fn_rl(value2, state.tabSize),
      value5 = value4 % fn_va(state) || fn_va(state);
    for (let count = 0; count < value5 && value2[value2.length - 1 - count] == ' '; count++) {
      from--;
    }
    value3 = from;
  } else {
    value3 = fn_it(value.text, from - value.from, arg2, arg2) + value.from;
    if (value3 == from && value.number != (arg2 ? state.doc.lines : 1)) {
      value3 += arg2 ? 1 : -1;
    } else {
      if (!arg2 && /[\ufe00-\ufe0f]/.test(value.text.slice(value3 - value.from, from - value.from))) {
        value3 = fn_it(value.text, value3 - value.from, false, false) + value.from;
      }
    }
  }
  return value3;
});
const run32 = arg => fn__n(arg, false, true);
const run33 = arg => fn__n(arg, true, false);
const fn_Bn2 = (arg, arg2) => fn_deleteSelection(arg, arg3 => {
  let head = arg3.head,
    {
      state
    } = arg,
    value = state.doc.lineAt(head),
    value2 = state.charCategorizer(head);
  for (let value3 = null;;) {
    if (head == (arg2 ? value.to : value.from)) {
      if (head == arg3.head && value.number != (arg2 ? state.doc.lines : 1)) {
        head += arg2 ? 1 : -1;
      }
      break;
    }
    let value4 = fn_it(value.text, head - value.from, arg2) + value.from,
      value5 = value.text.slice(Math.min(head, value4) - value.from, Math.max(head, value4) - value.from),
      value6 = value2(value5);
    if (value3 != null && value6 != value3) break;
    if (value5 != ' ' || head != arg3.head) {
      value3 = value6;
    }
    head = value4;
  }
  return head;
});
const run34 = arg => fn_Bn2(arg, false);
const run35 = arg => fn_Bn2(arg, true);
const run36 = arg => fn_deleteSelection(arg, arg2 => {
  let to = arg.lineBlockAt(arg2.head).to;
  return arg2.head < to ? to : Math.min(arg.state.doc.length, arg2.head + 1);
});
const run37 = arg => fn_deleteSelection(arg, arg2 => {
  let head = arg.moveToLineBoundary(arg2, false).head;
  return arg2.head > head ? head : Math.max(0, arg2.head - 1);
});
const run38 = arg => fn_deleteSelection(arg, arg2 => {
  let head = arg.moveToLineBoundary(arg2, true).head;
  return arg2.head < head ? head : Math.min(arg.state.doc.length, arg2.head + 1);
});
const run39 = ({
  state,
  dispatch
}) => {
  if (state.readOnly) return false;
  let value = state.changeByRange(arg => ({
    changes: {
      from: arg.from,
      to: arg.to,
      insert: Class_O.of(['', ''])
    },
    range: Class_w.cursor(arg.from)
  }));
  return dispatch(state.update(value, {
    scrollIntoView: true,
    userEvent: 'input'
  })), true;
};
const run40 = ({
  state,
  dispatch
}) => {
  if (state.readOnly) return false;
  let value = state.changeByRange(range => {
    if (!range.empty || range.from == 0 || range.from == state.doc.length) return {
      range
    };
    let from = range.from,
      value2 = state.doc.lineAt(from),
      from2 = from == value2.from ? from - 1 : fn_it(value2.text, from - value2.from, false) + value2.from,
      to = from == value2.to ? from + 1 : fn_it(value2.text, from - value2.from, true) + value2.from;
    return {
      changes: {
        from: from2,
        to,
        insert: state.doc.slice(from, to).append(state.doc.slice(from2, from))
      },
      range: Class_w.cursor(to)
    };
  });
  return value.changes.empty ? false : (dispatch(state.update(value, {
    scrollIntoView: true,
    userEvent: 'move.character'
  })), true);
};
function fn_Ke2(arg) {
  let list = [],
    value = -1;
  for (let range of arg.selection.ranges) {
    let value2 = arg.doc.lineAt(range.from),
      value3 = arg.doc.lineAt(range.to);
    if (!range.empty && range.to == value3.from && (value3 = arg.doc.lineAt(range.to - 1)), value >= value2.number) {
      let value4 = list[list.length - 1];
      value4.to = value3.to;
      value4.ranges.push(range);
    } else {
      list.push({
        from: value2.from,
        to: value3.to,
        ranges: [range]
      });
    }
    value = value3.number + 1;
  }
  return list;
}
function fn_moveLine(arg, arg2, arg3) {
  if (arg.readOnly) return false;
  let changes = [],
    list = [];
  for (let item of fn_Ke2(arg)) {
    if (arg3 ? item.to == arg.doc.length : item.from == 0) continue;
    let value = arg.doc.lineAt(arg3 ? item.to + 1 : item.from - 1),
      value2 = value.length + 1;
    if (arg3) {
      changes.push({
        from: item.to,
        to: value.to
      }, {
        from: item.from,
        insert: value.text + arg.lineBreak
      });
      for (let range of item.ranges) {
        list.push(Class_w.range(Math.min(arg.doc.length, range.anchor + value2), Math.min(arg.doc.length, range.head + value2)));
      }
    } else {
      changes.push({
        from: value.from,
        to: item.from
      }, {
        from: item.to,
        insert: arg.lineBreak + value.text
      });
      for (let range of item.ranges) {
        list.push(Class_w.range(range.anchor - value2, range.head - value2));
      }
    }
  }
  return changes.length ? (arg2(arg.update({
    changes,
    scrollIntoView: true,
    selection: Class_w.create(list, arg.selection.mainIndex),
    userEvent: 'move.line'
  })), true) : false;
}
const run41 = ({
  state,
  dispatch
}) => fn_moveLine(state, dispatch, false);
const run42 = ({
  state,
  dispatch
}) => fn_moveLine(state, dispatch, true);
function fn_inputCopyline(arg, arg2, arg3) {
  if (arg.readOnly) return false;
  let list = [];
  for (let item of fn_Ke2(arg)) {
    if (arg3) {
      list.push({
        from: item.from,
        insert: arg.doc.slice(item.from, item.to) + arg.lineBreak
      });
    } else {
      list.push({
        from: item.to,
        insert: arg.lineBreak + arg.doc.slice(item.from, item.to)
      });
    }
  }
  let changes = arg.changes(list);
  return arg2(arg.update({
    changes,
    selection: arg.selection.map(changes, arg3 ? 1 : -1),
    scrollIntoView: true,
    userEvent: 'input.copyline'
  })), true;
}
const run43 = ({
  state,
  dispatch
}) => fn_inputCopyline(state, dispatch, false);
const run44 = ({
  state,
  dispatch
}) => fn_inputCopyline(state, dispatch, true);
const run45 = arg => {
  if (arg.state.readOnly) return false;
  let {
      state
    } = arg,
    changes = state.changes(fn_Ke2(state).map(({
      from,
      to
    }) => (from > 0 ? from-- : to < state.doc.length && to++, {
      from,
      to
    }))),
    selection = fn_ke(state.selection, arg2 => {
      let value;
      if (arg.lineWrapping) {
        let value2 = arg.lineBlockAt(arg2.head),
          value3 = arg.coordsAtPos(arg2.head, arg2.assoc || 1);
        if (value3) {
          value = value2.bottom + arg.documentTop - value3.bottom + arg.defaultLineHeight / 2;
        }
      }
      return arg.moveVertically(arg2, true, value);
    }).map(changes);
  return arg.dispatch({
    changes,
    selection,
    scrollIntoView: true,
    userEvent: 'delete.line'
  }), true;
};
function fn_Yo(arg, from) {
  if (/\(\)|\[\]|\{\}/.test(arg.sliceDoc(from - 1, from + 1))) return {
    from,
    to: from
  };
  let value = fn_Vt(arg).resolveInner(from),
    value2 = value.childBefore(from),
    value3 = value.childAfter(from),
    value4;
  return value2 && value3 && value2.to <= from && value3.from >= from && (value4 = value2.type.prop(Class_A.closedBy)) && value4.indexOf(value3.name) > -1 && arg.doc.lineAt(value2.to).from == arg.doc.lineAt(value3.from).from && !/\S/.test(arg.sliceDoc(value2.to, value3.from)) ? {
    from: value2.to,
    to: value3.from
  } : null;
}
const shift19 = fn_Sn3(false);
const run46 = fn_Sn3(true);
function fn_Sn3(arg) {
  return ({
    state,
    dispatch
  }) => {
    if (state.readOnly) return false;
    let value = state.changeByRange(arg2 => {
      let {
          from,
          to
        } = arg2,
        value2 = state.doc.lineAt(from),
        value3 = !arg && from == to && fn_Yo(state, from);
      if (arg) {
        from = to = (to <= value2.to ? value2 : state.doc.lineAt(to)).to;
      }
      let value4 = new Class_ko2(state, {
          simulateBreak: from,
          simulateDoubleBreak: !!value3
        }),
        value5 = fn__a(value4, from);
      for (value5 == null && (value5 = fn_rl(/^\s*/.exec(state.doc.lineAt(from).text)[0], state.tabSize)); to < value2.to && /\s/.test(value2.text[to - value2.from]);) {
        to++;
      }
      if (value3) {
        ({
          from,
          to
        } = value3);
      } else {
        if (from > value2.from && from < value2.from + 100 && !/\S/.test(value2.text.slice(0, from))) {
          from = value2.from;
        }
      }
      let list = ['', fn_Za(state, value5)];
      return value3 && list.push(fn_Za(state, value4.lineIndent(value2.from, -1))), {
        changes: {
          from,
          to,
          insert: Class_O.of(list)
        },
        range: Class_w.cursor(from + 1 + list[1].length)
      };
    });
    return dispatch(state.update(value, {
      scrollIntoView: true,
      userEvent: 'input'
    })), true;
  };
}
function fn_gt(arg, arg2) {
  let number = -1;
  return arg.changeByRange(arg3 => {
    let changes = [];
    for (let from = arg3.from; from <= arg3.to;) {
      let value2 = arg.doc.lineAt(from);
      if (value2.number > number && (arg3.empty || arg3.to > value2.from)) {
        arg2(value2, changes, arg3);
        number = value2.number;
      }
      from = value2.to + 1;
    }
    let value = arg.changes(changes);
    return {
      changes,
      range: Class_w.range(value.mapPos(arg3.anchor, 1), value.mapPos(arg3.head, 1))
    };
  });
}
const run47 = ({
  state,
  dispatch
}) => {
  if (state.readOnly) return false;
  let value = Object.create(null),
    value2 = new Class_ko2(state, {
      overrideIndentation: arg => value[arg] ?? -1
    }),
    value3 = fn_gt(state, (arg, arg2, arg3) => {
      let value4 = fn__a(value2, arg.from);
      if (value4 == null) return;
      if (!/\S/.test(arg.text)) {
        value4 = 0;
      }
      let value5 = /^\s*/.exec(arg.text)[0],
        insert = fn_Za(state, value4);
      if (value5 != insert || arg3.from < arg.from + value5.length) {
        value[arg.from] = value4;
        arg2.push({
          from: arg.from,
          to: arg.from + value5.length,
          insert
        });
      }
    });
  return value3.changes.empty || dispatch(state.update(value3, {
    userEvent: 'indent'
  })), true;
};
const run48 = ({
  state,
  dispatch
}) => state.readOnly ? false : (dispatch(state.update(fn_gt(state, (arg, arg2) => {
  arg2.push({
    from: arg.from,
    insert: state.facet(const_yo)
  });
}), {
  userEvent: 'input.indent'
})), true);
const run49 = ({
  state,
  dispatch
}) => state.readOnly ? false : (dispatch(state.update(fn_gt(state, (arg, arg2) => {
  let value = /^\s*/.exec(arg.text)[0];
  if (!value) return;
  let value2 = fn_rl(value, state.tabSize),
    count = 0,
    value3 = fn_Za(state, Math.max(0, value2 - fn_va(state)));
  for (; count < value.length && count < value3.length && value.charCodeAt(count) == value3.charCodeAt(count);) {
    count++;
  }
  arg2.push({
    from: arg.from + count,
    to: arg.from + value.length,
    insert: value3.slice(count)
  });
}), {
  userEvent: 'delete.dedent'
})), true);
const run50 = arg => (arg.setTabFocusMode(), true);
const const_os = [{
  key: 'Ctrl-b',
  run: run7,
  shift,
  preventDefault: true
}, {
  key: 'Ctrl-f',
  run: run8,
  shift: shift2
}, {
  key: 'Ctrl-p',
  run: run13,
  shift: shift7
}, {
  key: 'Ctrl-n',
  run: run14,
  shift: shift8
}, {
  key: 'Ctrl-a',
  run: run21,
  shift: shift15
}, {
  key: 'Ctrl-e',
  run: run22,
  shift: shift16
}, {
  key: 'Ctrl-d',
  run: run33
}, {
  key: 'Ctrl-h',
  run: run32
}, {
  key: 'Ctrl-k',
  run: run36
}, {
  key: 'Ctrl-Alt-h',
  run: run34
}, {
  key: 'Ctrl-o',
  run: run39
}, {
  key: 'Ctrl-t',
  run: run40
}, {
  key: 'Ctrl-v',
  run: run16
}];
const const_ss = [{
  key: 'ArrowLeft',
  run: run7,
  shift,
  preventDefault: true
}, {
  key: 'Mod-ArrowLeft',
  mac: 'Alt-ArrowLeft',
  run: run9,
  shift: shift3,
  preventDefault: true
}, {
  mac: 'Cmd-ArrowLeft',
  run: run19,
  shift: shift13,
  preventDefault: true
}, {
  key: 'ArrowRight',
  run: run8,
  shift: shift2,
  preventDefault: true
}, {
  key: 'Mod-ArrowRight',
  mac: 'Alt-ArrowRight',
  run: run10,
  shift: shift4,
  preventDefault: true
}, {
  mac: 'Cmd-ArrowRight',
  run: run20,
  shift: shift14,
  preventDefault: true
}, {
  key: 'ArrowUp',
  run: run13,
  shift: shift7,
  preventDefault: true
}, {
  mac: 'Cmd-ArrowUp',
  run: run24,
  shift: shift17
}, {
  mac: 'Ctrl-ArrowUp',
  run: run15,
  shift: shift9
}, {
  key: 'ArrowDown',
  run: run14,
  shift: shift8,
  preventDefault: true
}, {
  mac: 'Cmd-ArrowDown',
  run: run25,
  shift: shift18
}, {
  mac: 'Ctrl-ArrowDown',
  run: run16,
  shift: shift10
}, {
  key: 'PageUp',
  run: run15,
  shift: shift9
}, {
  key: 'PageDown',
  run: run16,
  shift: shift10
}, {
  key: 'Home',
  run: run18,
  shift: shift12,
  preventDefault: true
}, {
  key: 'Mod-Home',
  run: run24,
  shift: shift17
}, {
  key: 'End',
  run: run17,
  shift: shift11,
  preventDefault: true
}, {
  key: 'Mod-End',
  run: run25,
  shift: shift18
}, {
  key: 'Enter',
  run: shift19,
  shift: shift19
}, {
  key: 'Mod-a',
  run: run26
}, {
  key: 'Backspace',
  run: run32,
  shift: run32,
  preventDefault: true
}, {
  key: 'Delete',
  run: run33,
  preventDefault: true
}, {
  key: 'Mod-Backspace',
  mac: 'Alt-Backspace',
  run: run34,
  preventDefault: true
}, {
  key: 'Mod-Delete',
  mac: 'Alt-Delete',
  run: run35,
  preventDefault: true
}, {
  mac: 'Mod-Backspace',
  run: run37,
  preventDefault: true
}, {
  mac: 'Mod-Delete',
  run: run38,
  preventDefault: true
}].concat(const_os.map(const_o => ({
  mac: const_o.key,
  run: const_o.run,
  shift: const_o.shift
})));
const const_as = [{
  key: 'Alt-ArrowLeft',
  mac: 'Ctrl-ArrowLeft',
  run: run11,
  shift: shift5
}, {
  key: 'Alt-ArrowRight',
  mac: 'Ctrl-ArrowRight',
  run: run12,
  shift: shift6
}, {
  key: 'Alt-ArrowUp',
  run: run41
}, {
  key: 'Shift-Alt-ArrowUp',
  run: run43
}, {
  key: 'Alt-ArrowDown',
  run: run42
}, {
  key: 'Shift-Alt-ArrowDown',
  run: run44
}, {
  key: 'Mod-Alt-ArrowUp',
  run: run29
}, {
  key: 'Mod-Alt-ArrowDown',
  run: run30
}, {
  key: 'Escape',
  run: run31
}, {
  key: 'Mod-Enter',
  run: run46
}, {
  key: 'Alt-l',
  mac: 'Ctrl-l',
  run: run27
}, {
  key: 'Mod-i',
  run: run28,
  preventDefault: true
}, {
  key: 'Mod-[',
  run: run49
}, {
  key: 'Mod-]',
  run: run48
}, {
  key: 'Mod-Alt-\\',
  run: run47
}, {
  key: 'Shift-Mod-k',
  run: run45
}, {
  key: 'Shift-Mod-\\',
  run: run23
}, {
  key: 'Mod-/',
  run
}, {
  key: 'Alt-A',
  mac: 'Ctrl-A',
  run: run2
}, {
  key: 'Ctrl-m',
  mac: 'Shift-Alt-m',
  run: run50
}].concat(const_ss);
</script>

<script setup lang="ts">
const props = defineProps({
  modelValue: {},
  path: {},
  readOnly: {
    type: Boolean
  },
  label: {},
  line: {}
});
const emit = defineEmits(['update:modelValue']);
const host = ref(null);
let value;
const value2 = Class_ae.define();
const value3 = Class_Ci.define([{
  tag: [tags.keyword, tags.modifier, tags.controlKeyword, tags.operatorKeyword],
  class: 'wb-tok-keyword'
}, {
  tag: [tags.string, tags.special(tags.string), tags.regexp],
  class: 'wb-tok-string'
}, {
  tag: [tags.number, tags.bool, tags.null, tags.atom],
  class: 'wb-tok-number'
}, {
  tag: [tags.comment, tags.lineComment, tags.blockComment, tags.docComment],
  class: 'wb-tok-comment'
}, {
  tag: [tags.function(tags.variableName), tags.function(tags.propertyName), tags.propertyName],
  class: 'wb-tok-fn'
}, {
  tag: [tags.typeName, tags.className, tags.namespace],
  class: 'wb-tok-type'
}, {
  tag: [tags.tagName, tags.heading],
  class: 'wb-tok-tag'
}, {
  tag: [tags.attributeName, tags.link, tags.url],
  class: 'wb-tok-attr'
}]);
function fn(arg) {
  const value4 = arg.toLowerCase().split('.').at(-1);
  return value4 === 'json' || value4 === 'jsonc' ? fn_T() : value4 === 'js' || value4 === 'mjs' || value4 === 'cjs' || value4 === 'ts' || value4 === 'mts' || value4 === 'cts' || value4 === 'tsx' || value4 === 'jsx' ? fn_Oa({
    jsx: value4 === 'jsx' || value4 === 'tsx',
    typescript: value4 === 'ts' || value4 === 'mts' || value4 === 'cts' || value4 === 'tsx'
  }) : value4 === 'html' || value4 === 'htm' || value4 === 'vue' ? fn_Ct() : value4 === 'css' || value4 === 'scss' ? fn_be() : value4 === 'md' || value4 === 'markdown' ? fn_kr() : value4 === 'py' ? fn_ze2() : [];
}
function fn2(doc) {
  return Class_P.create({
    doc,
    extensions: [fn_Ya(), fn_Xa(), fn_Ua(), fn_Ga(), fn_to(), const_Yh.of([...const_as, ...const_uo]), fn(props.path), fn_lf(value3), Class_P.readOnly.of(!!props.readOnly), const_selectPointer2.contentAttributes.of({
      'aria-label': props.label || props.path,
      'aria-readonly': props.readOnly ? 'true' : 'false'
    }), const_selectPointer2.updateListener.of(arg => {
      !arg.docChanged || arg.transactions.some(transaction => transaction.annotation(value2)) || emit('update:modelValue', arg.state.doc.toString());
    })]
  });
}
function fn3(arg) {
  if (!value || !arg || arg < 1) return;
  const value4 = value.state.doc.line(Math.min(arg, value.state.doc.lines));
  value.dispatch({
    selection: Class_w.cursor(value4.from),
    effects: const_selectPointer2.scrollIntoView(value4.from, {
      y: 'center'
    })
  });
}
onMounted(() => {
  if (host.value) {
    value = new const_selectPointer2({
      state: fn2(props.modelValue),
      parent: host.value
    });
    fn3(props.line);
  }
});
watch(() => props.modelValue, insert => {
  !value || value.state.doc.toString() === insert || value.dispatch({
    changes: {
      from: 0,
      to: value.state.doc.length,
      insert
    },
    annotations: value2.of(true)
  });
});
watch(() => [props.path, props.readOnly], () => {
  if (!value) return;
  const scrollTop = value.scrollDOM.scrollTop;
  value.setState(fn2(props.modelValue));
  value.scrollDOM.scrollTop = scrollTop;
});
watch(() => props.line, arg => fn3(arg));
onBeforeUnmount(() => value?.destroy());
defineExpose({
  focus: () => value?.focus()
});
</script>

<template>
  <div ref_key="host" ref="host" class="wb-file-editor" />
</template>

<style>
.wb-file-editor {
  flex: 1;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.wb-file-editor,
.wb-file-editor .cm-editor {
  background: var(--wb-code-bg,var(--wb-bg-canvas));
  color: var(--wb-code-fg,var(--wb-fg-0));
}

.wb-file-editor .cm-editor {
  height: 100%;
}

.wb-file-editor .cm-editor,
.wb-file-editor .cm-scroller {
  font-family: var(--wb-code-font-family,var(--font-mono,ui-monospace,monospace));
  font-size: var(--wb-code-font-size,14px);
}

.wb-file-editor .cm-scroller {
  line-height: 1.55;
  overflow: auto;
}

.wb-file-editor .cm-content {
  caret-color: var(--wb-code-fg,var(--wb-fg-0));
}

.wb-file-editor .cm-gutters {
  background: color-mix(in srgb,var(--wb-code-bg,var(--wb-bg-surface)) 94%,var(--wb-code-fg,var(--wb-fg-0)) 6%);
  border: 0;
  border-right: 1px solid color-mix(in srgb,var(--wb-code-fg,var(--wb-fg-0)) 12%,transparent);
  color: color-mix(in srgb,var(--wb-code-fg,var(--wb-fg-2)) 55%,transparent);
}

.wb-file-editor .cm-activeLineGutter {
  background: color-mix(in srgb,var(--wb-code-fg,var(--wb-fg-0)) 8%,transparent);
  color: var(--wb-code-fg,var(--wb-fg-0));
}

.wb-file-editor .cm-activeLine {
  background: color-mix(in srgb,var(--wb-code-fg,var(--wb-fg-0)) 5%,transparent);
}

.wb-file-editor .cm-focused .cm-selectionBackground,
.wb-file-editor .cm-selectionBackground {
  background: color-mix(in srgb,var(--wb-info,#2563eb) 28%,transparent) !important;
}

.wb-file-editor .cm-cursor {
  border-left-color: var(--wb-code-fg,var(--wb-fg-0));
}

.wb-file-editor .cm-editor.cm-focused {
  box-shadow: var(--wb-ring-inset);
  outline: none;
}

.wb-file-editor .wb-tok-keyword {
  color: var(--wb-code-keyword,#7c3aed);
}

.wb-file-editor .wb-tok-string {
  color: var(--wb-code-string,#15803d);
}

.wb-file-editor .wb-tok-number {
  color: var(--wb-code-number,#b45309);
}

.wb-file-editor .wb-tok-comment {
  color: var(--wb-code-comment,#6b7280);
  font-style: italic;
}

.wb-file-editor .wb-tok-fn {
  color: var(--wb-code-fn,#1d4ed8);
}

.wb-file-editor .wb-tok-type {
  color: var(--wb-code-type,#0e7490);
}

.wb-file-editor .wb-tok-tag {
  color: var(--wb-code-tag,#be123c);
}

.wb-file-editor .wb-tok-attr {
  color: var(--wb-code-attr,#a16207);
}

:root[data-theme=dark]:not([data-wb-code-theme]),
:root[data-theme=dark][data-wb-code-theme=auto] {
  --wb-code-keyword: #c4b5fd;
  --wb-code-string: #86efac;
  --wb-code-number: #fcd34d;
  --wb-code-comment: #9ca3af;
  --wb-code-fn: #93c5fd;
  --wb-code-type: #67e8f9;
  --wb-code-tag: #fda4af;
  --wb-code-attr: #fde68a;
}

:root[data-wb-code-theme=github-dark] {
  --wb-code-keyword: #ff7b72;
  --wb-code-string: #a5d6ff;
  --wb-code-number: #79c0ff;
  --wb-code-comment: #8b949e;
  --wb-code-fn: #d2a8ff;
  --wb-code-type: #ffa657;
  --wb-code-tag: #7ee787;
  --wb-code-attr: #79c0ff;
}

:root[data-wb-code-theme=github-light] {
  --wb-code-keyword: #cf222e;
  --wb-code-string: #0a3069;
  --wb-code-number: #0550ae;
  --wb-code-comment: #57606a;
  --wb-code-fn: #8250df;
  --wb-code-type: #953800;
  --wb-code-tag: #116329;
  --wb-code-attr: #0550ae;
}

:root[data-wb-code-theme=dracula] {
  --wb-code-keyword: #ff79c6;
  --wb-code-string: #f1fa8c;
  --wb-code-number: #bd93f9;
  --wb-code-comment: #6272a4;
  --wb-code-fn: #50fa7b;
  --wb-code-type: #8be9fd;
  --wb-code-tag: #ff79c6;
  --wb-code-attr: #50fa7b;
}

:root[data-wb-code-theme=one-dark] {
  --wb-code-keyword: #c678dd;
  --wb-code-string: #98c379;
  --wb-code-number: #d19a66;
  --wb-code-comment: #7f848e;
  --wb-code-fn: #61afef;
  --wb-code-type: #e5c07b;
  --wb-code-tag: #e06c75;
  --wb-code-attr: #d19a66;
}

:root[data-wb-code-theme=solarized-dark] {
  --wb-code-keyword: #859900;
  --wb-code-string: #2aa198;
  --wb-code-number: #d33682;
  --wb-code-comment: #657b83;
  --wb-code-fn: #268bd2;
  --wb-code-type: #b58900;
  --wb-code-tag: #268bd2;
  --wb-code-attr: #93a1a1;
}

:root[data-wb-code-theme=solarized-light] {
  --wb-code-keyword: #859900;
  --wb-code-string: #2aa198;
  --wb-code-number: #d33682;
  --wb-code-comment: #586e75;
  --wb-code-fn: #268bd2;
  --wb-code-type: #b58900;
  --wb-code-tag: #268bd2;
  --wb-code-attr: #657b83;
}
</style>
