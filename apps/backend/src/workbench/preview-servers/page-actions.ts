/** What the preview tools do on a page besides clicking, typing and reading: keys, scrolling, waiting, dragging, scripts. */
import { AutomationError, HELPERS, PAGE_INFO_SCRIPT, frameUrlOf, originKey, remoteText } from "./automation";
import { redactSecrets } from "../errors";

const SCRIPT_RESULT_MAX = 2e4, SCRIPT_TIMEOUT_MS = 2e4;

// ---------------------------------------------------------------------------
// Keys
// ---------------------------------------------------------------------------
const NAMED: Record<string, any[]> = {
  enter: ["Enter", "Enter", 13, "\r"], return: ["Enter", "Enter", 13, "\r"], tab: ["Tab", "Tab", 9], escape: ["Escape", "Escape", 27], esc: ["Escape", "Escape", 27],
  backspace: ["Backspace", "Backspace", 8], delete: ["Delete", "Delete", 46], del: ["Delete", "Delete", 46], insert: ["Insert", "Insert", 45], space: [" ", "Space", 32, " "],
  arrowup: ["ArrowUp", "ArrowUp", 38], arrowdown: ["ArrowDown", "ArrowDown", 40], arrowleft: ["ArrowLeft", "ArrowLeft", 37], arrowright: ["ArrowRight", "ArrowRight", 39],
  up: ["ArrowUp", "ArrowUp", 38], down: ["ArrowDown", "ArrowDown", 40], left: ["ArrowLeft", "ArrowLeft", 37], right: ["ArrowRight", "ArrowRight", 39],
  home: ["Home", "Home", 36], end: ["End", "End", 35], pageup: ["PageUp", "PageUp", 33], pagedown: ["PageDown", "PageDown", 34]
};
for (let i = 1; i <= 12; i++) NAMED[`f${i}`] = [`F${i}`, `F${i}`, 111 + i];
const MODIFIERS: Record<string, number> = { alt: 1, option: 1, ctrl: 2, control: 2, meta: 4, cmd: 4, command: 4, win: 4, shift: 8 }, MODIFIER_NAMES = [[2, "Ctrl"], [1, "Alt"], [4, "Meta"], [8, "Shift"]];
const PUNCTUATION: Record<string, any[]> = { "-": ["Minus", 189], "=": ["Equal", 187], "+": ["Equal", 187], ",": ["Comma", 188], ".": ["Period", 190], "/": ["Slash", 191], "?": ["Slash", 191], ";": ["Semicolon", 186], "'": ["Quote", 222], "[": ["BracketLeft", 219], "]": ["BracketRight", 221], "\\": ["Backslash", 220], "`": ["Backquote", 192] };

/** "Enter", "ctrl+a", "shift+Tab", "?" → what the browser gets; `label` is what the user reads on the card. */
function parseKey(raw: any) {
  const text = String(raw ?? "").trim() || (raw === " " ? "space" : "");
  const parts = text === "+" ? ["+"] : text.endsWith("++") ? [...text.slice(0, -2).split("+"), "+"] : text.split("+"), last = parts.pop()!;
  let modifiers = 0;
  for (const p of parts) {
    const bit = MODIFIERS[p.trim().toLowerCase()];
    if (!bit) throw new AutomationError("bad_key", `unknown key ${JSON.stringify(raw)}; use names like Enter, Tab, Escape, ArrowDown, a, ctrl+a, shift+Tab`);
    modifiers |= bit;
  }
  let key, code, keyCode, chars;
  const named = NAMED[last.trim().toLowerCase()];
  if (named) [key, code, keyCode, chars] = named;
  else if ([...last].length === 1) {
    key = modifiers & 8 ? last.toUpperCase() : last, chars = key;
    const upper = last.toUpperCase();
    if (/^[A-Z]$/.test(upper)) code = `Key${upper}`, keyCode = upper.charCodeAt(0);
    else if (/^[0-9]$/.test(last)) code = `Digit${last}`, keyCode = last.charCodeAt(0);
    else [code, keyCode] = PUNCTUATION[last] ?? ["", 0];
  } else throw new AutomationError("bad_key", `unknown key ${JSON.stringify(raw)}; use names like Enter, Tab, Escape, ArrowDown, a, ctrl+a, shift+Tab`);
  if (modifiers & 7) chars = void 0;
  // The clipboard is the user's: a page must neither get it nor change it.
  const command = modifiers & 6, letter = key.toLowerCase();
  if (command && ["c", "x", "v"].includes(letter) || key === "Insert" && (modifiers & 10) || key === "Delete" && modifiers & 8)
    throw new AutomationError("clipboard", "copy, cut and paste keys are not available: the clipboard belongs to the user. Use preview_fill to enter text.");
  // The keys of the app and of the system stay with the user.
  if (modifiers & 4 && key !== "Enter") throw new AutomationError("bad_key", "shortcuts with the Windows / Command key are not available");
  return { key, code, keyCode, text: chars, modifiers, submits: key === "Enter" || key === " ", label: [...MODIFIER_NAMES.filter(([bit]: any) => modifiers & bit).map(([, n]) => n), key === " " ? "Space" : key].join("+") };
}

