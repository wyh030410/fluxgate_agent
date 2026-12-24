import { Class_F, Class_H, Class_ae, Class_w, Class_xt, Class_y } from "@/vendor/codemirror-python-core.js";

export const const_lt = Class_ae.define();

const const_eo = Class_y.define();

export class Class_Z {
  constructor(changes, effects, mapped, startSelection, selectionsAfter) {
    this.changes = changes;
    this.effects = effects;
    this.mapped = mapped;
    this.startSelection = startSelection;
    this.selectionsAfter = selectionsAfter;
  }
  setSelAfter(arg) {
    return new Class_Z(this.changes, this.effects, this.mapped, this.startSelection, arg);
  }
  toJSON() {
    var changes, mapped, startSelection;
    return {
      changes: (changes = this.changes) === null || changes === undefined ? undefined : changes.toJSON(),
      mapped: (mapped = this.mapped) === null || mapped === undefined ? undefined : mapped.toJSON(),
      startSelection: (startSelection = this.startSelection) === null || startSelection === undefined ? undefined : startSelection.toJSON(),
      selectionsAfter: this.selectionsAfter.map(item => item.toJSON())
    };
  }
  static fromJSON(arg) {
    return new Class_Z(arg.changes && Class_F.fromJSON(arg.changes), [], arg.mapped && Class_xt.fromJSON(arg.mapped), arg.startSelection && Class_w.fromJSON(arg.startSelection), arg.selectionsAfter.map(Class_w.fromJSON));
  }
  static fromTransaction(arg, arg2) {
    let value = const_Q;
    for (let item of arg.startState.facet(const_eo)) {
      let value2 = item(arg);
      if (value2.length) {
        value = value.concat(value2);
      }
    }
    return !value.length && arg.changes.empty ? null : new Class_Z(arg.changes.invert(arg.startState.doc), value, undefined, arg2 || arg.startState.selection, const_Q);
  }
  static selection(arg) {
    return new Class_Z(undefined, const_Q, undefined, undefined, arg);
  }
}

export function fn_ze(arg, arg2, arg3, arg4) {
  let value = arg2 + 1 > arg3 + 20 ? arg2 - arg3 - 1 : 0,
    value2 = arg.slice(value, arg2);
  return value2.push(arg4), value2;
}

function fn_oo(arg, arg2) {
  let list = [],
    value = false;
  return arg.iterChangedRanges((arg3, arg4) => list.push(arg3, arg4)), arg2.iterChangedRanges((arg3, arg4, arg5, arg6) => {
    for (let count = 0; count < list.length;) {
      let value2 = list[count++],
        value3 = list[count++];
      if (arg6 >= value2 && arg5 <= value3) {
        value = true;
      }
    }
  }), value;
}

function fn_so(arg, arg2) {
  return arg.ranges.length == arg2.ranges.length && arg.ranges.filter((range, index) => range.empty != arg2.ranges[index].empty).length === 0;
}

function fn_sn(arg, arg2) {
  return arg.length ? arg2.length ? arg.concat(arg2) : arg : arg2;
}

const const_Q = [];

const const_ao = 200;

export function fn_an(arg, arg2) {
  if (arg.length) {
    let value = arg[arg.length - 1],
      value2 = value.selectionsAfter.slice(Math.max(0, value.selectionsAfter.length - const_ao));
    return value2.length && value2[value2.length - 1].eq(arg2) ? arg : (value2.push(arg2), fn_ze(arg, arg.length - 1, 1000000000, value.setSelAfter(value2)));
  } else return [Class_Z.selection([arg2])];
}

function fn_lo(arg) {
  let value = arg[arg.length - 1],
    value2 = arg.slice();
  return value2[arg.length - 1] = value.setSelAfter(value.selectionsAfter.slice(0, value.selectionsAfter.length - 1)), value2;
}

