// Markdown that looks like the finished text while it is edited: the marks of a heading, a bold word, a link and so on are
// hidden, and shown again only while the cursor stands in them. The text itself stays plain Markdown.
import { Class_H, Class_W2, Class_ae, Class_j, Class_w, Class_xi, Class_zt, const_selectPointer2, fn_Vt } from "@/vendor/codemirror-python-core.js";
import { fn_os } from "@/vendor/codemirror.js";

/** Longer texts are shown as they are written: every key would have to go through all of it. */
const MOST = 300_000;
const HIDDEN = Class_W2.replace({}), focusSet = Class_H.define();
const INLINE = { StrongEmphasis: 'strong', Emphasis: 'em', Strikethrough: 'strike', InlineCode: 'code' };
const MARKS = new Set(['EmphasisMark', 'StrikethroughMark', 'CodeMark']);
/** Changes the program makes: no undo step, and not reported as typed. */
export const fromOutside = Class_ae.define();

class Mark extends Class_xi {
  constructor(text, name) { super(); this.text = text; this.name = name; }
  eq(other) { return other.text === this.text && other.name === this.name; }
  toDOM() {
    const node = document.createElement('span');
    node.className = this.name;
    node.textContent = this.text;
    return node;
  }
  ignoreEvent() { return false; }
}
class Check extends Class_xi {
  constructor(on, label) { super(); this.on = on; this.label = label; }
  eq(other) { return other.on === this.on && other.label === this.label; }
  toDOM(view) {
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = this.on;
    box.className = 'wb-doc-check';
    box.setAttribute('aria-label', this.label);
    box.disabled = view.state.readOnly;
    box.addEventListener('mousedown', event => event.preventDefault());
    box.addEventListener('click', event => {
      event.preventDefault();
      const from = view.posAtDOM(box);
      if (!view.state.readOnly) view.dispatch({ changes: { from: from + 1, to: from + 2, insert: this.on ? ' ' : 'x' }, userEvent: 'input' });
    });
    return box;
  }
}
class Rule extends Class_xi {
  eq() { return true; }
  toDOM() {
    const node = document.createElement('span');
    node.className = 'wb-doc-rule';
    return node;
  }
  ignoreEvent() { return false; }
}
class Picture extends Class_xi {
  constructor(src, alt, address) { super(); this.src = src; this.alt = alt; this.address = address; }
  eq(other) { return other.src === this.src && other.alt === this.alt; }
  toDOM(view) {
    const node = document.createElement('span');
    node.className = 'wb-doc-picture';
    node.textContent = this.alt || this.src;
    Promise.resolve(this.address?.(this.src)).then(url => {
      if (!url) return;
      const image = new Image();
      image.alt = this.alt;
      image.onload = () => { node.replaceChildren(image); view.requestMeasure(); };
      image.src = url;
    }, () => {});
    return node;
  }
  ignoreEvent() { return false; }
}

const COMMIT = 'wb-doc-commit';
/** The cell the user is typing in; its text is part of the document only once it is taken over. */
export const openCell = root => root?.querySelector('.wb-doc-cell') ?? null;
export const takeCell = root => openCell(root)?.dispatchEvent(new Event(COMMIT));
/** Takes it over because the text is about to change; the user goes on typing in the same cell of the table drawn anew. */
export function settleCell(root) {
  const input = openCell(root), inCell = !!input && document.activeElement === input, at = input?.closest('[data-at]')?.dataset.at, chosen = [input?.selectionStart, input?.selectionEnd];
  const tables = () => [...root.querySelectorAll('.wb-doc-table')], index = input ? tables().indexOf(input.closest('.wb-doc-table')) : -1;
  takeCell(root);
  if (!inCell || !at) return;
  setTimeout(() => {
    const now = document.activeElement;
    if (openCell(root) || now && now !== document.body && !root.contains(now)) return;
    tables()[index]?.querySelector(`[data-at="${at}"]`)?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    const next = openCell(root);
    // All of it is chosen right after the click: then the first letter replaces it, as before.
    next?.setSelectionRange(...chosen);
  });
}

