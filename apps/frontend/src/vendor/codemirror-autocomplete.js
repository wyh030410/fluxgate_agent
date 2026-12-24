import { Class_H as Class_H2, Class_O, Class_W2, Class_Wt, Class_ae, Class_j, Class_w, Class_xi, Class_y, Class_zt, const_Yh, const_Z, const_mi, const_selectPointer2, const_yo, fn_Vt } from "@/vendor/codemirror-python-core.js";

export class Class_te {
  constructor(state, pos, explicit, view) {
    this.state = state, this.pos = pos, this.explicit = explicit, this.view = view, this.abortListeners = [], this.abortOnDocChange = !1;
  }
  tokenBefore(arg) {
    let parent = fn_Vt(this.state).resolveInner(this.pos, -1);
    for (; parent && arg.indexOf(parent.name) < 0;) parent = parent.parent;
    return parent ? {
      from: parent.from,
      to: this.pos,
      text: this.state.sliceDoc(parent.from, this.pos),
      type: parent.type
    } : null;
  }
  matchBefore(arg) {
    let value = this.state.doc.lineAt(this.pos),
      value2 = Math.max(value.from, this.pos - 250),
      value3 = value.text.slice(value2 - value.from, this.pos - value.from),
      searchResult = value3.search(fn_q(arg));
    return searchResult < 0 ? null : {
      from: value2 + searchResult,
      to: this.pos,
      text: value3.slice(searchResult)
    };
  }
  get aborted() {
    return this.abortListeners == null;
  }
  addEventListener(arg, arg2, arg3) {
    arg == "abort" && this.abortListeners && (this.abortListeners.push(arg2), arg3 && arg3.onDocChange && (this.abortOnDocChange = !0));
  }
}

function fn_S(arg) {
  let value = Object.keys(arg).join(""),
    value2 = /\w/.test(value);
  return value2 && (value = value.replace(/\w/g, "")), `[${value2 ? "\\w" : ""}${value.replace(/[^\w\s]/g, "\\$&")}]`;
}

function fn_W(arg) {
  let value = Object.create(null),
    value2 = Object.create(null);
  for (let {
    label
  } of arg) {
    value[label[0]] = !0;
    for (let count = 1; count < label.length; count++) value2[label[count]] = !0;
  }
  let value3 = fn_S(value) + fn_S(value2) + "*$";
  return [new RegExp("^" + value3), new RegExp(value3)];
}

export function fn_ne(arg) {
  let options = arg.map(label => typeof label == "string" ? {
      label
    } : label),
    [validFor, value] = options.every(option => /^\w+$/.test(option.label)) ? [/\w*$/, /\w+$/] : fn_W(options);
  return arg2 => {
    let value2 = arg2.matchBefore(value);
    return value2 || arg2.explicit ? {
      from: value2 ? value2.from : arg2.pos,
      options,
      validFor
    } : null;
  };
}

export function fn_oe(arg, arg2) {
  return arg3 => {
    for (let parent = fn_Vt(arg3.state).resolveInner(arg3.pos, -1); parent; parent = parent.parent) {
      if (arg.indexOf(parent.name) > -1) return null;
      if (parent.type.isTop) break;
    }
    return arg2(arg3);
  };
}

function fn_q(arg, arg2) {
  var flags;
  let {
      source
    } = arg,
    value = source[source.length - 1] != "$";
  return value ? new RegExp(`(?:${source})${value ? "$" : ""}`, (flags = arg.flags) !== null && flags !== void 0 ? flags : arg.ignoreCase ? "i" : "") : arg;
}

const const_V = Class_ae.define();