function fn_Ze2(arg, mapped) {
  if (!arg.length) return arg;
  let length = arg.length,
    selectionsAfter = const_Q;
  for (; length;) {
    let value = fn_io(arg[length - 1], mapped, selectionsAfter);
    if (value.changes && !value.changes.empty || value.effects.length) {
      let value2 = arg.slice(0, length);
      return value2[length - 1] = value, value2;
    } else {
      mapped = value.mapped;
      length--;
      selectionsAfter = value.selectionsAfter;
    }
  }
  return selectionsAfter.length ? [Class_Z.selection(selectionsAfter)] : const_Q;
}

function fn_io(arg, arg2, arg3) {
  let value = fn_sn(arg.selectionsAfter.length ? arg.selectionsAfter.map(item => item.map(arg2)) : const_Q, arg3);
  if (!arg.changes) return Class_Z.selection(value);
  let value2 = arg.changes.map(arg2),
    value3 = arg2.mapDesc(arg.changes, true),
    value4 = arg.mapped ? arg.mapped.composeDesc(value3) : value3;
  return new Class_Z(value2, Class_H.mapEffects(arg.effects, arg2), value4, arg.startSelection.map(value3), value);
}

const const_co = /^(input\.type|delete)($|\.)/;

export class const_inputTypeCompose {
  constructor(done, undone, prevTime = 0, prevUserEvent = undefined) {
    this.done = done;
    this.undone = undone;
    this.prevTime = prevTime;
    this.prevUserEvent = prevUserEvent;
  }
  isolate() {
    return this.prevTime ? new const_inputTypeCompose(this.done, this.undone) : this;
  }
  addChanges(arg, arg2, arg3, arg4, arg5) {
    let done = this.done,
      value = done[done.length - 1];
    return value && value.changes && !value.changes.empty && arg.changes && (!arg3 || const_co.test(arg3)) && (!value.selectionsAfter.length && arg2 - this.prevTime < arg4.newGroupDelay && arg4.joinToEvent(arg5, fn_oo(value.changes, arg.changes)) || arg3 == 'input.type.compose') ? done = fn_ze(done, done.length - 1, arg4.minDepth, new Class_Z(arg.changes.compose(value.changes), fn_sn(Class_H.mapEffects(arg.effects, value.changes), value.effects), value.mapped, value.startSelection, const_Q)) : done = fn_ze(done, done.length, arg4.minDepth, arg), new const_inputTypeCompose(done, const_Q, arg2, arg3);
  }
  addSelection(arg, arg2, arg3, arg4) {
    let value = this.done.length ? this.done[this.done.length - 1].selectionsAfter : const_Q;
    return value.length > 0 && arg2 - this.prevTime < arg4 && arg3 == this.prevUserEvent && arg3 && /^select($|\.)/.test(arg3) && fn_so(value[value.length - 1], arg) ? this : new const_inputTypeCompose(fn_an(this.done, arg), this.undone, arg2, arg3);
  }
  addMapping(arg) {
    return new const_inputTypeCompose(fn_Ze2(this.done, arg), fn_Ze2(this.undone, arg), this.prevTime, this.prevUserEvent);
  }
  pop(side, arg, arg2) {
    let value = side == 0 ? this.done : this.undone;
    if (value.length == 0) return null;
    let value2 = value[value.length - 1],
      selection = value2.selectionsAfter[0] || (value2.startSelection ? value2.startSelection.map(value2.changes.invertedDesc, 1) : arg.selection);
    if (arg2 && value2.selectionsAfter.length) return arg.update({
      selection: value2.selectionsAfter[value2.selectionsAfter.length - 1],
      annotations: const_lt.of({
        side,
        rest: fn_lo(value),
        selection
      }),
      userEvent: side == 0 ? 'select.undo' : 'select.redo',
      scrollIntoView: true
    });
    if (value2.changes) {
      let rest = value.length == 1 ? const_Q : value.slice(0, value.length - 1);
      return value2.mapped && (rest = fn_Ze2(rest, value2.mapped)), arg.update({
        changes: value2.changes,
        selection: value2.startSelection,
        effects: value2.effects,
        annotations: const_lt.of({
          side,
          rest,
          selection
        }),
        filter: false,
        userEvent: side == 0 ? 'undo' : 'redo',
        scrollIntoView: true
      });
    } else return null;
  }
}

const_inputTypeCompose.empty = new const_inputTypeCompose(const_Q, const_Q);