const FOCUSED_SCRIPT = String.raw`(() => {
${HELPERS}
  let el = document.activeElement;
  while (el && el.shadowRoot && el.shadowRoot.activeElement) el = el.shadowRoot.activeElement;
  if (!el || el === document.body || el === document.documentElement) return { target: null, desc: null, frame: null };
  return { target: targetOf(el), desc: describe(el), frame: frameInfo(el), box: frameBox(el) };
})()`;
/** The element that keys go to. */
async function focused(a: any, sessionId: any) {
  const page = await a.page(sessionId), context = await a.contextOf(page), r = await a.evalWorld(page, FOCUSED_SCRIPT);
  return { page: context, target: r?.target ?? void 0, desc: r?.desc ?? null, frame: r?.frame ?? null, inFrame: await a.insideFrame(page, r?.box) };
}
async function pressKey(a: any, sessionId: any, key: any, opts: any = {}) {
  const page = await a.page(sessionId);
  await a.assertUnchanged(page, opts.expect);
  const now = await a.evalWorld(page, FOCUSED_SCRIPT);
  if ((now?.desc ?? null) !== opts.desc) throw new AutomationError("focus_moved", "another element got the focus after it was checked, so no key was pressed; try again");
  const mark = page.console.length, epoch = page.navEpoch, base = { key: key.key, code: key.code, windowsVirtualKeyCode: key.keyCode, modifiers: key.modifiers };
  for (let i = 0; i < (opts.times ?? 1); i++) {
    if (page.navEpoch !== epoch) break;
    await page.cdp.send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...base });
    key.text !== void 0 && await page.cdp.send("Input.dispatchKeyEvent", { type: "char", ...base, text: key.text });
    await page.cdp.send("Input.dispatchKeyEvent", { type: "keyUp", ...base });
  }
  await a.settle(page, epoch);
  const info = await a.evalMain(page, PAGE_INFO_SCRIPT).catch(() => ({ url: "" }));
  return { url: info.url, newConsole: a.consoleSince(page, mark, opts.expect.origin) };
}

