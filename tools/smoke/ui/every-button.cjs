// Tries every button of a screen, and of whatever opens when one is clicked (used by scenarios/bt-every-button.cjs).
// A screen is a list of clicks from a known start ("home"). On each screen everything clickable is listed and checked:
//   covered   something else lies over its centre or its corners, or is painted over them without taking the click
//   drag      a click there moves the window: Windows itself is asked (WM_NCHITTEST), as in scenario w1, because the clicks
//             of these tests go straight into the page; `why` names the area, worked out from the styles as Chromium does
//   window    it lies under the minimise / maximise / close buttons, or on the resize edge of the window
//   native    it, or an open menu, dialog or notice, lies under the web page of the browser panel
//   small     under 24 px in one direction
//   dead      a real click changes nothing at all
//   missed    a click aimed at it lands on something else, twice: it moves away under the pointer
//   silent    disabled, and nothing says why
// Every click and what it did is kept in `log`.
"use strict";
const { spawn } = require("node:child_process");
const electron = require("electron");

/** Runs in the page. */
const STILL = `(() => {
  if (window.__ebStill) return;
  window.__ebStill = true;
  window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 16);
  window.cancelAnimationFrame = (id) => clearTimeout(id);
  const css = document.createElement("style");
  css.textContent = "*,*::before,*::after{transition:none !important;animation-duration:0s !important;animation-delay:0s !important}[data-state=closed]{animation-name:none !important}";
  document.head.append(css);
})()`;