const cellText = text => text.replace(/\\\|/g, '|');
/** A table drawn as one; a click on a cell edits that cell only. */
class Table extends Class_xi {
  constructor(source, rows, align, options) { super(); this.source = source; this.rows = rows; this.align = align; this.options = options; }
  eq(other) { return other.source === this.source; }
  toDOM(view) {
    const box = document.createElement('div'), table = document.createElement('table');
    box.className = 'wb-doc-table';
    this.rows.forEach((cells, y) => {
      const row = table.insertRow();
      for (let x = 0; x < this.rows[0].length; x++) {
        const cell = document.createElement(y ? 'td' : 'th');
        cell.style.textAlign = this.align[x] ?? '';
        this.draw(cell, cells[x]?.text ? cells[x] : null);
        cell.dataset.at = `${y}:${x}`;
        row.append(cell);
      }
    });
    box.append(table);
    box.addEventListener('mousedown', event => {
      if (event.target.closest?.('input')) return;
      // Also for a link: an open cell keeps the focus, else the table is drawn anew before the click arrives.
      event.preventDefault();
      if ((event.ctrlKey || event.metaKey) && event.target.closest?.('a')) return;
      const cell = event.target.closest?.('[data-at]');
      if (cell && !view.state.readOnly) this.edit(view, box, cell);
    });
    // Never where the address leads: that would be another page in the window of the app.
    for (const kind of ['click', 'auxclick']) box.addEventListener(kind, event => {
      const link = event.target.closest?.('a');
      if (!link) return;
      event.preventDefault();
      if (view.state.readOnly || event.ctrlKey || event.metaKey) this.options.openLink?.(link.getAttribute('href'));
    });
    return box;
  }
  draw(cell, part) {
    cell.innerHTML = part ? fn_os(cellText(part.text), {}).replace(/^\s*<p>([\s\S]*)<\/p>\s*$/, '$1') : '';
  }
  edit(view, box, cell) {
    const [y, x] = cell.dataset.at.split(':').map(Number), part = this.rows[y][x], start = view.posAtDOM(box);
    // The row is shorter than the table: the user completes it in the text itself.
    if (!part) { view.dispatch({ selection: Class_w.cursor(start + this.rows[y].end) }); view.focus(); return; }
    const input = document.createElement('input');
    input.className = 'wb-doc-cell';
    input.value = cellText(part.text);
    input.setAttribute('aria-label', view.state.phrase('Cell'));
    let done = false;
    const end = keep => {
      if (done) return;
      done = true;
      const insert = input.value.replace(/\\?\|/g, '\\|').trim(), from = view.posAtDOM(box) + part.from;
      if (keep && insert !== part.text && view.state.sliceDoc(from, from + part.text.length) === part.text) {
        view.dispatch({ changes: { from, to: from + part.text.length, insert: part.text ? insert : ` ${insert}` }, userEvent: 'input' });
      } else this.draw(cell, part.text ? part : null);
    };
    input.addEventListener('blur', () => end(true));
    input.addEventListener(COMMIT, () => end(true));
    input.addEventListener('keydown', event => {
      event.stopPropagation();
      if (event.isComposing) return;
      if (event.key === 'Enter') event.preventDefault(), end(true), view.focus();
      else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') event.preventDefault(), end(true), view.focus(), this.options.save?.();
      else if (event.key === 'Escape') event.preventDefault(), end(false), view.focus();
      else if (event.key === 'Tab') {
        const width = this.rows[0].length, next = y * width + x + (event.shiftKey ? -1 : 1);
        if (next < 0 || next >= this.rows.length * width) return;
        event.preventDefault();
        const line = view.state.doc.lineAt(view.posAtDOM(box)).from;
        end(true);
        // The table may have been drawn anew.
        const other = [...view.contentDOM.querySelectorAll('.wb-doc-table')].find(node => view.posAtDOM(node) === line);
        other?.querySelector(`[data-at="${Math.floor(next / width)}:${next % width}"]`)?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
      }
    });
    cell.replaceChildren(input);
    input.focus();
    input.select();
  }
  ignoreEvent() { return true; }
  get estimatedHeight() { return this.rows.length * 38; }
}

