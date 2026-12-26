// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { trackNetwork } from "./page-network";

function originKey(url2) {
  try {
    let u2 = new URL(url2);
    return u2.protocol === "file:" ? u2.href : u2.origin;
  } catch {
    return url2;
  }
}
function sameFrame(a, b) {
  return !a || !b ? !a && !b : a.tag === b.tag && a.src === b.src && a.sameOrigin === b.sameOrigin && a.href === b.href;
}
function frameUrlOf(f) {
  return f.unreachableUrl || `${f.url}${f.urlFragment ?? ""}`;
}
function remoteText(arg) {
  return arg ? arg.type === "string" ? String(arg.value) : "value" in arg && arg.value !== void 0 ? typeof arg.value == "object" ? JSON.stringify(arg.value) : String(arg.value) : arg.unserializableValue ? String(arg.unserializableValue) : String(arg.description ?? arg.type ?? "") : "";
}
function pngSize(base644) {
  try {
    let head2 = Buffer.from(base644.slice(0, 64), "base64");
    return head2.length < 24 || head2.readUInt32BE(0) !== 2303741511 ? null : { width: head2.readUInt32BE(16), height: head2.readUInt32BE(20) };
  } catch {
    return null;
  }
}
let attachments = 0, AutomationError: any, CONSOLE_MAX, WORLD_NAME, HELPERS: any, SNAPSHOT_SCRIPT, TARGET_SCRIPT, PROBE_SCRIPT, IN_FRAME_SCRIPT, FOCUS_CHECK_SCRIPT, FILL_PREPARE_SCRIPT, READ_VALUE_SCRIPT, PAGE_INFO_SCRIPT: any, PreviewAutomation;

    AutomationError = class extends Error {
      constructor(code, message) {
        super(message);
        this.code = code;
      }
      code;
    }, CONSOLE_MAX = 500, WORLD_NAME = "fluxgate-preview-tools", HELPERS = String.raw`
const T = globalThis.__fluxgatePreview || (globalThis.__fluxgatePreview = { refs: new Map(), n: 0 });
// A field named "id" or "elements" hides what a form itself has under that name; this reads the form's own.
const plain = (el) => !(el instanceof HTMLFormElement) ? el : new Proxy(el, { get: (form, key) => {
  for (let p = Object.getPrototypeOf(form); p; p = Object.getPrototypeOf(p)) {
    const d = Object.getOwnPropertyDescriptor(p, key);
    if (d) { const v = d.get ? d.get.call(form) : d.value; return typeof v === 'function' ? v.bind(form) : v; }
  }
} });
const clip = (s, n) => { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const visible = (el) => {
  if (!(el instanceof Element)) return false;
  const st = getComputedStyle(el);
  if (st.display === 'none' || st.visibility === 'hidden' || st.visibility === 'collapse') return false;
  const r = el.getBoundingClientRect();
  return (r.width > 0 && r.height > 0) || el.tagName === 'OPTION';
};
const INTERACTIVE = 'a[href],button,input:not([type=hidden]),textarea,select,summary,[role=button],[role=link],[role=checkbox],[role=radio],[role=tab],[role=menuitem],[role=switch],[role=option],[contenteditable=""],[contenteditable=true],[onclick],[tabindex]:not([tabindex="-1"])';
const roleOf = (el) => {
  el = plain(el);
  const r = el.getAttribute('role'); if (r) return r;
  const t = el.tagName.toLowerCase();
  if (t === 'a') return 'link';
  if (t === 'button' || t === 'summary') return 'button';
  if (t === 'select') return 'combobox';
  if (t === 'textarea') return 'textbox';
  if (t === 'img') return 'img';
  if (/^h[1-6]$/.test(t)) return 'heading';
  if (t === 'input') {
    const ty = (el.getAttribute('type') || 'text').toLowerCase();
    if (ty === 'checkbox' || ty === 'radio') return ty;
    if (ty === 'submit' || ty === 'button' || ty === 'reset' || ty === 'image') return 'button';
    if (ty === 'range') return 'slider';
    if (ty === 'file') return 'file input';
    return 'textbox';
  }
  if (el.isContentEditable) return 'textbox';
  return t;
};
const isFile = (el) => !!el && el.tagName === 'INPUT' && el.type === 'file';
const nameOf = (el) => {
  el = plain(el);
  const aria = el.getAttribute('aria-label'); if (aria) return clip(aria, 80);
  const by = el.getAttribute('aria-labelledby');
  if (by) { const t = by.split(/\s+/).map(id => document.getElementById(id)).filter(Boolean).map(n => n.textContent).join(' '); if (t.trim()) return clip(t, 80); }
  if (el.id) { const l = document.querySelector('label[for="' + CSS.escape(el.id) + '"]'); if (l && l.textContent.trim()) return clip(l.textContent, 80); }
  const wrap = el.closest('label'); if (wrap && wrap !== el && wrap.textContent.trim()) return clip(wrap.textContent, 80);
  const alt = el.getAttribute('alt') || el.getAttribute('title') || el.getAttribute('placeholder'); if (alt) return clip(alt, 80);
  if (el.tagName === 'INPUT' && /^(submit|button|reset)$/i.test(el.type)) return clip(el.value, 80);
  return clip(el.innerText || el.textContent || '', 80);
};
const describe = (el) => {
  if (!el || !(el instanceof Element)) return null;
  el = plain(el);
  const id = el.id ? '#' + el.id : '';
  const cls = el.classList.length ? '.' + [...el.classList].slice(0, 2).join('.') : '';
  return roleOf(el) + ' "' + nameOf(el) + '" <' + el.tagName.toLowerCase() + id + cls + '>';
};
const FRAME_TAGS = /^(IFRAME|FRAME|OBJECT|EMBED)$/;
const absUrl = (u) => { try { return u ? new URL(u, document.baseURI).href : ''; } catch (e) { return ''; } };
const frameInfo = (el) => {
  if (!el || !(el instanceof Element) || !FRAME_TAGS.test(el.tagName)) return null;
  const src = absUrl(el.getAttribute('src') || el.getAttribute('data') || '');
  let href = null;
  try { const w = el.contentWindow; if (w) href = String(w.location.href); } catch (e) { href = null; }
  return { tag: el.tagName.toLowerCase(), src, href, sameOrigin: href !== null };
};
// Where the page inside a frame is drawn, and its size, by which that page knows itself (IN_FRAME_SCRIPT).
const frameBox = (el) => {
  if (!frameInfo(el)) return null;
  const b = el.getBoundingClientRect(), s = getComputedStyle(el), px = (v) => parseFloat(v) || 0, scale = b.width / el.offsetWidth || 1;
  return { left: b.left + (el.clientLeft + px(s.paddingLeft)) * scale, top: b.top + (el.clientTop + px(s.paddingTop)) * scale, scale,
    width: el.clientWidth - px(s.paddingLeft) - px(s.paddingRight), height: el.clientHeight - px(s.paddingTop) - px(s.paddingBottom) };
};
// What a click on an element works: the closest control around it, or the outermost element that still shows a hand.
const PRESSABLE = 'a[href],button,input,select,textarea,label,summary,[role=button],[role=link],[role=menuitem],[role=tab],[role=option],[role=checkbox],[role=radio],[role=switch],[onclick]';
const pressedBy = (el) => {
  const up = (f) => { const e = plain(f); return e.parentElement || (e.getRootNode() instanceof ShadowRoot ? e.getRootNode().host : null); };
  let hand = null, open = true;
  for (let e = el; e && e !== document.body && e !== document.documentElement; e = up(e)) {
    if (plain(e).matches(PRESSABLE)) return e;
    if (open && getComputedStyle(e).cursor === 'pointer') hand = e; else open = false;
  }
  return hand;
};
const clickableOf = (el) => {
  let by = pressedBy(el);
  if (!by) return null;
  // The label of a button presses the button.
  if (by.tagName === 'LABEL' && by.control && /^(submit|button|image)$/.test(by.control.type)) by = by.control;
  const { placeholder, autocomplete, href, near, ...facts } = targetOf(by);
  return { ...facts, link: by.tagName === 'A' };
};
// What stands on an element, also as the text of a picture and inside open shadow roots.
const wordsOn = (el) => {
  el = plain(el);
  const out = [el.innerText || el.textContent || ''];
  let n = 0;
  const shadow = (root) => { for (const c of root.children) if (!/^(STYLE|SCRIPT|TEMPLATE)$/.test(c.tagName)) out.push(c.innerText || c.textContent || ''); scan(root); };
  const scan = (root) => {
    for (const e of root.querySelectorAll('*')) {
      if (++n > 300) return;
      const named = e.getAttribute('alt') || e.getAttribute('aria-label') || (e.localName === 'title' ? e.textContent : '');
      if (named) out.push(named);
      if (e.shadowRoot) shadow(e.shadowRoot);
    }
  };
  if (el.shadowRoot) shadow(el.shadowRoot);
  scan(el);
  return [...new Set(out.map((t) => clip(t, 300)).filter(Boolean))].join(' | ');
};
const fieldFacts = (list) => [...list].slice(0, 60).map(f => ({ type: String(f.type || f.tagName || '').toLowerCase(), name: f.getAttribute('name') || '', id: f.id || '', autocomplete: f.getAttribute('autocomplete') || '', placeholder: f.getAttribute('placeholder') || '', label: /^(BUTTON|FIELDSET|OBJECT|OUTPUT)$/.test(f.tagName) ? '' : nameOf(f) }));
// The elements around: their names and short texts, and the fields and buttons beside an element that is in no form.
const aroundOf = (el, form) => {
  const near = [];
  let fields = [], buttons = null;
  for (let up = el.parentElement, i = 0; up && i < 5 && up !== document.body && up !== document.documentElement; up = plain(up).parentElement, i++) {
    const e = plain(up);
    const text = String(e.textContent || '').trim();
    if (i < 3) near.push(e.id || '', typeof e.className === 'string' ? e.className : '', text.length <= 80 ? text : '');
    if (form) continue;
    fields = e.querySelectorAll('input,select,textarea');
    if (!buttons) { const all = [...e.querySelectorAll('button,input[type=submit],input[type=button],input[type=image],[role=button]')].filter((b) => b !== el && visible(b)); if (all.length) buttons = all; }
  }
  return { near: clip(near.filter(Boolean).join(' | '), 600), nearFields: fieldFacts(fields), nearButtons: buttons ? clip(buttons.slice(0, 4).map(labelOf).join(' | '), 300) : '' };
};
const labelOf = (b) => [wordsOn(b), b.type === 'submit' || b.type === 'button' ? b.tagName === 'INPUT' && b.value : '', b.getAttribute('aria-label'), b.getAttribute('alt')].filter(Boolean).join(' | ');
// The button that Enter in a field of the form presses.
const formButtonOf = (form) => {
  const own = plain(form), b = form && [...own.querySelectorAll('button,input'), ...own.elements].find((e) => /^(submit|image)$/.test(e.type) && e.form === form && !e.disabled);
  return b ? clip(labelOf(b), 300) : '';
};
// The element at a point, also inside open shadow roots.
const elementAt = (x, y) => {
  let el = document.elementFromPoint(x, y);
  for (let inner; el && el.shadowRoot && (inner = el.shadowRoot.elementFromPoint(x, y)) && inner !== el; ) el = inner;
  return el;
};
const targetOf = (raw) => {
  const el = plain(raw), form = raw instanceof HTMLFormElement ? raw : el.form instanceof HTMLFormElement ? el.form : el.closest('form'), own = plain(form);
  const fields = form ? fieldFacts(own.elements) : [];
  const type = typeof el.type === 'string' ? el.type.toLowerCase() : (el.getAttribute('type') || '').toLowerCase();
  const buttonLike = el.tagName === 'INPUT' && /^(submit|button|reset|image)$/.test(type);
  return {
    tag: el.tagName.toLowerCase(), type, role: roleOf(el), text: clip(wordsOn(el), 400),
    name: el.getAttribute('name') || '', id: el.id || '', className: clip(typeof el.className === 'string' ? el.className : '', 200),
    ariaLabel: el.getAttribute('aria-label') || nameOf(el), placeholder: el.getAttribute('placeholder') || '',
    autocomplete: el.getAttribute('autocomplete') || '', value: buttonLike ? clip(el.value, 200) : '',
    href: el.tagName === 'A' ? absUrl(el.getAttribute('href')) : '', formAction: form ? absUrl(el.getAttribute('formaction') || own.getAttribute('action') || '') : '', formFields: fields, formButton: formButtonOf(form), ...aroundOf(el, form),
  };
};
const resolve = (ref, selector) => {
  let el = null;
  if (ref) {
    el = T.refs.get(ref) || null;
    if (!el) return { error: 'unknown_ref' };
    if (!el.isConnected) return { error: 'stale_ref' };
  } else if (selector) {
    try { el = document.querySelector(selector); } catch (e) { return { error: 'bad_selector' }; }
    if (!el) return { error: 'not_found' };
  } else return { error: 'need_target' };
  return { el };
};
`, SNAPSHOT_SCRIPT = String.raw`(() => {
${HELPERS}
  T.refs = new Map(); T.n = 0;
  const lines = [];
  const MAX = 600;
  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'HEAD', 'META', 'LINK']);
  const LEAF = new Set(['A', 'BUTTON', 'SELECT', 'TEXTAREA', 'INPUT', 'SUMMARY', 'IMG', 'svg']);
  const walk = (node, depth) => {
    if (lines.length > MAX) return;
    for (const child of node.childNodes) {
      if (lines.length > MAX) return;
      const pad = '  '.repeat(Math.min(depth, 12));
      if (child.nodeType === 3) {
        const t = clip(child.textContent, 200);
        if (t && node.nodeType === 1 && !node.matches(INTERACTIVE)) lines.push(pad + '- text: ' + t);
        continue;
      }
      if (child.nodeType !== 1 || SKIP.has(child.tagName)) continue;
      if (!visible(child) && !isFile(child)) continue;
      if (child.shadowRoot) walk(child.shadowRoot, depth);
      const role = roleOf(child);
      if (child.matches(INTERACTIVE)) {
        const ref = 'e' + (++T.n);
        T.refs.set(ref, child);
        let extra = '';
        if (child.disabled) extra += ' [disabled]';
        if (role === 'checkbox' || role === 'radio') extra += child.checked ? ' [checked]' : ' [unchecked]';
        if (role === 'textbox' || role === 'combobox' || role === 'slider') extra += ' value=' + JSON.stringify(clip(child.isContentEditable ? child.innerText : child.type === 'password' ? child.value && '(hidden)' : child.value, 120));
        if (isFile(child)) extra += (child.multiple ? ' [multiple]' : '') + (child.files.length ? ' files=' + JSON.stringify([...child.files].slice(0, 10).map((f) => f.name)) : '');
        if (role === 'link') { const h = child.getAttribute('href'); if (h) extra += ' href=' + clip(h, 120); }
        lines.push(pad + '- ' + role + ' "' + nameOf(child) + '" [ref=' + ref + ']' + extra);
        if (!LEAF.has(child.tagName)) walk(child, depth + 1);
        continue;
      }
      if (role === 'heading') { lines.push(pad + '- heading "' + clip(child.textContent, 120) + '" [level=' + child.tagName.slice(1) + ']'); continue; }
      if (role === 'img') { lines.push(pad + '- img "' + nameOf(child) + '"'); continue; }
      const marker = ['alert', 'status', 'dialog', 'alertdialog', 'form', 'navigation', 'main', 'list', 'table'].includes(role) ? role : null;
      if (marker) { lines.push(pad + '- ' + marker + (child.getAttribute('aria-label') ? ' "' + clip(child.getAttribute('aria-label'), 60) + '"' : '') + ':'); walk(child, depth + 1); continue; }
      walk(child, depth);
    }
  };
  if (document.body) walk(document.body, 0);
  return { url: location.href, title: document.title, text: lines.slice(0, MAX).join('\n'), refCount: T.n, truncated: lines.length > MAX };
})()`, TARGET_SCRIPT = (ref, selector) => String.raw`(() => {
${HELPERS}
  const r = resolve(${JSON.stringify(ref)}, ${JSON.stringify(selector)});
  if (r.error) return r;
  const el = r.el;
  el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
  const b = el.getBoundingClientRect();
  const x = b.left + b.width / 2, y = b.top + b.height / 2;
  const top = document.elementFromPoint(x, y);
  const covered = !!top && top !== el && !el.contains(top) && !top.contains(el);
  return { x, y, width: b.width, height: b.height, desc: describe(el), disabled: !!el.disabled || el.getAttribute('aria-disabled') === 'true', covered, coveredBy: covered ? describe(top) : null, frame: frameInfo(elementAt(x, y) || el) };
})()`, PROBE_SCRIPT = (ref, selector, kind) => String.raw`(() => {
${HELPERS}
  const r = resolve(${JSON.stringify(ref)}, ${JSON.stringify(selector)});
  if (r.error) return r;
  const el = r.el;
  const target = targetOf(el);
  let frame = frameInfo(el), box = frameBox(el), at = null;
  if (${JSON.stringify(kind)} === 'click') {
    el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    const b = el.getBoundingClientRect();
    const x = b.left + b.width / 2, y = b.top + b.height / 2, top = document.elementFromPoint(x, y), hit = elementAt(x, y);
    target.clickable = clickableOf(!top || top !== el && top.contains(el) || el.getRootNode() !== document ? el : hit);
    if (top) {
      frame = frameInfo(hit), box = frameBox(hit), at = { x, y };
      if (top !== el && !el.contains(top) && !top.contains(el)) target.text = clip(target.text + ' | ' + (wordsOn(top) || top.getAttribute('aria-label') || ''), 400);
    }
  }
  return { target, desc: describe(el), frame, box: box && { ...box, ...at } };
})()`, IN_FRAME_SCRIPT = (box) => String.raw`(() => {
${HELPERS.replace(/^const T = .*$/m, "const T = {};")}
  const box = ${JSON.stringify(box)};
  if (Math.abs(innerWidth - box.width) > 2 || Math.abs(innerHeight - box.height) > 2) return null;
  let el = document.activeElement;
  if (box.x !== undefined) el = elementAt((box.x - box.left) / box.scale, (box.y - box.top) / box.scale);
  else while (el && el.shadowRoot && el.shadowRoot.activeElement) el = el.shadowRoot.activeElement;
  if (!el || box.x === undefined && el === document.body) return null;
  const target = targetOf(el);
  if (box.x !== undefined) target.clickable = clickableOf(el);
  return JSON.stringify({ target, url: location.href });
})()`, FOCUS_CHECK_SCRIPT = (ref, selector) => String.raw`(() => {
${HELPERS}
  const r = resolve(${JSON.stringify(ref)}, ${JSON.stringify(selector)});
  if (r.error) return r;
  const a = document.activeElement;
  const ok = a === r.el || (r.el.isContentEditable && !!a && r.el.contains(a));
  return { ok, active: ok ? null : (describe(a) || 'nothing'), frame: ok ? null : frameInfo(a) };
})()`, FILL_PREPARE_SCRIPT = (ref, selector, value) => String.raw`(() => {
${HELPERS}
  const r = resolve(${JSON.stringify(ref)}, ${JSON.stringify(selector)});
  if (r.error) return r;
  const el = r.el;
  const value = ${JSON.stringify(value)};
  if (el.disabled || el.readOnly) return { error: 'disabled', desc: describe(el) };
  el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
  if (el.tagName === 'SELECT') {
    const opt = [...el.options].find(o => o.value === value) || [...el.options].find(o => o.textContent.trim() === value.trim());
    if (!opt) return { error: 'not_found', desc: describe(el), options: [...el.options].slice(0, 30).map(o => o.textContent.trim()) };
    el.focus();
    el.value = opt.value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return { kind: 'select', desc: describe(el), value: el.value };
  }
  if (el.tagName === 'INPUT' && /^(checkbox|radio)$/i.test(el.type)) return { kind: 'toggle', desc: describe(el), checked: el.checked };
  const editable = el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/^(button|submit|reset|image|file|range|color|hidden)$/i.test(el.type)) || el.isContentEditable;
  if (!editable) return { error: 'not_fillable', desc: describe(el) };
  el.focus();
  if (el.isContentEditable) { const s = getSelection(); const rg = document.createRange(); rg.selectNodeContents(el); s.removeAllRanges(); s.addRange(rg); }
  else if (typeof el.select === 'function') el.select();
  return { kind: 'text', desc: describe(el) };
})()`, READ_VALUE_SCRIPT = (ref, selector) => String.raw`(() => {
${HELPERS}
  const r = resolve(${JSON.stringify(ref)}, ${JSON.stringify(selector)});
  if (r.error) return r;
  const el = r.el;
  return { value: el.isContentEditable ? el.innerText : el.value, checked: el.checked };
})()`, PAGE_INFO_SCRIPT = "({ url: location.href, title: document.title, ready: document.readyState })";
    PreviewAutomation = class {
      pages = /* @__PURE__ */ new Map();
      host;
      opts;
      constructor(host, opts = {}) {
        this.host = host, this.opts = opts;
      }
      /** Open a URL in the session's pane (reuses a tab with the same origin) and attach to it. */
      async open(sessionId2, url2) {
        let tab = await this.host.open(sessionId2, url2, { reuse: !0, activate: !0 }), page = await this.attach(sessionId2, tab);
        return await this.waitForLoad(page, url2), tab;
      }
      /** The page the tools act on: the session's active tab. */
      async page(sessionId2) {
        let tab = await this.host.activeTab(sessionId2);
        if (!tab) throw new AutomationError("no_page", "no page is open in this session's browser; start a server with preview_start or open a URL with preview_navigate");
        return this.attach(sessionId2, tab);
      }
      /** Current URL of the session's active tab (null = no tab). */
      async currentUrl(sessionId2) {
        let tab = await this.host.activeTab(sessionId2);
        if (!tab) return null;
        let page = await this.attach(sessionId2, tab);
        return (await this.evalMain(page, PAGE_INFO_SCRIPT).catch(() => null))?.url ?? tab.url;
      }
      async attach(sessionId2, tab) {
        let key = `${sessionId2}\0${tab.tabId}`, existing = this.pages.get(key);
        if (existing && !existing.cdp.closed) return existing;
        let cdp = await this.host.attach(sessionId2, tab.tabId), page = { attachment: ++attachments, sessionId: sessionId2, tabId: tab.tabId, cdp, contextId: null, console: [], network: null, mainFrameId: null, navEpoch: 0, frameEpoch: 0, mainOrigin: tab.url ? originKey(tab.url) : null, snapshotEpoch: -1, loads: 0, unsubscribe: [] }, push2 = (e10) => {
          page.console.push({ ...e10, origin: page.mainOrigin }), page.console.length > CONSOLE_MAX && page.console.shift();
        };
        page.unsubscribe.push(
          cdp.on("Runtime.consoleAPICalled", (p) => {
            let level = p.type === "warning" || p.type === "warn" ? "warning" : p.type === "error" || p.type === "assert" ? "error" : p.type === "debug" ? "debug" : p.type === "info" ? "info" : "log";
            push2({ ts: Date.now(), level, text: (p.args ?? []).map(remoteText).join(" ").slice(0, 2e3), source: "console", url: p.stackTrace?.callFrames?.[0]?.url ?? null });
          }),
          cdp.on("Runtime.exceptionThrown", (p) => {
            let d = p.exceptionDetails ?? {};
            push2({ ts: Date.now(), level: "exception", text: String(d.exception?.description ?? d.text ?? "Uncaught exception").slice(0, 2e3), source: "exception", url: d.url ?? null });
          }),
          cdp.on("Log.entryAdded", (p) => {
            let e10 = p.entry ?? {}, level = e10.level === "error" ? "error" : e10.level === "warning" ? "warning" : e10.level === "verbose" ? "debug" : "info";
            push2({ ts: Date.now(), level, text: String(e10.text ?? "").slice(0, 2e3), source: "log", url: e10.url ?? null });
          }),
          cdp.on("Runtime.executionContextsCleared", () => {
            page.contextId = null;
          }),
          cdp.on("Runtime.executionContextDestroyed", (p) => {
            p.executionContextId === page.contextId && (page.contextId = null);
          }),
          cdp.on("Page.frameNavigated", (p) => {
            p.frame?.parentId ? page.frameEpoch++ : (page.mainFrameId = p.frame?.id ?? page.mainFrameId, page.navEpoch++, page.contextId = null, p.frame && (page.mainOrigin = originKey(frameUrlOf(p.frame))));
          }),
          cdp.on("Page.loadEventFired", () => {
            page.loads++;
          }),
          cdp.on("Page.javascriptDialogOpening", (p) => {
            push2({ ts: Date.now(), level: "dialog", text: `${p.type}: ${String(p.message ?? "").slice(0, 1e3)}`, source: "dialog", url: p.url ?? null });
            let accept = p.type === "alert" || p.type === "beforeunload";
            cdp.send("Page.handleJavaScriptDialog", { accept }).catch(() => {
            });
          })
        ), page.network = trackNetwork(page), cdp.onClose(() => {
          for (let u2 of page.unsubscribe) u2();
          this.pages.get(key) === page && this.pages.delete(key);
        }), await cdp.send("Page.enable"), await cdp.send("Runtime.enable"), await cdp.send("Log.enable").catch(() => {
        }), await cdp.send("Network.enable", { maxPostDataSize: 0 }).catch(() => {
        });
        let tree = await cdp.send("Page.getFrameTree");
        return page.mainFrameId = tree.frameTree.frame.id, page.mainOrigin = originKey(frameUrlOf(tree.frameTree.frame)), this.pages.set(key, page), page;
      }
      /** Main frame URL, frame URLs and counters, read from the browser (page scripts cannot fake them). */
      async contextOf(page) {
        // Frames of other sites run in processes of their own and are missing in the tree; the app adds their addresses.
        let { frameTree: main, otherFrames } = await page.cdp.send("Page.getFrameTree");
        page.mainFrameId = main.frame.id;
        let all = [], direct = [], walk = (node, depth) => {
          for (let child of node.childFrames ?? []) {
            if (all.length >= 100) return;
            let u2 = frameUrlOf(child.frame);
            all.push(u2), depth === 0 && direct.push(u2), walk(child, depth + 1);
          }
        };
        return walk(main, 0), { doc: { tab: page.tabId, id: `${page.attachment}:${page.navEpoch}` }, tabId: page.tabId, url: frameUrlOf(main.frame), frameUrls: [.../* @__PURE__ */ new Set([...all, ...(Array.isArray(otherFrames) ? otherFrames : []).filter((u2) => typeof u2 == "string").slice(0, 100)])], childFrames: direct, navEpoch: page.navEpoch, frameEpoch: page.frameEpoch };
      }
      /** What the site gate needs before a page tool runs (throws no_page / unavailable like the tools). */
      async pageContext(sessionId2) {
        return this.contextOf(await this.page(sessionId2));
      }
      /**
       * TOCTOU guard (S-13): the page must still be the one the gate approved. Checked right before an
       * input event is sent and after a read; a page that navigated meanwhile gets nothing.
       */
      async assertUnchanged(page, expect, phase = "before") {
        let moved = () => new AutomationError("navigated", phase === "before" ? "the page navigated after it was checked, so nothing was done; take a new snapshot and try again" : "the page navigated while the tool read it, so the result was discarded; try again");
        if (page.navEpoch !== expect.navEpoch) throw moved();
        let now5 = await this.contextOf(page);
        if (now5.navEpoch !== expect.navEpoch || originKey(now5.url) !== expect.origin) throw moved();
        if (expect.frame && expect.frameEpoch !== void 0 && now5.frameEpoch !== expect.frameEpoch)
          throw new AutomationError("frame_changed", "the embedded frame under the click point navigated after it was checked, so nothing was done; try again");
      }
      /** Typing goes to the focused element: it must still be the field we prepared (not a frame, not another field). */
      async assertFocus(page, ref, selector, what) {
        let f = await this.evalWorld(page, FOCUS_CHECK_SCRIPT(ref, selector));
        if (f?.error) throw this.targetError(f.error, ref, selector);
        if (!f?.ok)
          throw new AutomationError("focus_moved", `focus moved to ${f?.frame ? `an embedded frame (${f.frame.src || f.frame.tag})` : f?.active ?? "another element"} before ${what}, so ${what === "typing" ? "nothing was typed" : "Enter was not pressed"}`);
      }
      /** Describe what a click / fill would hit (no input events; click scrolls the element into view). */
      async probeTarget(sessionId2, target, kind) {
        let page = await this.page(sessionId2), ctx = await this.contextOf(page), ref = target.ref ?? null, selector = target.selector ?? null;
        if (ref && page.snapshotEpoch !== page.navEpoch) throw this.targetError("unknown_ref", ref, selector);
        let r = await this.evalWorld(page, PROBE_SCRIPT(ref, selector, kind));
        if (r?.error) throw this.targetError(r.error, ref, selector);
        return { page: ctx, target: r.target, desc: String(r.desc ?? ""), frame: r.frame ?? null, inFrame: await this.insideFrame(page, r.box) };
      }
      /**
       * What a click or a key works inside an embedded frame, also one of another site: the page in each frame of the right
       * size is asked. Empty when none answers; then only the address of the frame tells what it is for.
       */
      async insideFrame(page, box) {
        if (!box) return [];
        let r = await page.cdp.send("Page.evaluateInFrames", { expression: IN_FRAME_SCRIPT(box) }).catch(() => null);
        return (Array.isArray(r?.values) ? r.values : []).flatMap((v) => {
          try {
            let found = JSON.parse(v);
            return found?.target && typeof found.target == "object" ? [{ target: found.target, url: String(found.url ?? "") }] : [];
          } catch {
            return [];
          }
        });
      }
      async world(page) {
        if (page.contextId !== null) return page.contextId;
        if (!page.mainFrameId) {
          let tree = await page.cdp.send("Page.getFrameTree");
          page.mainFrameId = tree.frameTree.frame.id;
        }
        let r = await page.cdp.send("Page.createIsolatedWorld", { frameId: page.mainFrameId, worldName: WORLD_NAME, grantUniveralAccess: !1 });
        return page.contextId = r.executionContextId, r.executionContextId;
      }
      /** Evaluate in our isolated world; one retry when the world vanished (navigation). */
      async evalWorld(page, expression) {
        for (let attempt = 0; attempt < 2; attempt++) {
          let contextId = await this.world(page), r = await page.cdp.send("Runtime.evaluate", { expression, contextId, returnByValue: !0, awaitPromise: !0, userGesture: !1 }).catch((err) => ({ transportError: err }));
          if (r.transportError) {
            if (/context|Cannot find/i.test(String(r.transportError.message)) && attempt === 0) {
              page.contextId = null;
              continue;
            }
            throw new AutomationError("page_error", `page script failed: ${String(r.transportError.message).slice(0, 300)}`);
          }
          if (r.exceptionDetails) throw new AutomationError("page_error", `page script failed: ${String(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text).slice(0, 300)}`);
          return r.result?.value;
        }
        throw new AutomationError("page_error", "the page changed while the tool ran; try again");
      }
      async evalMain(page, expression) {
        let r = await page.cdp.send("Runtime.evaluate", { expression, returnByValue: !0 });
        if (r.exceptionDetails) throw new AutomationError("page_error", String(r.exceptionDetails.text));
        return r.result?.value;
      }
      async waitForLoad(page, _url2) {
        let deadline = Date.now() + (this.opts.loadTimeoutMs ?? 1e4);
        for (; Date.now() < deadline; ) {
          let info2 = await this.evalMain(page, PAGE_INFO_SCRIPT).catch(() => null);
          if (info2 && info2.ready === "complete" && info2.url !== "about:blank") return;
          await new Promise((r) => setTimeout(r, 100));
        }
      }
      /** Give the page a moment after an input action; follow a navigation it started. */
      async settle(page, epochBefore) {
        await new Promise((r) => setTimeout(r, this.opts.settleMs ?? 350)), page.navEpoch !== epochBefore && await this.waitForLoad(page);
      }
      async screenshot(sessionId2, opts = {}) {
        let page = await this.page(sessionId2);
        opts.expect && await this.assertUnchanged(page, opts.expect);
        let info2 = await this.evalMain(page, PAGE_INFO_SCRIPT), metrics = await page.cdp.send("Page.getLayoutMetrics").catch(() => null), vw2 = Math.round(metrics?.cssVisualViewport?.clientWidth ?? metrics?.layoutViewport?.clientWidth ?? 0), vh2 = Math.round(metrics?.cssVisualViewport?.clientHeight ?? metrics?.layoutViewport?.clientHeight ?? 0), maxWidth = opts.maxWidth ?? 1400, params = { format: "png", captureBeyondViewport: !1 }, width = vw2, height = vh2;
        if (vw2 > maxWidth && vh2 > 0) {
          let scale = maxWidth / vw2;
          // A clip counts from the top of the document.
          params.clip = { x: metrics?.cssVisualViewport?.pageX ?? 0, y: metrics?.cssVisualViewport?.pageY ?? 0, width: vw2, height: vh2, scale }, width = Math.round(vw2 * scale), height = Math.round(vh2 * scale);
        }
        let shot = await page.cdp.send("Page.captureScreenshot", params);
        if (!shot?.data) throw new AutomationError("page_error", "the browser returned no image");
        opts.expect && this.assertStillOn(page, opts.expect, info2.url);
        let dims = pngSize(shot.data), view = await this.evalWorld(page, "({ width: innerWidth, height: innerHeight, left: scrollX, top: scrollY })").catch(() => null);
        // preview_zoom takes its region in pixels of this picture.
        page.shot = view && { navEpoch: page.navEpoch, width: dims?.width ?? width, height: dims?.height ?? height, view };
        return { data: shot.data, mimeType: "image/png", width: dims?.width ?? width, height: dims?.height ?? height, url: info2.url, title: info2.title };
      }
      /** After a read: same navigation and same origin as approved, else the result is discarded. */
      assertStillOn(page, expect, url2) {
        if (page.navEpoch !== expect.navEpoch || originKey(url2) !== expect.origin)
          throw new AutomationError("navigated", "the page navigated while the tool read it, so the result was discarded; try again");
      }
      async snapshot(sessionId2, opts = {}) {
        let page = await this.page(sessionId2);
        opts.expect && await this.assertUnchanged(page, opts.expect);
        let snap = await this.evalWorld(page, SNAPSHOT_SCRIPT);
        return opts.expect && this.assertStillOn(page, opts.expect, snap.url), page.snapshotEpoch = page.navEpoch, snap;
      }
      targetError(code, ref, selector) {
        switch (code) {
          case "unknown_ref":
            return new AutomationError("unknown_ref", `ref ${ref} is not known on the current page (it changed or reloaded since the last snapshot); take a new snapshot`);
          case "stale_ref":
            return new AutomationError("stale_ref", `ref ${ref} points to an element that is no longer on the page; take a new snapshot`);
          case "bad_selector":
            return new AutomationError("bad_selector", `invalid CSS selector ${JSON.stringify(selector)}`);
          case "not_found":
            return new AutomationError("not_found", `no element matches ${JSON.stringify(selector)}`);
          case "need_target":
            return new AutomationError("need_target", "give a ref from preview_snapshot or a CSS selector");
          default:
            return new AutomationError("page_error", code);
        }
      }
      /** Console entries recorded while the main frame had this origin (another site's output is never returned). */
      consoleSince(page, mark, origin) {
        let list = page.console.slice(mark);
        return origin ? list.filter((e10) => e10.origin === origin) : list;
      }
      async click(sessionId2, target, opts = {}) {
        let page = await this.page(sessionId2), ref = target.ref ?? null, selector = target.selector ?? null;
        if (ref && page.snapshotEpoch !== page.navEpoch) throw this.targetError("unknown_ref", ref, selector);
        let t2 = await this.evalWorld(page, TARGET_SCRIPT(ref, selector));
        if (t2?.error) throw this.targetError(t2.error, ref, selector);
        if (t2.disabled) throw new AutomationError("disabled", `${t2.desc} is disabled`);
        if (t2.width <= 0 || t2.height <= 0) throw new AutomationError("not_found", `${t2.desc} has no visible area`);
        if (opts.expect) {
          if (!sameFrame(t2.frame ?? null, opts.expect.frame ?? null))
            throw new AutomationError("frame_changed", "what is under the click point changed after it was checked (an embedded frame appeared, moved or navigated), so nothing was clicked; take a new snapshot and try again");
          await this.assertUnchanged(page, opts.expect);
        }
        let mark = page.console.length, epoch = page.navEpoch, x2 = t2.x, y2 = t2.y, button = opts.button ?? "left", buttons = button === "right" ? 2 : button === "middle" ? 4 : 1;
        await page.cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: x2, y: y2, button: "none" }), await page.cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x: x2, y: y2, button, buttons, clickCount: 1 }), await page.cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: x2, y: y2, button, buttons: 0, clickCount: 1 }), opts.double && (await page.cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x: x2, y: y2, button, buttons, clickCount: 2 }), await page.cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: x2, y: y2, button, buttons: 0, clickCount: 2 })), await this.settle(page, epoch);
        let info2 = await this.evalMain(page, PAGE_INFO_SCRIPT).catch(() => ({ url: "", title: "" }));
        return { clicked: t2.covered ? `${t2.desc} (covered by ${t2.coveredBy}; the click went to the top element)` : t2.desc, url: info2.url, title: info2.title, newConsole: this.consoleSince(page, mark, opts.expect?.origin) };
      }
      async fill(sessionId2, target, value, opts = {}) {
        let page = await this.page(sessionId2), ref = target.ref ?? null, selector = target.selector ?? null;
        if (ref && page.snapshotEpoch !== page.navEpoch) throw this.targetError("unknown_ref", ref, selector);
        let expect = opts.expect;
        expect && await this.assertUnchanged(page, expect);
        let mark = page.console.length, epoch = page.navEpoch, prep = await this.evalWorld(page, FILL_PREPARE_SCRIPT(ref, selector, value));
        if (prep?.error === "disabled") throw new AutomationError("disabled", `${prep.desc} is disabled or read-only`);
        if (prep?.error === "not_fillable") throw new AutomationError("not_fillable", `${prep.desc} cannot be filled; use preview_click for buttons, links, checkboxes and radios`);
        if (prep?.error === "not_found" && prep.options) throw new AutomationError("not_found", `${prep.desc} has no option ${JSON.stringify(value)}; options: ${prep.options.join(", ")}`);
        if (prep?.error) throw this.targetError(prep.error, ref, selector);
        if (prep.kind === "toggle") {
          let want = /^(true|on|yes|1|checked)$/i.test(value.trim());
          if (want !== prep.checked) {
            let r = await this.click(sessionId2, target, { expect: expect ? { ...expect, frame: null } : void 0 });
            return { filled: r.clicked, value: String(want), url: r.url, newConsole: this.consoleSince(page, mark, expect?.origin) };
          }
          return { filled: prep.desc, value: String(prep.checked), url: "", newConsole: [] };
        }
        let guard = async (what) => {
          if (expect && (await this.assertFocus(page, ref, selector, what), page.navEpoch !== expect.navEpoch))
            throw new AutomationError("navigated", `the page navigated before ${what}, so nothing more was done`);
        };
        prep.kind === "text" && (await guard("typing"), value === "" ? (await page.cdp.send("Input.dispatchKeyEvent", { type: "rawKeyDown", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 }), await page.cdp.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 })) : await page.cdp.send("Input.insertText", { text: value })), opts.submit && (await guard("pressing Enter"), await page.cdp.send("Input.dispatchKeyEvent", { type: "rawKeyDown", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 }), await page.cdp.send("Input.dispatchKeyEvent", { type: "char", key: "Enter", text: "\r" }), await page.cdp.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 })), await this.settle(page, epoch);
        let finalValue = value;
        if (!opts.submit && page.navEpoch === epoch) {
          let read = await this.evalWorld(page, READ_VALUE_SCRIPT(ref, selector)).catch(() => null);
          read && typeof read.value == "string" && (finalValue = read.value);
        }
        let info2 = await this.evalMain(page, PAGE_INFO_SCRIPT).catch(() => ({ url: "" }));
        return { filled: prep.desc, value: finalValue, url: info2.url, newConsole: this.consoleSince(page, mark, expect?.origin) };
      }
      /**
       * Navigate the active tab (pane policy applies) or open the URL when the session has no tab.
       * `expect` (back / forward / reload): the page the gate approved must still be the current one.
       */
      async navigate(sessionId2, target, opts = {}) {
        let tab = await this.host.activeTab(sessionId2);
        if (target === "back" || target === "forward" || target === "reload") {
          if (!tab) throw new AutomationError("no_page", "no page is open in this session's browser");
          let page2 = await this.attach(sessionId2, tab);
          opts.expect && await this.assertUnchanged(page2, opts.expect);
          let epoch = page2.navEpoch, loads = page2.loads;
          await this.host.history(sessionId2, tab.tabId, target);
          let deadline = Date.now() + (this.opts.loadTimeoutMs ?? 1e4);
          for (; Date.now() < deadline && page2.navEpoch === epoch && page2.loads === loads; ) await new Promise((r) => setTimeout(r, 50));
          await this.waitForLoad(page2);
          let info3 = await this.evalMain(page2, PAGE_INFO_SCRIPT);
          return { url: info3.url, title: info3.title };
        }
        if (!tab)
          await this.open(sessionId2, target);
        else {
          let page2 = await this.attach(sessionId2, tab), epoch = page2.navEpoch;
          await this.host.navigate(sessionId2, tab.tabId, target);
          let deadline = Date.now() + (this.opts.loadTimeoutMs ?? 1e4);
          for (; Date.now() < deadline && page2.navEpoch === epoch; ) await new Promise((r) => setTimeout(r, 50));
          await this.waitForLoad(page2);
        }
        let page = await this.page(sessionId2), info2 = await this.evalMain(page, PAGE_INFO_SCRIPT);
        return { url: info2.url, title: info2.title };
      }
      async consoleMessages(sessionId2, opts = {}) {
        let page = await this.page(sessionId2);
        opts.expect && await this.assertUnchanged(page, opts.expect);
        let list = this.consoleSince(page, 0, opts.expect?.origin ?? page.mainOrigin);
        return opts.errorsOnly && (list = list.filter((e10) => e10.level === "error" || e10.level === "exception")), list.slice(-(opts.limit ?? 50));
      }
      /** Detach from every tab of a session (session closed / archived). */
      async release(sessionId2) {
        let pages = [...this.pages.values()].filter((p) => p.sessionId === sessionId2);
        await Promise.all(pages.map((p) => p.cdp.close().catch(() => {
        })));
      }
      async dispose() {
        await Promise.all([...this.pages.values()].map((p) => p.cdp.close().catch(() => {
        }))), this.pages.clear();
      }
    };

export { AutomationError, CONSOLE_MAX, FILL_PREPARE_SCRIPT, FOCUS_CHECK_SCRIPT, HELPERS, PAGE_INFO_SCRIPT, PROBE_SCRIPT, PreviewAutomation, READ_VALUE_SCRIPT, SNAPSHOT_SCRIPT, TARGET_SCRIPT, WORLD_NAME, frameUrlOf, originKey, pngSize, remoteText, sameFrame };