const PAGE = `(() => {
  if (window.__eb) return true;
  const OVERLAY = '[role="menu"],[role="dialog"],[role="alertdialog"],[role="listbox"],[role="tooltip"],.wb-notice,[data-sonner-toast],.wb-popover,.app-menu,dialog[open]';
  const WHAT = 'button,a[href],[role="button"],[role="tab"],[role^="menuitem"],[role="option"],[role="switch"],[role="checkbox"],[role="radio"],[role="treeitem"],[role="combobox"],input,select,textarea,summary,[contenteditable="true"]';
  const handlers = (e) => { const s = Object.getOwnPropertySymbols(e).find((x) => x.description === "_vei"); return (s ? e[s] : e._vei) ?? {}; };
  const own = (e) => e.matches(WHAT) || (!!handlers(e).onClick && getComputedStyle(e).cursor === "pointer" && e.getAttribute("aria-hidden") !== "true" && !e.parentElement?.closest("button,a[href]"));
  const box = (e) => e.getBoundingClientRect(), r1 = (n) => Math.round(n * 10) / 10;
  const plain = (s) => String(s ?? "").replace(/\\s+/g, " ").trim().replace(/[0-9a-f]{8}-[0-9a-f-]{27,}/gi, "@").replace(/刚刚|\\d+ ?分钟前/g, "@ago").replace(/\\d+(\\.\\d+)?%/g, "#%").replace(/\\d+/g, "#");
  const name = (e) => e.getAttribute("aria-label") || e.innerText?.trim().slice(0, 50) || e.title || e.placeholder || e.getAttribute("name") || "";
  const word = (e) => e ? (e.dataset?.testid ? "[" + e.dataset.testid + "]" : e.tagName.toLowerCase() + "." + String(e.className?.baseVal ?? e.className).trim().split(/\\s+/).slice(0, 2).join(".")) : "nothing";
  /** The button a list of choices belongs to; the list itself stands at the end of the page. */
  const chooser = (e) => { const id = e.matches('[role="option"]') && e.closest('[role="listbox"]')?.id; return id ? document.querySelector('button[role="combobox"][aria-controls="' + CSS.escape(id) + '"]') : null; };
  /** Stands at the end of the page, outside the dialog it was opened from. */
  const FLOAT = '[data-reka-popper-content-wrapper] > *,[role="menu"],[role="listbox"],.wb-popover-popup,.app-menu,[data-wb-legacy-menu]';
  const near = (e) => { if (!e.dataset?.testid && chooser(e)) return near(chooser(e)) + " " + plain(chooser(e).getAttribute("aria-label")); return nearest(e); };
  const nearest = (e) => { for (let p = e; p; p = p.parentElement) if (p.dataset?.testid) return p.dataset.testid; return ""; };
  const shown = (e) => { const r = box(e); return r.width > 0 && r.height > 0 && !e.closest('[inert],[class*="-leave-active"]') && e.checkVisibility({ checkVisibilityCSS: true }); };
  const clear = (e) => { for (let p = e; p; p = p.parentElement) if (Number(getComputedStyle(p).opacity) < .05) return false; return true; };
  const label = (e) => e.matches('input,select,textarea,[role="checkbox"],[role="switch"],[role="radio"]') ? e.closest("label") ?? e.labels?.[0] ?? null : null;
  /** The part of an element that its surroundings leave visible; \`scroll\`: it can be scrolled into sight. */
  const part = (e) => {
    let { left, top, right, bottom } = box(e), scroll = false;
    for (let p = e.parentElement, fixed = getComputedStyle(e).position === "fixed"; p && !fixed; p = p.parentElement) {
      const s = getComputedStyle(p), b = box(p);
      if (/auto|scroll|hidden|clip/.test(s.overflowY)) { if ((top < b.top - 1 || bottom > b.bottom + 1) && /auto|scroll/.test(s.overflowY)) scroll = true; top = Math.max(top, b.top); bottom = Math.min(bottom, b.bottom); }
      if (/auto|scroll|hidden|clip/.test(s.overflowX)) { if ((left < b.left - 1 || right > b.right + 1) && /auto|scroll/.test(s.overflowX)) scroll = true; left = Math.max(left, b.left); right = Math.min(right, b.right); }
      fixed = s.position === "fixed";
    }
    left = Math.max(left, 0); top = Math.max(top, 0); right = Math.min(right, innerWidth); bottom = Math.min(bottom, innerHeight);
    return { left, top, right, bottom, w: right - left, h: bottom - top, scroll };
  };
  const mine = (e, at) => !!at && (e === at || e.contains(at) || label(e)?.contains(at) || (e.matches("input,textarea,select") && at.contains(e) && box(at).width < box(e).width + 90 && box(at).height < box(e).height + 40));
  const points = (e) => {
    const p = part(e), i = Math.min(5, p.w / 4), j = Math.min(5, p.h / 4);
    return [[p.left + p.w / 2, p.top + p.h / 2], [p.left + i, p.top + j], [p.right - i, p.top + j], [p.left + i, p.bottom - j], [p.right - i, p.bottom - j]].map(([x, y]) => ({ x: r1(x), y: r1(y) }));
  };
  /**
   * A drawer (panels, details) in a narrow window lies over the conversation, whose rest is dimmed: a click on that rest closes
   * it. Only while that is so, what it covers counts as put away; a drawer without a free strip beside it leaves people stuck.
   */
  const inDrawer = (e) => e?.closest(".wb-sheet-viewport,.wb-sheet-backdrop--nonmodal");
  const drawerClosable = () => [...document.querySelectorAll(".wb-sheet-backdrop--nonmodal")].some((e) => { const b = box(e); return [.2, .5, .8].some((k) => document.elementFromPoint(b.left + 12, b.top + b.height * k) === e); });
  /** Not drawn yet: the page leaves out what was out of sight until its next frame, and a hidden window has few of them. */
  const asleep = (e) => !e.checkVisibility({ contentVisibilityAuto: true });
  /** Areas that move the window, in document order; a later no-drag area cuts out of the ones before it. */
  const regions = () => [...document.querySelectorAll("*")].flatMap((e) => { const s = getComputedStyle(e), v = s.webkitAppRegion ?? s.getPropertyValue("app-region"); return (v === "drag" || v === "no-drag") && e.getClientRects().length && s.visibility !== "hidden" ? [{ drag: v === "drag", e, b: box(e) }] : []; });
  const dragAt = (list, { x, y }) => { let hit = null; for (const r of list) if (x >= r.b.left && x < r.b.right && y >= r.b.top && y < r.b.bottom) hit = r.drag ? r.e : null; return hit && word(hit); };
  let els = new Map();
  /** Everything clickable by name; only the names say whether two screens are the same. */
  const collect = () => {
    els = new Map();
    const count = {}, bases = new Map();
    for (const e of document.querySelectorAll("*")) {
      if (!own(e) || !shown(e) || e.matches('input[type="hidden"],.xterm-helper-textarea,[class*="backdrop"]')) continue;
      const lab = label(e);
      if (box(e).width <= 1 && !lab) continue; // for screen readers only
      // A clickable box around one button is that button.
      const base = plain(near(e)) + "|" + (e.getAttribute("role") || e.tagName.toLowerCase()) + "|" + (e.matches("textarea,[contenteditable]") ? "" : plain(name(e)));
      const n = count[base] = (count[base] ?? 0) + 1, key = base + (n > 1 ? "|" + n : "");
      els.set(key, e);
      bases.set(key, base);
    }
    return bases;
  };
  const list = (inside, apart) => {
    const areas = regions(), out = [], drawer = drawerClosable();
    for (const [key, base] of collect()) {
      const e = els.get(key), float = e.closest(FLOAT), lab = label(e), p = part(e), b = box(lab && !e.matches('textarea,input:not([type="checkbox"]):not([type="radio"]):not([type="file"])') && box(e).width < 23.5 ? lab : e), pts = points(e);
      const over = p.w < 2 || p.h < 2 ? [] : pts.map((q) => document.elementFromPoint(q.x, q.y));
      // A corner that shows the ground below belongs to nobody; the arrow of a combobox is part of it.
      const off = e.disabled || e.getAttribute('aria-disabled') === 'true';
      const free = (at, i) => mine(e, at) ||
        // The list an entry has unfolded beside itself may reach over its end.
        (i && !!at && e.getAttribute("aria-expanded") === "true" && !!document.getElementById(e.getAttribute("aria-controls"))?.contains(at)) || (off && at?.contains(e)) ||
        // A short message lies there for a few seconds and has its own cross.
        !!at?.closest('[data-sonner-toaster],[data-testid^="site-open-"]') ||
        // While a list is open the page behind takes no clicks: one click beside the list closes it. Without a list this is a fault.
        (at === document.documentElement && getComputedStyle(document.body).pointerEvents === "none" && !e.closest('[role="listbox"],[role="menu"]') && [...document.querySelectorAll('[role="listbox"],[role="menu"]')].some(shown)) ||
        // An open popover lies over what is behind it; one click beside it closes it.
        (!!at?.closest('.wb-popover-popup,[role="menu"]') && !e.closest('.wb-popover-popup,[role="menu"]')) || (drawer && !!inDrawer(at) && !inDrawer(e)) || (i && !!at && (
          // The cross of a tab stands in the end of the tab, as in every browser.
          (e.matches('[role="tab"]') && at.closest(".wb-tabs__close")?.parentElement === e.parentElement) || at.contains(e) || (e.matches('[role="combobox"]') && own(at) && at.parentElement === e.parentElement) || e.parentElement.contains(at) && e.matches("input") && !!at.closest("button")));
      const bad = over.flatMap((at, i) => free(at, i) ? [] : [(i ? "corner" : "centre") + " by " + word(at)]);
      const dis = e.disabled || e.getAttribute("aria-disabled") === "true" || !!e.closest("fieldset:disabled");
      const hint = e.title && e.title.trim() !== name(e).trim() ? e.title : '';
      const told = hint || e.getAttribute("aria-description") || e.getAttribute("aria-describedby") || e.parentElement?.closest("[title]")?.title || e.parentElement?.closest("[aria-describedby]")?.getAttribute("aria-describedby") || "";
      // What counts is where a click still arrives, which can be more than what is drawn.
      const cx = b.left + b.width / 2, cy = b.top + b.height / 2, tight = (b.width < 23.5 || b.height < 23.5) && [[-11, 0], [11, 0], [0, -11], [0, 11]].some(([x, y]) => !mine(e, document.elementFromPoint(cx + x, cy + y)));
      const inline = e.matches("a") && getComputedStyle(e).display === "inline";
      out.push({
        key, base, tag: e.tagName.toLowerCase(), type: e.type ?? null, name: name(e).replace(/\\s+/g, " ").slice(0, 60), cls: word(e), box: [b.left, b.top, b.width, b.height].map(r1),
        asleep: p.w >= 2 && p.h >= 2 && asleep(e), seen: p.w >= 2 && p.h >= 2, scroll: p.scroll, cut: !p.scroll && (p.w < box(e).width / 2 || p.h < box(e).height / 2), hidden: !clear(e) && !lab, disabled: dis, told,
        chosen: ["aria-selected", "aria-checked", "aria-current", "aria-pressed"].some((a) => e.getAttribute(a) && e.getAttribute(a) !== "false") || (e.type === "radio" && e.checked) || e.dataset.state === "checked" || !!e.closest('[aria-selected="true"]'),
        covered: bad, small: !inline && tight, points: pts, drag: pts.map((q) => dragAt(areas, q)),
        overlay: word(e.closest(OVERLAY)), inside: !inside || !!e.closest(inside), apart: !!apart && !!e.closest(apart), pick: !!chooser(e),
        modal: !!e.closest('[aria-modal="true"],.wb-dialog-viewport,.wb-alert-viewport'), 
        // An open list takes the clicks of the whole dialog below it, as a menu does: a click beside it closes it.
        inert: getComputedStyle(e.closest('[role="dialog"],[role="alertdialog"]') ?? document.documentElement).pointerEvents === "none", above: float ? getComputedStyle(float).pointerEvents !== "none" : over.some((at) => mine(e, at))
      });
    }
    // Of two dialogs only the upper one takes clicks. One that was opened later and lies below stays in play: that is a fault.
    const dialogs = [...document.querySelectorAll('[aria-modal="true"]')].filter(shown), top = dialogs.filter((d) => { const b = box(d); return d.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)); }).at(-1);
    if (top) for (const o of out) { const d = els.get(o.key).closest('[aria-modal="true"]'); if (d && d !== top && !top.contains(d) && d.compareDocumentPosition(top) & Node.DOCUMENT_POSITION_FOLLOWING) o.modal = o.above = false; }
    const modal = out.some((o) => o.modal);
    // What a dialog opens (the list of a choice, a menu, a short message) lies outside of it and above it.
    if (modal) for (const o of out) o.modal = (o.modal && !o.inert) || o.above;
    return { items: out, modal, overlays: [...document.querySelectorAll(OVERLAY)].filter((e) => shown(e) && clear(e) && !e.querySelector(".wb-browser-surface")).map((e) => { const b = box(e); return { what: word(e), role: e.getAttribute("role"), box: [b.left, b.top, b.right, b.bottom].map(r1) }; }), url: location.pathname };
  };
  // ── what a click does
  let acts = [], noise = new Set();
  const spot = (e) => e?.nodeType === 1 ? e : e?.parentElement;
  const act = (what, id = what) => { if (!noise.has(id)) acts.push({ what, id }); };
  const quiet = (e) => !e || !!e.closest('[role="tooltip"],.wb-tooltip,head,[class*="wb-spark"],[data-drag-areas]') || (!!e.closest('[data-testid="composer-pet"]') && !/pet/.test(window.__ebClick ?? ""));
  new MutationObserver((ms) => {
    for (const m of ms) {
      const e = spot(m.target);
      if (m.type === "childList") {
        const nodes = [...m.addedNodes, ...m.removedNodes].filter((n) => n.nodeType !== 8 && !(n.nodeType === 1 && (n.matches('[role="tooltip"],style,link,script,[data-reka-focus-guard]') || n.querySelector?.('[role="tooltip"]'))));
        if (!nodes.length || (quiet(e) && e !== document.head)) continue;
        if (e === document.head) continue;
        act("changed " + word(e), "c" + word(e));
      } else if (!quiet(e)) {
        if (m.type === "attributes") {
          const now = e.getAttribute(m.attributeName);
          if (now === m.oldValue || /^(aria-describedby|data-grace-area-trigger|data-eb.*)$/.test(m.attributeName)) continue;
          if (m.attributeName === "data-state" && /open|closed/.test(now) && /delayed|instant/.test(now + m.oldValue)) continue;
          act(word(e) + " " + m.attributeName + "=" + String(now).slice(0, 40), "a" + word(e) + m.attributeName);
        } else act("text of " + word(e), "t" + word(e));
      }
    }
  }).observe(document, { subtree: true, childList: true, attributes: true, attributeOldValue: true, characterData: true });
  addEventListener("scroll", (e) => !e.target.matches?.("input,textarea") && act("scrolled " + word(e.target === document ? document.body : e.target)), true);
  addEventListener("focusin", (e) => { if (e.target.matches?.('input:not([type="checkbox"]):not([type="radio"]):not([type="button"]),textarea,[contenteditable="true"]')) act("focus in " + word(e.target)); }, true);
  addEventListener("input", (e) => act("input " + word(e.target)), true);
  addEventListener("change", (e) => act("change " + word(e.target)), true);
  // Whether the mouse met what it was aimed at. A click that the page itself passes on (to a file field) is not the mouse's.
  let aimed = null, down = null, before = 0;
  addEventListener("pointerdown", (e) => { if (e.isTrusted && down === null && aimed) { down = mine(aimed, e.target); before = acts.length; } }, true);
  addEventListener("click", (e) => {
    if (!e.isTrusted || window.__ebHit !== null) return;
    window.__ebClick = word(e.target);
    // Pressing alone may already have opened or replaced something: then the click comes to what is there now.
    window.__ebHit = down !== false && (!aimed || mine(aimed, e.target) || acts.length > before);
  }, true);
  const wrap = (o, k, what) => { const f = o?.[k]; if (typeof f === "function") try { o[k] = function (...a) { act(what(a), what(a)); return f.apply(this, a); }; } catch {} };
  wrap(window, "fetch", (a) => "request " + plain(String(a[0]?.url ?? a[0]).replace(location.origin, "").split("?")[0]));
  wrap(XMLHttpRequest.prototype, "open", (a) => "request " + plain(a[1]));
  wrap(window, "open", () => "window.open");
  wrap(WebSocket.prototype, "send", () => "socket");
  // The clipboard is the owner's: noted, never touched.
  if (navigator.clipboard) for (const k of ["writeText", "write", "readText", "read"]) navigator.clipboard[k] = async () => { act("clipboard " + k); return k === "readText" ? "" : k === "read" ? [] : undefined; };
  document.execCommand = (k) => { act("execCommand " + k); return true; };
  window.__eb = {
    list,
    sign: () => location.pathname + "\\n" + [...collect().keys()].sort().join("\\n"),
    listen: () => { acts = []; noise = new Set(); window.__ebClick = null; window.__ebHit = null; down = null; },
    hush: () => { noise = new Set(acts.map((a) => a.id)); acts = []; return noise.size; },
    acts: () => ({ acts: [...new Set(acts.map((a) => a.what))].slice(0, 12), n: acts.length, click: window.__ebClick, hit: window.__ebHit ?? down, url: location.pathname }),
    /** What is painted over these things but lets clicks through, so that a click arrives and nobody sees where: { key: [what] }. */
    painted: (keys) => {
      const css = document.createElement("style"), out = {};
      css.textContent = "*,*::before,*::after{pointer-events:auto !important}";
      document.head.append(css);
      const stacks = keys.map((k) => els.get(k)).map((e) => e?.isConnected ? points(e).map((q) => { const all = document.elementsFromPoint(q.x, q.y); return all.slice(0, Math.max(0, all.findIndex((at) => mine(e, at)))); }) : []);
      css.remove();
      const solid = (at) => {
        const s = getComputedStyle(at), c = s.backgroundColor.match(/[\\d.]+%?/g) ?? [];
        let seen = c.length > 3 ? parseFloat(c.at(-1)) / (c.at(-1).endsWith("%") ? 100 : 1) : c.length ? 1 : 0;
        if (s.pointerEvents !== "none" || at.closest('[role="tooltip"],[data-sonner-toaster],[data-testid^="site-open-"]')) return false;
        for (let p = at; p; p = p.parentElement) seen *= Number(getComputedStyle(p).opacity);
        return seen > .5;
      };
      keys.forEach((k, n) => { const e = els.get(k), bad = stacks[n].flatMap((s, i) => { const at = s.find((x) => !x.contains(e) && solid(x)); return at ? [(i ? "corner" : "centre") + " painted over by " + word(at)] : []; }); if (bad.length) out[k] = bad; });
      return out;
    },
    /** What the app says has gone wrong. */
    alerts: () => [...document.querySelectorAll('[role="alert"],.toast-error')].filter(shown).map((e) => plain(e.innerText).slice(0, 200)).filter(Boolean),
    /** Where to click it: a point that is its own and not that of a button inside it. */
    aim: (key) => {
      let e = els.get(key);
      if (!e?.isConnected) return null;
      if (label(e) && e.matches(".sr-only")) e = label(e); // hidden: its label is what people press
      aimed = e;
      if (part(e).scroll) e.scrollIntoView({ block: "center", inline: "nearest" });
      const pts = points(e), p = part(e);
      for (const q of [[.5, .5], [.15, .5], [.3, .3], [.7, .7], [.85, .5], [.05, .5]]) pts.push({ x: p.left + p.w * q[0], y: p.top + p.h * q[1] });
      for (const q of [pts[0], ...pts.slice(1)]) {
        const at = document.elementFromPoint(q.x, q.y);
        if (!mine(e, at)) continue;
        let c = at; while (c && c !== e && !own(c)) c = c.parentElement;
        if (!c || c === e || !e.contains(c)) return { ...q, own: true, asleep: asleep(e), has: document.activeElement === e };
      }
      const at = document.elementFromPoint(pts[0].x, pts[0].y);
      return { ...pts[0], own: false, asleep: asleep(e), by: word(at), toast: !!at?.closest('[data-sonner-toaster],[data-testid^="site-open-"]'), popup: !!at?.closest('.wb-popover-popup,[role="menu"]') && !e.closest('.wb-popover-popup,[role="menu"]'), behind: (!e.closest('.wb-popover-popup') && !!at?.closest('.wb-popover-popup')) || (drawerClosable() && !!inDrawer(at) && !inDrawer(e)) };
    }
  };
  return true;
})()`;