const const_z = const_selectPointer2.baseTheme({
  ".cm-tooltip.cm-tooltip-autocomplete": {
    "& > ul": {
      fontFamily: "monospace",
      whiteSpace: "nowrap",
      overflow: "hidden auto",
      maxWidth_fallback: "700px",
      maxWidth: "min(700px, 95vw)",
      minWidth: "250px",
      maxHeight: "10em",
      height: "100%",
      listStyle: "none",
      margin: 0,
      padding: 0,
      "& > li, & > completion-section": {
        padding: "1px 3px",
        lineHeight: 1.2
      },
      "& > li": {
        overflowX: "hidden",
        textOverflow: "ellipsis",
        cursor: "pointer"
      },
      "& > completion-section": {
        display: "list-item",
        borderBottom: "1px solid silver",
        paddingLeft: "0.5em",
        opacity: .7
      }
    }
  },
  "&light .cm-tooltip-autocomplete ul li[aria-selected]": {
    background: "#17c",
    color: "white"
  },
  "&light .cm-tooltip-autocomplete-disabled ul li[aria-selected]": {
    background: "#777"
  },
  "&dark .cm-tooltip-autocomplete ul li[aria-selected]": {
    background: "#347",
    color: "white"
  },
  "&dark .cm-tooltip-autocomplete-disabled ul li[aria-selected]": {
    background: "#444"
  },
  ".cm-completionListIncompleteTop:before, .cm-completionListIncompleteBottom:after": {
    content: '"\xB7\xB7\xB7"',
    opacity: .5,
    display: "block",
    textAlign: "center",
    cursor: "pointer"
  },
  ".cm-tooltip.cm-completionInfo": {
    position: "absolute",
    padding: "3px 9px",
    width: "max-content",
    maxWidth: "400px",
    boxSizing: "border-box",
    whiteSpace: "pre-line"
  },
  ".cm-completionInfo.cm-completionInfo-left": {
    right: "100%"
  },
  ".cm-completionInfo.cm-completionInfo-right": {
    left: "100%"
  },
  ".cm-completionInfo.cm-completionInfo-left-narrow": {
    right: "30px"
  },
  ".cm-completionInfo.cm-completionInfo-right-narrow": {
    left: "30px"
  },
  "&light .cm-snippetField": {
    backgroundColor: "#00000022"
  },
  "&dark .cm-snippetField": {
    backgroundColor: "#ffffff22"
  },
  ".cm-snippetFieldPosition": {
    verticalAlign: "text-top",
    width: 0,
    height: "1.15em",
    display: "inline-block",
    margin: "0 -0.7px -.7em",
    borderLeft: "1.4px dotted #888"
  },
  ".cm-completionMatchedText": {
    textDecoration: "underline"
  },
  ".cm-completionDetail": {
    marginLeft: "0.5em",
    fontStyle: "italic"
  },
  ".cm-completionIcon": {
    fontSize: "90%",
    width: ".8em",
    display: "inline-block",
    textAlign: "center",
    paddingRight: ".6em",
    opacity: "0.6",
    boxSizing: "content-box"
  },
  ".cm-completionIcon-function, .cm-completionIcon-method": {
    "&:after": {
      content: "'\u0192'"
    }
  },
  ".cm-completionIcon-class": {
    "&:after": {
      content: "'\u25CB'"
    }
  },
  ".cm-completionIcon-interface": {
    "&:after": {
      content: "'\u25CC'"
    }
  },
  ".cm-completionIcon-variable": {
    "&:after": {
      content: "'\u{1D465}'"
    }
  },
  ".cm-completionIcon-constant": {
    "&:after": {
      content: "'\u{1D436}'"
    }
  },
  ".cm-completionIcon-type": {
    "&:after": {
      content: "'\u{1D461}'"
    }
  },
  ".cm-completionIcon-enum": {
    "&:after": {
      content: "'\u222A'"
    }
  },
  ".cm-completionIcon-property": {
    "&:after": {
      content: "'\u25A1'"
    }
  },
  ".cm-completionIcon-keyword": {
    "&:after": {
      content: "'\u{1F511}\uFE0E'"
    }
  },
  ".cm-completionIcon-namespace": {
    "&:after": {
      content: "'\u25A2'"
    }
  },
  ".cm-completionIcon-text": {
    "&:after": {
      content: "'abc'",
      fontSize: "50%",
      verticalAlign: "middle"
    }
  }
});