// ---------------------------------------------------------------------------
// Scrolling and hovering
// ---------------------------------------------------------------------------
const POINT_SCRIPT = (ref: any, selector: any, scroll: any) => String.raw`(() => {
${HELPERS}
  let el = null;
  if (${JSON.stringify(ref || selector ? 1 : 0)}) {
    const r = resolve(${JSON.stringify(ref)}, ${JSON.stringify(selector)});
    if (r.error) return r;
    el = r.el;
    if (${JSON.stringify(scroll)}) el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
  }
  const b = el ? el.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight };
  const x = Math.min(Math.max(b.left + b.width / 2, 1), innerWidth - 1), y = Math.min(Math.max(b.top + b.height / 2, 1), innerHeight - 1);
  const top = document.elementFromPoint(x, y);
  let box = top;
  for (; box && box !== document.body && box !== document.documentElement; box = box.parentElement) {
    const st = getComputedStyle(box);
    if (/(auto|scroll|overlay)/.test(st.overflowY) && box.scrollHeight > box.clientHeight + 1 || /(auto|scroll|overlay)/.test(st.overflowX) && box.scrollWidth > box.clientWidth + 1) break;
  }
  const root = document.scrollingElement || document.documentElement;
  if (!box || box === document.body || box === document.documentElement) box = root;
  return { x, y, width: b.width, height: b.height, desc: el ? describe(el) : null, frame: frameInfo(top), box: box === root ? 'page' : describe(box),
    at: { left: Math.round(box.scrollLeft), top: Math.round(box.scrollTop), maxLeft: Math.max(0, box.scrollWidth - box.clientWidth), maxTop: Math.max(0, box.scrollHeight - box.clientHeight) } };
})()`;
async function pointOf(a: any, sessionId: any, target: any, scroll: any) {
  const page = await a.page(sessionId), context = await a.contextOf(page), ref = target.ref ?? null, selector = target.selector ?? null;
  if (ref && page.snapshotEpoch !== page.navEpoch) throw a.targetError("unknown_ref", ref, selector);
  const r = await a.evalWorld(page, POINT_SCRIPT(ref, selector, scroll));
  if (r?.error) throw a.targetError(r.error, ref, selector);
  return { page, context, ...r };
}
const soon = (p: any, ms: any) => Promise.race([p, new Promise((resolve) => setTimeout(resolve, ms).unref?.())]);
async function scroll(a: any, sessionId: any, { ref, selector, direction, amount }: any, opts: any) {
  const target = { ref, selector };
  // Without a direction: bring the element into view.
  if (!direction) {
    const p = await pointOf(a, sessionId, target, true);
    a.assertStillOn(p.page, opts.expect, p.context.url);
    return { desc: p.desc, box: p.box, at: p.at };
  }
  const p = await pointOf(a, sessionId, target, false), page = p.page;
  await a.assertUnchanged(page, opts.expect);
  const down = direction === "down" || direction === "right" ? 1 : -1, by = (amount ?? Math.round((direction === "up" || direction === "down" ? p.height || 600 : p.width || 800) * .8)) * down;
  await page.cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: p.x, y: p.y, button: "none" });
  await soon(page.cdp.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: p.x, y: p.y, deltaX: direction === "left" || direction === "right" ? by : 0, deltaY: direction === "up" || direction === "down" ? by : 0 }), 3e3);
  let before = p.at, after = p;
  // Until the page rests (smooth scrolling).
  for (let i = 0, last = null; i < 15; i++) {
    await new Promise((r) => setTimeout(r, 80));
    after = await pointOf(a, sessionId, target, false);
    const now = JSON.stringify(after.at);
    if (now === last && i > 2) break;
    last = now;
  }
  a.assertStillOn(page, opts.expect, after.context.url);
  return { desc: p.desc, box: p.box, at: after.at, moved: after.at.left !== before.left || after.at.top !== before.top };
}
async function hover(a: any, sessionId: any, target: any, opts: any) {
  const p = await pointOf(a, sessionId, target, true), page = p.page;
  if (p.width <= 0 || p.height <= 0) throw new AutomationError("not_found", `${p.desc} has no visible area`);
  if (JSON.stringify(p.frame) !== JSON.stringify(opts.frame ?? null)) throw new AutomationError("frame_changed", "what is under the pointer changed after it was checked, so nothing was done; try again");
  await a.assertUnchanged(page, opts.expect);
  const mark = page.console.length, epoch = page.navEpoch;
  await page.cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: p.x, y: p.y, button: "none" });
  await a.settle(page, epoch);
  return { desc: p.desc, newConsole: a.consoleSince(page, mark, opts.expect.origin) };
}

// ---------------------------------------------------------------------------
// Waiting
// ---------------------------------------------------------------------------
async function waitFor(a: any, sessionId: any, { seconds, text, textGone, url }: any, opts: any) {
  const page = await a.page(sessionId), started = Date.now(), ms = seconds * 1e3, conditional = text !== void 0 || textGone !== void 0 || url !== void 0;
  await a.assertUnchanged(page, opts.expect);
  for (; ; ) {
    if (opts.signal?.aborted) throw new AutomationError("aborted", "the wait was stopped");
    // The approval was for this site; what another site shows is not looked at.
    if (page.mainOrigin !== opts.expect.origin) throw new AutomationError("navigated", "the page went to another site while waiting; use preview_snapshot to continue there");
    if (conditional) {
      const s = await a.evalWorld(page, `({ url: location.href, ready: document.readyState, text: document.body ? document.body.innerText : "" })`).catch(() => null);
      if (s && originKey(s.url) === opts.expect.origin && (text === void 0 || s.text.includes(text)) && (textGone === void 0 || s.ready !== "loading" && !s.text.includes(textGone)) && (url === void 0 || s.url.includes(url)))
        return { met: true, conditional, ms: Date.now() - started };
    }
    const left = ms - (Date.now() - started);
    if (left <= 0) return { met: !conditional, conditional, ms: Date.now() - started };
    await new Promise((r) => setTimeout(r, Math.min(left, 150)));
  }
}