const HIT = `
Add-Type -Namespace W -Name U -MemberDefinition '
[DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
[DllImport("user32.dll")] public static extern IntPtr SendMessageTimeout(IntPtr h, uint m, IntPtr w, IntPtr l, uint f, uint t, out IntPtr r);'
[void][W.U]::SetProcessDPIAware()
while ($null -ne ($line = [Console]::In.ReadLine())) {
  $o = foreach ($p in $line.Split(';')) { $x, $y = $p.Split(',') | ForEach-Object { [int]$_ }
    $r = [IntPtr]::Zero
    [void][W.U]::SendMessageTimeout([IntPtr][long]$env:HIT_WINDOW, 0x84, [IntPtr]::Zero, [IntPtr]((($y -band 0xffff) -shl 16) -bor ($x -band 0xffff)), 2, 2000, [ref]$r)
    [int]$r }
  [Console]::Out.WriteLine(($o -join ' ')); [Console]::Out.Flush() }`;

const BEHIND = "behind an open popover or drawer", MISSED = "the click hit something else";
/** So many choices of one list are clicked; all that are in sight are looked at. */
const CHOICES = 8;

/** Disabled for a reason that is plain to see: nothing typed yet, no page to go back to, a heading. */
// Disabled, and what is missing stands in the row itself or is the empty field, the unmade choice right beside it.
const PLAIN = /collab-member-effort-|先打开一个网站|composer-send|title-trigger\|button\|(新会话|新聊天|New)|browser-start-go|没有可以总结|没有改过文件|gh auth login|所选模型不支持|需先在设置中开启|remote-(new-session|allow)-row|plan-feedback-send|custom-instructions-save|button\|已安装$|advanced-save|apikey-save|rule-add|create-draft-toggle|cloud-new|导入所选|diff-comment-save-btn|approval-@\|button\|提交|\|(后退|前进|上一步|Back|Forward)$/;