function tableOf(node, doc, options) {
  const rows = [];
  let align = [];
  for (let row = node.firstChild; row; row = row.nextSibling) {
    if (row.name === 'TableDelimiter') { align = doc.sliceString(row.from, row.to).replace(/^\s*\||\|\s*$/g, '').split('|').map(part => /^\s*:.*:\s*$/.test(part) ? 'center' : /:\s*$/.test(part) ? 'right' : ''); continue; }
    if (row.name !== 'TableHeader' && row.name !== 'TableRow') continue;
    // By the bars: a cell without text has no node of its own.
    const bars = row.getChildren('TableDelimiter').map(bar => bar.from), list = [];
    if (bars[0] !== row.from) bars.unshift(row.from - 1);
    if (bars.length < 2 || doc.sliceString(bars.at(-1) + 1, row.to).trim()) bars.push(row.to);
    for (let i = 1; i < bars.length; i++) {
      const start = bars[i - 1] + 1, text = doc.sliceString(start, bars[i]);
      list.push({ text: text.trim(), from: start + (text.trim() ? /^\s*/.exec(text)[0].length : 0) - node.from });
    }
    list.end = row.to - node.from;
    if (!rows.length) list.length = Math.max(list.length, align.length);
    rows.push(list);
  }
  return new Table(doc.sliceString(node.from, node.to), rows, align, options);
}