// ---------------------------------------------------------------------------
// Dragging
// ---------------------------------------------------------------------------
const DRAG_SCRIPT = (from: any, to: any) => String.raw`(() => {
${HELPERS}
  const a = resolve(${JSON.stringify(from.ref ?? null)}, ${JSON.stringify(from.selector ?? null)});
  if (a.error) return { ...a, which: 'from' };
  const b = resolve(${JSON.stringify(to.ref ?? null)}, ${JSON.stringify(to.selector ?? null)});
  if (b.error) return { ...b, which: 'to' };
  const at = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, area: r.width * r.height }; };
  const inside = (p) => p.area > 0 && p.x >= 0 && p.y >= 0 && p.x < innerWidth && p.y < innerHeight;
  if (!inside(at(a.el)) || !inside(at(b.el))) a.el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
  if (!inside(at(b.el))) b.el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
  const p = at(a.el), q = at(b.el);
  if (!inside(p) || !inside(q)) return { error: 'apart' };
  const top = document.elementFromPoint(p.x, p.y), end = document.elementFromPoint(q.x, q.y);
  const covered = (el, t) => !!t && t !== el && !el.contains(t) && !t.contains(el);
  const target = targetOf(a.el), goal = targetOf(b.el);
  target.text = clip([target.text, goal.text, goal.className, goal.id].join(' | '), 400);
  target.clickable = clickableOf(a.el);
  return { from: p, to: q, target, desc: describe(a.el), toDesc: describe(b.el), covered: covered(a.el, top) ? describe(top) : null, frame: frameInfo(top) || frameInfo(end) };
})()`;
async function probeDrag(a: any, sessionId: any, from: any, to: any) {
  const page = await a.page(sessionId), context = await a.contextOf(page);
  for (const t of [from, to]) if (t.ref && page.snapshotEpoch !== page.navEpoch) throw a.targetError("unknown_ref", t.ref, null);
  const r = await a.evalWorld(page, DRAG_SCRIPT(from, to));
  if (r?.error === "apart") throw new AutomationError("not_found", "the two elements are not on the screen at the same time; make the page larger with preview_resize or scroll first");
  if (r?.error) throw a.targetError(r.error, (r.which === "to" ? to : from).ref ?? null, (r.which === "to" ? to : from).selector ?? null);
  if (r.covered) throw new AutomationError("covered", `${r.desc} is covered by ${r.covered}, so nothing was dragged`);
  return { page: context, ...r };
}
async function drag(a: any, sessionId: any, from: any, to: any, opts: any) {
  const page = await a.page(sessionId), p = await probeDrag(a, sessionId, from, to);
  if (p.frame || p.desc !== opts.desc || p.toDesc !== opts.toDesc) throw new AutomationError("changed", "the elements changed after they were checked, so nothing was dragged; take a new snapshot and try again");
  await a.assertUnchanged(page, opts.expect);
  const mark = page.console.length, epoch = page.navEpoch, send = (method: any, params: any) => page.cdp.send(method, params), mouse = (type: any, at: any, buttons: any) => send("Input.dispatchMouseEvent", { type, x: at.x, y: at.y, button: "left", buttons, clickCount: 1 });
  let data: any = null, moved = 0;
  const off = page.cdp.on("Input.dragIntercepted", (e: any) => {
    data = e.data;
  });
  // Without this the browser would start a drag of the operating system, outside the page.
  await send("Input.setInterceptDrags", { enabled: true });
  try {
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: p.from.x, y: p.from.y, button: "none" });
    await mouse("mousePressed", p.from, 1);
    const STEPS = 12, step = (i: any) => ({ x: p.from.x + (p.to.x - p.from.x) * i / STEPS, y: p.from.y + (p.to.y - p.from.y) * i / STEPS });
    for (let i = 1; i <= STEPS && !data; i++) await soon(mouse("mouseMoved", step(i), 1), 1e3), moved = i, await new Promise((r) => setTimeout(r, 15));
    if (data) {
      const move = (type: any, at: any) => send("Input.dispatchDragEvent", { type, x: at.x, y: at.y, data });
      await move("dragEnter", step(moved));
      for (let i = moved; i <= STEPS; i++) await move("dragOver", step(i));
      await move("drop", p.to);
    }
  } finally {
    await soon(mouse("mouseReleased", p.to, 0), 1e3).catch(() => {
    });
    await send("Input.setInterceptDrags", { enabled: false }).catch(() => {
    });
    off?.();
  }
  await a.settle(page, epoch);
  const info = await a.evalMain(page, PAGE_INFO_SCRIPT).catch(() => ({ url: "" }));
  return { desc: p.desc, toDesc: p.toDesc, url: info.url, newConsole: a.consoleSince(page, mark, opts.expect.origin) };
}