/** Asks Windows what a click at these points of the page would hit: 1 the page, 2 moves the window, 8/9/20 its buttons, 10-17 its edge. */
function windowsHits(ui) {
  if (process.platform !== "win32") return { ask: async (points) => points.map(() => 1), end() {} };
  const win = ui.win();
  const child = spawn("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", HIT], { windowsHide: true, stdio: ["pipe", "pipe", "ignore"], env: { ...process.env, HIT_WINDOW: String(win.getNativeWindowHandle().readBigInt64LE()) } });
  let text = "", waiting = null;
  child.stdout.on("data", (d) => { text += d; const at = text.indexOf("\n"); if (at >= 0 && waiting) { const line = text.slice(0, at); text = text.slice(at + 1); waiting(line.trim().split(/\s+/).map(Number)); waiting = null; } });
  return {
    ask: async (points) => {
      if (!points.length) return [];
      const at = win.getContentBounds(), zoom = win.webContents.getZoomFactor(), out = [];
      for (let i = 0; i < points.length; i += 200) {
        const list = points.slice(i, i + 200).map(({ x, y }) => electron.screen.dipToScreenPoint({ x: Math.round(at.x + x * zoom), y: Math.round(at.y + y * zoom) }));
        out.push(...await Promise.race([
          new Promise((done) => { waiting = done; child.stdin.write(`${list.map((p) => `${p.x},${p.y}`).join(";")}\n`); }),
          ui.sleep(20000).then(() => { throw new Error("Windows did not answer about the drag area"); })
        ]));
      }
      return out;
    },
    end: () => { try { child.stdin.end(); child.kill(); } catch {} }
  };
}