function build(state, focused, options) {
  const { doc } = state, found = [];
  if (doc.length > MOST) return Class_W2.none;
  const ranges = focused ? state.selection.ranges : [];
  const touched = (from, to) => ranges.some(range => range.from <= to && range.to >= from);
  const onLines = (from, to) => touched(doc.lineAt(from).from, doc.lineAt(to).to);
  const lines = (from, to, name) => {
    for (let at = doc.lineAt(from).number, last = doc.lineAt(Math.max(from, to)).number; at <= last; at++) found.push(Class_W2.line({ class: name }).range(doc.line(at).from));
  };
  for (let at = 1; at <= doc.lines; at++) { const line = doc.line(at); if (!line.length) found.push(Class_W2.line({ class: 'wb-doc-gap' }).range(line.from)); }
  const hide = (from, to) => { if (to > from) found.push(HIDDEN.range(from, to)); };
  const inline = (node, name, shown = touched(node.from, node.to)) => {
    if (node.to > node.from) found.push(Class_W2.mark({ class: `wb-doc-${name}` }).range(node.from, node.to));
    if (!shown) for (let part = node.firstChild; part; part = part.nextSibling) if (MARKS.has(part.name)) hide(part.from, part.to);
  };
  // Facts at the head of a file ("---") are no heading.
  let head = 0;
  if (/^---[ \t]*$/.test(doc.line(1).text)) for (let at = 2; at <= Math.min(doc.lines, 60); at++) if (/^(---|\.\.\.)[ \t]*$/.test(doc.line(at).text)) { head = doc.line(at).to; lines(0, head, 'wb-doc-facts'); break; }

  fn_Vt(state).iterate({
    enter(ref) {
      const { name, from, to } = ref;
      if (to <= head && name !== 'Document') return false;
      if (from < head && name !== 'Document') return false;
      const level = /^(?:ATX|Setext)Heading(\d)$/.exec(name)?.[1];
      if (level) {
        lines(from, to, `wb-doc-h wb-doc-h${level}`);
        if (!onLines(from, to)) for (let part = ref.node.firstChild; part; part = part.nextSibling) if (part.name === 'HeaderMark') {
          const line = doc.lineAt(part.from);
          if (part.from === from) hide(part.from, Math.min(to, part.to + (/^[ \t]*/.exec(doc.sliceString(part.to, line.to))[0].length)));
          else if (line.from !== doc.lineAt(from).from) found.push(Class_W2.mark({ class: 'wb-doc-dim' }).range(part.from, part.to));
          else hide(part.from - /[ \t]*$/.exec(doc.sliceString(line.from, part.from))[0].length, part.to);
        }
        return;
      }
      if (INLINE[name]) return inline(ref.node, INLINE[name]);
      switch (name) {
        case 'Link': {
          const url = ref.node.getChild('URL'), marks = ref.node.getChildren('LinkMark');
          if (!url || marks.length < 2) return;
          found.push(Class_W2.mark({ class: 'wb-doc-link', attributes: { title: doc.sliceString(url.from, url.to) } }).range(from, to));
          if (!touched(from, to)) hide(marks[0].from, marks[0].to), hide(marks[1].from, to);
          return;
        }
        case 'Image': {
          const url = ref.node.getChild('URL'), marks = ref.node.getChildren('LinkMark');
          if (!url || marks.length < 2 || touched(from, to) || doc.lineAt(from).number !== doc.lineAt(to).number) return;
          found.push(Class_W2.replace({ widget: new Picture(doc.sliceString(url.from, url.to).replace(/^<|>$/g, ''), doc.sliceString(marks[0].to, marks[1].from), options.picture) }).range(from, to));
          return false;
        }
        case 'URL':
        case 'Autolink':
          if (ref.node.parent?.name !== 'Link' && ref.node.parent?.name !== 'Image') found.push(Class_W2.mark({ class: 'wb-doc-link' }).range(from, to));
          return;
        case 'Blockquote':
          lines(from, to, 'wb-doc-quote');
          return;
        case 'QuoteMark':
          if (!onLines(from, to)) hide(from, Math.min(doc.lineAt(from).to, to + (doc.sliceString(to, to + 1) === ' ' ? 1 : 0)));
          return;
        case 'ListItem':
          lines(from, from, 'wb-doc-item');
          return;
        case 'ListMark': {
          const task = ref.node.parent?.getChild('Task');
          if (!/^[-*+]$/.test(doc.sliceString(from, to))) found.push(Class_W2.mark({ class: 'wb-doc-number' }).range(from, to));
          else if (!touched(from, to)) task ? hide(from, Math.min(doc.lineAt(from).to, to + 1)) : found.push(Class_W2.replace({ widget: new Mark('•', 'wb-doc-bullet') }).range(from, to));
          return;
        }
        case 'TaskMarker': {
          const on = /x/i.test(doc.sliceString(from, to));
          if (on && ref.node.parent.to > to) found.push(Class_W2.mark({ class: 'wb-doc-done' }).range(to, ref.node.parent.to));
          if (!touched(from + 1, to - 1)) found.push(Class_W2.replace({ widget: new Check(on, doc.sliceString(to, ref.node.parent.to).trim() || state.phrase('Task')) }).range(from, to));
          return;
        }
        case 'HorizontalRule':
          if (!onLines(from, to)) found.push(Class_W2.replace({ widget: new Rule() }).range(from, to));
          return;
        case 'FencedCode':
        case 'CodeBlock': {
          lines(from, to, 'wb-doc-block');
          found.push(Class_W2.line({ class: 'is-first' }).range(doc.lineAt(from).from), Class_W2.line({ class: 'is-last' }).range(doc.lineAt(to).from));
          for (const kind of ['CodeMark', 'CodeInfo']) for (const part of ref.node.getChildren(kind)) if (part.to > part.from) found.push(Class_W2.mark({ class: 'wb-doc-dim' }).range(part.from, part.to));
          return false;
        }
        case 'Table':
          if (doc.lineAt(from).from !== from || doc.lineAt(to).to !== to || touched(from, to)) { lines(from, to, 'wb-doc-raw'); return; }
          found.push(Class_W2.replace({ widget: tableOf(ref.node, doc, options), block: true }).range(from, to));
          return false;
        case 'HTMLBlock':
        case 'CommentBlock':
          lines(from, to, 'wb-doc-raw');
          return false;
      }
    }
  });
  return Class_W2.set(found, true);
}