class Class_H {
  constructor(field, line, from, to) {
    this.field = field, this.line = line, this.from = from, this.to = to;
  }
}

class Class_b {
  constructor(field, from, to) {
    this.field = field, this.from = from, this.to = to;
  }
  map(arg) {
    let value = arg.mapPos(this.from, -1, const_Z.TrackDel),
      value2 = arg.mapPos(this.to, 1, const_Z.TrackDel);
    return value == null || value2 == null ? null : new Class_b(this.field, value, value2);
  }
}

class Class_I {
  constructor(lines, fieldPositions) {
    this.lines = lines, this.fieldPositions = fieldPositions;
  }
  instantiate(arg, arg2) {
    let text = [],
      list = [arg2],
      value = arg.doc.lineAt(arg2),
      value2 = /^\s*/.exec(value.text)[0];
    for (let line of this.lines) {
      if (text.length) {
        let value3 = value2,
          length = /^\t*/.exec(line)[0].length;
        for (let count = 0; count < length; count++) value3 += arg.facet(const_yo);
        list.push(arg2 + value3.length - length), line = value3 + line.slice(length);
      }
      text.push(line), arg2 += line.length + 1;
    }
    let ranges = this.fieldPositions.map(fieldPosition => new Class_b(fieldPosition.field, list[fieldPosition.line] + fieldPosition.from, list[fieldPosition.line] + fieldPosition.to));
    return {
      text,
      ranges
    };
  }
  static parse(arg) {
    let list = [],
      list2 = [],
      list3 = [],
      value;
    for (let item of arg.split(/\r\n?|\n/)) {
      for (; value = /[#$]\{(?:(\d+)(?::([^{}]*))?|((?:\\[{}]|[^{}])*))\}/.exec(item);) {
        let seq = value[1] ? +value[1] : null,
          value2 = value[2] || value[3] || "",
          value3 = -1;
        seq === 0 && (seq = 1e9);
        let name = value2.replace(/\\[{}]/g, arg2 => arg2[1]);
        for (let count = 0; count < list.length; count++) (seq != null ? list[count].seq == seq : name && list[count].name == name) && (value3 = count);
        if (value3 < 0) {
          let count = 0;
          for (; count < list.length && (seq == null || list[count].seq != null && list[count].seq < seq);) count++;
          list.splice(count, 0, {
            seq,
            name
          }), value3 = count;
          for (let item2 of list3) item2.field >= value3 && item2.field++;
        }
        for (let item2 of list3) if (item2.line == list2.length && item2.from > value.index) {
          let from = value[2] ? 3 + (value[1] || "").length : 2;
          item2.from -= from, item2.to -= from;
        }
        list3.push(new Class_H(value3, list2.length, value.index, value.index + name.length)), item = item.slice(0, value.index) + value2 + item.slice(value.index + value[0].length);
      }
      item = item.replace(/\\([{}])/g, (arg2, arg3, arg4) => {
        for (let item2 of list3) item2.line == list2.length && item2.from > arg4 && (item2.from--, item2.to--);
        return arg3;
      }), list2.push(item);
    }
    return new Class_I(list2, list3);
  }
}

let const_K = Class_W2.widget({
  widget: new class extends Class_xi {
    toDOM() {
      let element = document.createElement("span");
      return element.className = "cm-snippetFieldPosition", element;
    }
    ignoreEvent() {
      return !1;
    }
  }()
});

let const_N = Class_W2.mark({
  class: "cm-snippetField"
});

class Class_m {
  constructor(ranges, active) {
    this.ranges = ranges, this.active = active, this.deco = Class_W2.set(ranges.map(range => (range.from == range.to ? const_K : const_N).range(range.from, range.to)), !0);
  }
  map(arg) {
    let list = [];
    for (let range of this.ranges) {
      let value = range.map(arg);
      if (!value) return null;
      list.push(value);
    }
    return new Class_m(list, this.active);
  }
  selectionInsideField(arg) {
    return arg.ranges.every(range => this.ranges.some(range2 => range2.field == this.active && range2.from <= range.from && range2.to >= range.to));
  }
}

const const_h = Class_H2.define({
  map(arg, arg2) {
    return arg && arg.map(arg2);
  }
});

const const_X = Class_H2.define();

const const_u = Class_zt.define({
  create() {
    return null;
  },
  update(arg, arg2) {
    for (let effect of arg2.effects) {
      if (effect.is(const_h)) return effect.value;
      if (effect.is(const_X) && arg) return new Class_m(arg.ranges, effect.value);
    }
    return arg && arg2.docChanged && (arg = arg.map(arg2.changes)), arg && arg2.selection && !arg.selectionInsideField(arg2.selection) && (arg = null), arg;
  },
  provide: arg => const_selectPointer2.decorations.from(arg, arg2 => arg2 ? arg2.deco : Class_W2.none)
});

function fn_y(arg, arg2) {
  return Class_w.create(arg.filter(item => item.field == arg2).map(item => Class_w.range(item.from, item.to)));
}

function fn_inputComplete(arg) {
  let value = Class_I.parse(arg);
  return (arg2, arg3, from, arg4) => {
    let {
        text,
        ranges
      } = value.instantiate(arg2.state, from),
      {
        main
      } = arg2.state.selection,
      value2 = {
        changes: {
          from,
          to: arg4 == main.from ? main.to : arg4,
          insert: Class_O.of(text)
        },
        scrollIntoView: !0,
        annotations: arg3 ? [const_V.of(arg3), Class_j.userEvent.of("input.complete")] : void 0
      };
    if (ranges.length && (value2.selection = fn_y(ranges, 0)), ranges.some(range => range.field > 0)) {
      let value3 = new Class_m(ranges, 0),
        value4 = value2.effects = [const_h.of(value3)];
      arg2.state.field(const_u, !1) === void 0 && value4.push(Class_H2.appendConfig.of([const_u, const_Z2, const__, const_z]));
    }
    arg2.dispatch(arg2.state.update(value2));
  };
}

function fn_E(arg) {
  return ({
    state,
    dispatch
  }) => {
    let value = state.field(const_u, !1);
    if (!value || arg < 0 && value.active == 0) return !1;
    let value2 = value.active + arg,
      value3 = arg > 0 && !value.ranges.some(range => range.field == value2 + arg);
    return dispatch(state.update({
      selection: fn_y(value.ranges, value2),
      effects: const_h.of(value3 ? null : new Class_m(value.ranges, value2)),
      scrollIntoView: !0
    })), !0;
  };
}

const run = ({
  state,
  dispatch
}) => state.field(const_u, !1) ? (dispatch(state.update({
  effects: const_h.of(null)
})), !0) : !1;

const run2 = fn_E(1);

const shift = fn_E(-1);

const const_Q = [{
  key: "Tab",
  run: run2,
  shift
}, {
  key: "Escape",
  run
}];

const const_F = Class_y.define({
  combine(arg) {
    return arg.length ? arg[0] : const_Q;
  }
});

const const_Z2 = const_mi.highest(const_Yh.compute([const_F], arg => arg.facet(const_F)));

export function fn_ie(arg, arg2) {
  return {
    ...arg2,
    apply: fn_inputComplete(arg)
  };
}

const const__ = const_selectPointer2.domEventHandlers({
  mousedown(arg, arg2) {
    let value = arg2.state.field(const_u, !1),
      value2;
    if (!value || (value2 = arg2.posAtCoords({
      x: arg.clientX,
      y: arg.clientY
    })) == null) return !1;
    let value3 = value.ranges.find(range => range.from <= value2 && range.to >= value2);
    return !value3 || value3.field == value.active ? !1 : (arg2.dispatch({
      selection: fn_y(value.ranges, value3.field),
      effects: const_h.of(value.ranges.some(range => range.field > value3.field) ? new Class_m(value.ranges, value3.field) : null),
      scrollIntoView: !0
    }), !0);
  }
});

const const_C = new class extends Class_Wt {}();

const_C.startSide = 1, const_C.endSide = -1;