/** Counts what reaches the main process: every IPC call of the page. */
const ipc = { n: 0, names: [] };
/** These start other programs, load files or end the app: noted, not carried out. */
const LEAVES = /open-in$|restart-app|download|reset-git|update-(apply|download)/;
function watchIpc() {
  if (ipc.on) return;
  ipc.on = true;
  const main = electron.ipcMain, note = (name) => { ipc.n++; ipc.names.push(String(name)); };
  const handlers = main._invokeHandlers;
  if (!(handlers instanceof Map)) throw new Error("the calls to the main process cannot be watched");
  for (const [name, f] of handlers) handlers.set(name, (...a) => { note(name); return LEAVES.test(name) ? { ok: true } : f(...a); });
  // The clipboard of whoever runs this stays as it is.
  for (const k of Object.keys(electron.clipboard).concat("writeText", "write", "writeHTML", "writeImage", "clear")) if (/^write|^clear/.test(k)) electron.clipboard[k] = () => note(`clipboard.${k}`);
  electron.clipboard.readText = () => "";
  const emit = main.emit;
  main.emit = function (name, ...a) { note(name); return emit.call(this, name, ...a); };
}

/**
 * options: home() brings the app to the known start; never: RegExp of keys that are not clicked (the reason is in `why(key)`);
 * within: selector of the part of the first screen that matters; share [n, of]: several runs divide the first screen by the
 * names of its things, so that none falls between two runs when the screens differ a little;
 * leaf: RegExp of keys whose result is not entered; skip: keys left to another run; other: a dialog that has runs of its own;
 * same: a choice that shows the same buttons once more (another language): the new screen is looked at, not pressed through;
 * deeper: why what lies deeper than `depth` is not a gap;
 * brief: buttons that are there only while an answer runs, which scenarios of their own press: one that has gone, or a
 *   screen behind it, is noted as looked at elsewhere;
 * later: what has runs of its own but is looked at here as well, without what its buttons open;
 * pages: RegExp of the pages that have runs of their own; alike: how many of several buttons with the same name are clicked;
 * apart: selector of a part of the window that has runs of its own: what is new there after a click is only looked at;
 * kin: RegExp of the part of a name that says whose button it is, in a list with the same button for every entry;
 * depth: how many clicks deep, max clicks; where: name in the log.
 * What opens and is not entered is in log.elsewhere when another run has it, otherwise in log.left.
 */