/** Extensions of the editor. `picture(src)` gives an address that can be shown, or null. */
export function livePreview(options = {}) {
  const focus = Class_zt.define({
    create: () => false,
    update: (value, transaction) => transaction.effects.reduce((on, effect) => effect.is(focusSet) ? effect.value : on, value)
  });
  const field = Class_zt.define({
    create: state => build(state, state.field(focus), options),
    update(value, transaction) {
      const { state, startState } = transaction, focused = state.field(focus);
      if (!transaction.docChanged && focused === startState.field(focus) && fn_Vt(state) === fn_Vt(startState) && (!focused || state.selection.eq(startState.selection))) return value;
      return build(state, focused, options);
    },
    provide: self => const_selectPointer2.decorations.from(self)
  });
  return [focus, field, const_selectPointer2.focusChangeEffect.of((state, on) => focusSet.of(on))];
}

const WRAPS = { bold: '**', italic: '*', code: '`' };
/** The buttons above the text and their keys. */
export function format(view, kind) {
  const { state } = view;
  if (state.readOnly) return false;
  if (WRAPS[kind]) {
    const mark = WRAPS[kind], size = mark.length;
    view.dispatch(state.changeByRange(range => {
      const { from, to } = range, around = state.sliceDoc(Math.max(0, from - size), from) === mark && state.sliceDoc(to, to + size) === mark;
      // "**" around the words is bold, not italic twice.
      const other = kind === 'italic' && state.sliceDoc(Math.max(0, from - 2), from) === '**' && state.sliceDoc(Math.max(0, from - 3), from) !== '***';
      if (around && !other) return { changes: [{ from: from - size, to: from }, { from: to, to: to + size }], range: Class_w.range(from - size, to - size) };
      return { changes: [{ from, insert: mark }, { from: to, insert: mark }], range: Class_w.range(from + size, to + size) };
    }), { userEvent: 'input' });
  } else if (kind === 'link') {
    const { from, to } = state.selection.main, text = state.sliceDoc(from, to);
    view.dispatch({ changes: { from, to, insert: `[${text}](https://)` }, selection: text ? Class_w.range(from + text.length + 3, from + text.length + 11) : Class_w.cursor(from + 1), userEvent: 'input' });
  } else {
    const START = { heading: /^(#{1,6})[ \t]+/, bullets: /^([ \t]*)[-*+][ \t]+(?!\[[ xX]\] )/, tasks: /^([ \t]*)[-*+][ \t]+\[[ xX]\][ \t]+/, quote: /^>[ \t]?/ }[kind];
    const changes = [], seen = new Set();
    for (const range of state.selection.ranges) for (let at = state.doc.lineAt(range.from).number; at <= state.doc.lineAt(range.to).number; at++) seen.add(at);
    const list = [...seen].map(at => state.doc.line(at)), all = list.every(line => START.test(line.text));
    for (const line of list) {
      const match = START.exec(line.text), any = /^[ \t]*(?:[-*+]|\d+[.)])[ \t]+(?:\[[ xX]\][ \t]+)?/.exec(line.text), indent = /^[ \t]*/.exec(line.text)[0].length;
      // Text, large, middle, small heading, text again.
      if (kind === 'heading') { const level = match?.[1].length ?? 0; changes.push({ from: line.from, to: line.from + (match?.[0].length ?? 0), insert: level >= 3 ? '' : `${'#'.repeat(level + 1)} ` }); }
      else if (kind === 'quote') changes.push(all ? { from: line.from, to: line.from + match[0].length } : { from: line.from, insert: '> ' });
      else changes.push({ from: line.from + indent, to: line.from + Math.max(indent, any?.[0].length ?? 0), insert: all ? '' : kind === 'tasks' ? '- [ ] ' : '- ' });
    }
    view.dispatch({ changes, userEvent: 'input' });
  }
  view.focus();
  return true;
}
export const quietly = [fromOutside.of(true), Class_j.addToHistory.of(false)];