// ---------------------------------------------------------------------------
// Scripts
// ---------------------------------------------------------------------------
const CONTROLS_SCRIPT = String.raw`(() => {
${HELPERS}
  const roots = [document], texts = new Set();
  let seen = 0;
  for (let i = 0; i < roots.length; i++) for (const e of roots[i].querySelectorAll('*')) {
    if (++seen > 20000) break;
    if (e.shadowRoot) roots.push(e.shadowRoot);
    if (texts.size > 3000 || /^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT|OPTION)$/.test(e.tagName) || /^(H[1-6]|P|LI|T[DH]|D[TD]|LABEL|LEGEND)$/.test(e.tagName) && !e.closest('a,button,[onclick]')) continue;
    const t = e.getAttribute('alt') || e.getAttribute('aria-label') || String(e.textContent || '').slice(0, 400);
    if (t.trim() && t.length < 400) texts.add(clip(t, 200));
  }
  const forms = roots.flatMap((r) => [...r.querySelectorAll('form')]).slice(0, 100).map((f) => ({ formAction: absUrl(plain(f).getAttribute('action') || ''), formFields: fieldFacts(plain(f).elements), text: formButtonOf(f) }));
  const all = (s, n) => roots.flatMap((r) => [...r.querySelectorAll(s)]).slice(0, n);
  return {
    texts: [...texts], forms, fields: fieldFacts(all('input,select,textarea', 60)),
    labels: all('button,input[type=submit],input[type=button],input[type=image],[role=button]', 400).concat(all('[onclick]', 400).filter((e) => (e.innerText || '').trim().length <= 60)).map(targetOf).map((t) => ({ tag: 'button', text: t.text, ariaLabel: t.ariaLabel, value: t.value, name: t.name, id: t.id, className: t.className, formAction: t.formAction })),
  };
})()`;
/** The buttons and fields of the page: a script can use any of them. */
async function controls(a: any, sessionId: any) {
  const page = await a.page(sessionId), context = await a.contextOf(page);
  return { page: context, ...await a.evalWorld(page, CONTROLS_SCRIPT) };
}
async function runScript(a: any, sessionId: any, expression: any, opts: any) {
  const page = await a.page(sessionId);
  await a.assertUnchanged(page, opts.expect);
  const mark = page.console.length, epoch = page.navEpoch;
  const run = page.cdp.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true, replMode: true, userGesture: false, timeout: SCRIPT_TIMEOUT_MS });
  run.catch(() => {
  });
  const r = await Promise.race([run, new Promise((resolve) => setTimeout(() => resolve({ late: true }), SCRIPT_TIMEOUT_MS - 1e3).unref?.())]);
  if (r.late) throw new AutomationError("timeout", "the script did not finish in time; it may still run in the page");
  await a.settle(page, epoch);
  const url = frameUrlOf((await page.cdp.send("Page.getFrameTree")).frameTree.frame);
  let failed = null, value = "";
  if (r.exceptionDetails) failed = String(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  else value = r.result?.type === "object" && r.result.value !== void 0 ? JSON.stringify(r.result.value, null, 1) : remoteText(r.result);
  const text = redactSecrets(String(failed ?? value ?? ""));
  return { failed: failed !== null, text: text.length > SCRIPT_RESULT_MAX ? `${text.slice(0, SCRIPT_RESULT_MAX)}\n… (${text.length - SCRIPT_RESULT_MAX} more characters)` : text, url, newConsole: a.consoleSince(page, mark, opts.expect.origin) };
}

export { SCRIPT_RESULT_MAX, controls, drag, focused, hover, parseKey, pointOf, pressKey, probeDrag, runScript, scroll, waitFor };