function crawler(ui, log) {
  const hits = windowsHits(ui), wc = () => ui.win().webContents;
  // A hidden window draws no frames: without this whatever fades or slides stays half way, and lies over the rest.
  const still = () => wc().executeJavaScript(STILL).catch(() => {});
  wc().on("dom-ready", still);
  still();
  watchIpc();
  const chooser = { n: 0, on: false };
  const views = () => ui.win().contentView.children.filter((v) => v.webContents && v.webContents !== wc() && !(v.getVisible && !v.getVisible())).map((v) => ({ ...v.getBounds(), url: v.webContents.getURL() }));
  /** A file field would open the dialog of Windows: it is stopped and counted. */
  const arm = async () => {
    if (!chooser.on) {
      chooser.on = true;
      await ui.cdp("Page.enable");
      // A hidden window has no focus: without this the page is not told that a field got the cursor.
      await ui.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
      wc().debugger.on("message", (_e, method) => { if (method === "Page.fileChooserOpened") chooser.n++; });
    }
    await ui.cdp("Page.setInterceptFileChooserDialog", { enabled: true });
    await ui.js(PAGE);
  };
  let inside = null, set = null;
  const list = async () => {
    await arm();
    for (let i = 0; ; i++) {
      const l = await ui.js(`window.__eb.list(${JSON.stringify(inside)}, ${JSON.stringify(set)})`);
      if (i >= 12 || !l.items.some((x) => x.asleep)) return l;
      await wc().capturePage(); // draws a frame
      await ui.sleep(120);
    }
  };
  /** Where to click it, once it has stopped moving: scrolling to it lets the page draw what stands above it. */
  const aim = async (key) => {
    let last = null;
    for (let i = 0; i < 12; i++) {
      const at = await ui.js(`window.__eb.aim(${JSON.stringify(key)})`);
      if (at?.asleep) await wc().capturePage();
      else if (!at || (last && Math.abs(at.x - last.x) < 1 && Math.abs(at.y - last.y) < 1 && at.own === last.own)) return at;
      last = at;
      await ui.sleep(70);
    }
    return last;
  };
  const shareOf = (key, n) => { let h = 2166136261; for (const c of key) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return (h ^ (h >>> 15)) % n; };
  const sign = async () => { await arm(); return ui.js("window.__eb.sign()"); };
  const outside = () => ({ opened: ui.opened.length, revealed: ui.revealed.length, dialogs: ui.dialogs.length, menus: ui.menus.length, windows: ui.windows().length, ipc: ipc.n, files: chooser.n, views: JSON.stringify(views()), clip: 0 });
  /** The mouse counts in points of the window, the page in its own, which the size chosen in the settings changes. */
  const mouse = ({ x, y }) => { const zoom = wc().getZoomFactor(); return { x: Math.round(x * zoom), y: Math.round(y * zoom) }; };
  const point = (at) => wc().sendInputEvent({ type: "mouseMove", ...mouse(at) });
  const click = (at) => { const { x, y } = mouse(at); return ui.clickAt(x, y); };
  const away = async () => { wc().sendInputEvent({ type: "mouseMove", x: 2, y: ui.win().getContentSize()[1] - 2 }); await ui.sleep(60); };

  /** What the tooltip at a point says. */
  async function tip(at) {
    point(at);
    let said = null;
    for (let t = 0; t < 16 && !said; t++) { await ui.sleep(130); said = await ui.js(`[...document.querySelectorAll('[role="tooltip"]')].map((e) => e.textContent.trim()).find(Boolean) ?? null`); }
    await away();
    return said ?? "";
  }

  /** Checks without clicking. */
  async function look(where, l, scope) {
    await ui.sleep(450); // the drag area reaches the window a moment after the page changes
    const items = l.items.filter((i) => i.seen && !i.scroll && (!l.modal || i.modal) && (!scope || scope(i)));
    const got = await hits.ask(items.flatMap((i) => i.points));
    const zoom = wc().getZoomFactor(), native = views().map((v) => ({ ...v, x: v.x / zoom, y: v.y / zoom, width: v.width / zoom, height: v.height / zoom })), faults = [], quiet = [];
    const painted = await ui.js(`window.__eb.painted(${JSON.stringify(items.filter((i) => !i.hidden).map((i) => i.key))})`);
    const add = (i, fault, detail) => faults.push({ where, fault, key: i.key, name: i.name, cls: i.cls, box: i.box, detail });
    items.forEach((i, n) => {
      const h = got.slice(n * 5, n * 5 + 5);
      if (i.covered.length && !i.hidden) add(i, "covered", i.covered);
      else if (painted[i.key]) add(i, "covered", painted[i.key]);
      if (h.includes(2)) add(i, "drag", { windows: h, why: i.drag });
      else if (h.some((x) => x !== 1)) add(i, "window", h);
      if (i.points.some(({ x, y }) => native.some((v) => x > v.x && x < v.x + v.width && y > v.y && y < v.y + v.height))) add(i, "native", native);
      // The comment button of a changed line cannot be higher than its line, 22 px.
      if (i.small && !/diff-line-add-comment/.test(i.key)) add(i, "small", i.box.slice(2));
      if (i.disabled && !i.told && !PLAIN.test(i.key)) quiet.push(i);
      // The styles and Windows have to agree, or the reasons above are worth nothing.
      if (i.drag.some((d, k) => !!d !== (h[k] === 2) && h[k] < 8)) add(i, "disagree", { windows: h, why: i.drag });
    });
    // The reason may be in a tooltip.
    for (const i of quiet) {
      i.told = await tip(i.points[0]);
      if (!i.told) add(i, "silent", null);
    }
    for (const i of l.items) if (i.cut && (!l.modal || i.modal) && (!scope || scope(i))) add(i, "cut", null);
    for (const o of l.overlays) for (const v of native) if (o.box[0] < v.x + v.width && o.box[2] > v.x && o.box[1] < v.y + v.height && o.box[3] > v.y) faults.push({ where, fault: "native", key: o.what, name: o.role, cls: o.what, box: o.box, detail: v });
    log.faults.push(...faults);
    return faults;
  }

  /** One real click on a listed thing: what it did. */
  async function press(item, again = 0) {
    let at = await aim(item.key);
    // A short message goes away by itself.
    for (let i = 0; i < 12 && at?.toast; i++) { await away(); await ui.sleep(450); at = await aim(item.key); }
    // Behind an open menu (a notice that came later, say): the menu is closed first, as a person does.
    if (at && !at.own && at.popup) { await ui.press("Escape"); await ui.sleep(350); await arm(); at = await aim(item.key); }
    if (!at) return { outcome: "gone" };
    await ui.js("window.__eb.listen()");
    // The pointer follows what still moves, as a hand does; pointing at a thing may move or cover it too.
    for (let i = 0; i < 6 && at?.own; i++) {
      point(at);
      await ui.sleep(i ? 120 : 200);
      const now = await aim(item.key), still = now?.own && Math.abs(now.x - at.x) <= 2 && Math.abs(now.y - at.y) <= 2;
      at = now;
      if (still) break;
    }
    if (!at) return { outcome: "gone" };
    if (!at.own) return { outcome: at.behind ? BEHIND : "unreachable", by: at.by };
    await ui.js("window.__eb.hush()");
    const before = outside(), alarms = await ui.js("window.__eb.alerts()");
    ipc.names.length = 0;
    const unfolded = await ui.js(`!!document.elementFromPoint(${at.x}, ${at.y})?.closest('[aria-haspopup="menu"][aria-expanded="true"][role^="menuitem"]')`);
    await click(at);
    let did = null, said = [];
    for (let t = 0; t < 8 && !said.length; t++) {
      await ui.sleep(t ? 180 : 130);
      did = await ui.js("window.__eb?.acts() ?? { acts: ['the page was loaded anew'], url: location.pathname }").catch(() => ({ acts: ["the page was loaded anew"] }));
      const now = outside();
      said = [...did.acts, ...Object.keys(now).filter((k) => now[k] !== before[k]).map((k) => k === "ipc" ? `ipc ${[...new Set(ipc.names)].slice(0, 3).join(", ")}` : `main: ${k}`)];
    }
    // What is still loading may push the thing away between looking and clicking.
    if (!said.length && again < 2 && (did?.hit === false || (await ui.js(`(() => { const a = window.__eb.aim(${JSON.stringify(item.key)}); return a && (Math.abs(a.x - ${at.x}) > 2 || Math.abs(a.y - ${at.y}) > 2); })()`)))) return press(item, again + 1);
    const alert = (await ui.js("window.__eb?.alerts() ?? []").catch(() => [])).filter((a) => !alarms.includes(a));
    return { ...(alert.length ? { alert } : {}), outcome: did?.hit === false ? MISSED : said.length ? "works" : unfolded ? "opened by pointing at it" : at.has ? "already has the cursor" : item.chosen ? "already chosen" : "dead", did: said, click: did?.click ?? null };
  }

  async function crawl({ where, home, never = /$^/, why = () => "not clicked", leaf = /$^/, same = /$^/, depth = 8, max = 400, seconds = 900, share = null, only = null, within = null, shot = null, skip = null, other = null, later = null, brief = /$^/, deeper = null, apart = null, kin = /$^/, pages = null, done = new Set(), clicked = new Map(), alike = 2, start = [] }) {
    const known = new Set(), until = Date.now() + seconds * 1000, queue = [{ path: start, title: where }];
    // The page of the screen and what is on it. A home may bring another session of the same kind: only the address changes then.
    let clicks = 0, here = null, state = null;
    // Everything on the first screen: the runs of a part press it between them, so it is not pressed once more where it comes back.
    let first = null;
    const started = Date.now();
    inside = within;
    set = apart;
    const save = () => log.save?.();
    const closeWindows = () => { const main = ui.win(); for (const w of ui.windows()) if (w !== main && !w.isDestroyed()) w.destroy(); };
    const settle = async () => { let last = ""; for (let i = 0; i < 12; i++) { const s = await sign(); if (s === last) return s; last = s; await ui.sleep(120); } return last; };
    const go = async (path) => {
      closeWindows();
      const t0 = Date.now();
      await home();
      const url = await ui.js("location.pathname");
      if (state) state = url + state.slice(here.length);
      here = url;
      (log.homes ??= []).push(Date.now() - t0);
      await away();
      for (const key of path) {
        let l = await list();
        for (let i = 0; i < 25 && !l.items.some((x) => x.key === key); i++) { await ui.sleep(160); l = await list(); }
        let at = await aim(key);
        for (let i = 0; i < 8 && at && !at.own; i++) { await ui.sleep(400); at = await aim(key); }
        if (!at?.own) return false;
        point(at);
        await ui.sleep(120);
        await click(at);
        await ui.sleep(350);
        await settle();
      }
      return true;
    };
    while (queue.length) {
      const screen = queue.shift();
      if (Date.now() > until || clicks >= max) { log.left.push({ where: screen.title, why: "no time left" }); continue; }
      if (!(await go(screen.path)) && !(await go(screen.path))) {
        const l = await list();
        if (screen.path.some((k) => brief.test(k))) { (log.elsewhere ??= []).push({ where: screen.title, why: "there only while an answer runs" }); continue; }
        log.left.push({ where: screen.title, why: "could not be opened again", there: l.items.map((i) => i.key), modal: l.modal });
        if (shot) await shot(`${screen.title}: could not be opened again`, []);
        continue;
      }
      state = await settle();
      // Such a screen is gone through in runs of its own.
      const deep = screen.path.length - start.length, own = [deep > 0 && other, deep > 2 && later].filter(Boolean).join();
      if (own && await ui.js(`[...document.querySelectorAll(${JSON.stringify(own)})].some((e) => e.getClientRects().length)`)) { (log.elsewhere ??= []).push({ where: screen.title, why: "has runs of its own" }); continue; }
      const l = await list();
      const fresh = (i) => (screen.path.length === start.length ? i.inside : !screen.before.has(i.key)) && (!only || only.test(i.key)) && !skip?.has(i.key);
      const faults = await look(screen.title, l, fresh);
      if (shot) await shot(screen.title, faults);
      for (const i of l.items) known.add(i.key);
      if (screen.path.length > start.length && same.test(screen.path.at(-1))) { (log.elsewhere ??= []).push({ where: screen.title, why: "looked at only: the same buttons once more" }); continue; }
      if (screen.path.length === start.length) log.there = l.items.filter(fresh).length;
      const todo = l.items.filter((i) => fresh(i) && (!l.modal || i.modal) && !done.has(i.key) && !(share && first?.has(i.key)));
      if (!first) { first = new Set(l.items.filter(fresh).map((i) => i.key)); log.first = [...first]; }
      if (apart && screen.path.length > start.length && todo.some((i) => i.apart)) {
        (log.elsewhere ??= []).push({ where: screen.title, why: "a part of the window with runs of its own", keys: todo.filter((i) => i.apart).map((i) => i.key) });
        todo.splice(0, todo.length, ...todo.filter((i) => !i.apart));
      }
      if (share && screen.path.length === start.length) todo.splice(0, todo.length, ...todo.filter((i) => (share[2] ? share[2](i.key) : shareOf(i.key, share[1])) === share[0]));
      if (screen.path.length === start.length) log.mine = todo.length;
      for (const item of todo) {
        done.add(item.key);
        const note = (outcome, more = {}) => log.clicks.push({ where: screen.title, key: item.key, name: item.name, outcome, at: Math.round((Date.now() - started) / 100) / 10, ...more });
        if (Date.now() > until || clicks >= max) { note("no time left"); continue; }
        if (item.disabled && !item.told && item.scroll && !PLAIN.test(item.key)) {
          // It was out of sight when the screen was looked at.
          const at = await ui.js(`window.__eb.aim(${JSON.stringify(item.key)})`);
          if (at) item.told = await tip(at);
          if (at && !item.told) log.faults.push({ where: screen.title, fault: "silent", key: item.key, name: item.name, cls: item.cls, box: item.box, detail: null });
        }
        if (item.disabled) { note("disabled", { told: item.told || null }); continue; }
        if (never.test(item.key)) { note("not clicked", { why: why(item.key) }); continue; }
        if (item.tag === "select" || /^(date|color|time|datetime-local)$/.test(item.type ?? "")) { note("not clicked", { why: "its list is a window of Windows itself" }); continue; }
        const kind = (item.pick ? `${item.key.split("|")[0]}|option` : item.base).replace(kin, ""), most = item.pick ? CHOICES : alike, n = clicked.get(kind) ?? 0;
        if (!item.pick && n >= most - 1 && /\|\d+$/.test(item.key) || n >= most) { note("like the ones before"); continue; }
        clicked.set(kind, n + 1);
        clicks++;
        await arm();
        let l2 = await list(), r = await press(item);
        if (["gone", "dead", "unreachable", MISSED].includes(r.outcome)) {
          // Once more from the very start: only then it is dead. The screen itself may need a second try.
          let again = null;
          for (let n = 0; n < 2 && !again; n++) {
            await go(screen.path);
            await settle();
            await arm();
            for (let i = 0; i < 25 && !again; i++) { if (i) await ui.sleep(160); l2 = await list(); again = l2.items.find((x) => x.key === item.key); }
          }
          r = again ? again.disabled ? { outcome: "disabled" } : { ...(await press(again)), second: true } : { outcome: "gone" };
        }
        if (r.outcome === "gone" && brief.test(item.key)) { (log.elsewhere ??= []).push({ where: screen.title, key: item.key, why: "there only while an answer runs" }); note("gone with the answer"); continue; }
        // Pressed on another screen, where it is free.
        if (r.outcome === BEHIND) { done.delete(item.key); clicked.set(kind, n); }
        note(r.outcome, { did: r.did, click: r.click, ...(r.by ? { by: r.by } : {}), ...(r.alert ? { alert: r.alert } : {}), ...(r.second ? { second: true } : {}) });
        if (["dead", "unreachable", MISSED].includes(r.outcome)) log.faults.push({ where: screen.title, fault: r.outcome === MISSED ? "missed" : r.outcome, key: item.key, name: item.name, cls: item.cls, box: item.box, detail: { click: r.click, by: r.by } });
        save();
        closeWindows();
        // What has opened is a screen of its own.
        if (await sign() !== state) await settle();
        const now = await list();
        const news = now.items.filter((i) => !known.has(i.key) && (!now.modal || i.modal));
        if (news.length) {
          const title = `${screen.title} > ${item.name || item.cls}`, holds = news.map((i) => i.key);
          if (leaf.test(item.key)) (log.elsewhere ??= []).push({ where: title, why: "left to another run", holds });
          else if (now.url !== here) (pages?.test(now.url) ? log.elsewhere ??= [] : log.left).push({ where: title, why: `leads to the page ${now.url}`, holds });
          else if (screen.path.length - start.length >= depth && deeper) (log.elsewhere ??= []).push({ where: title, why: deeper, holds });
          else if (screen.path.length - start.length >= depth) log.left.push({ where: title, why: `more than ${depth} clicks deep`, holds });
          else {
            for (const i of news) known.add(i.key);
            queue.push({ path: [...screen.path, item.key], before: new Set(l2.items.map((i) => i.key)), title });
          }
        }
        await away();
        if (await sign() === state) continue;
        for (let i = 0; i < 2; i++) { await ui.press("Escape"); await ui.sleep(220); if (await sign() === state) break; }
        if (await sign() !== state) { await go(screen.path); await settle(); }
      }
    }
    return clicks;
  }
  return { crawl, look, list, hits, end: () => hits.end() };
}
module.exports = { crawler };
