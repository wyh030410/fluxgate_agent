/* Fluxgate Agent: top-ups are handled by the developer directly (see tools/media-retire/patch-frontend.mjs).
 * Every top-up / purchase / plans entry of the prebuilt app (account menu "充值" and "查看所有套餐",
 * account page "充值" and "查看套餐", workbench billing "购买", the insufficient-balance dialog and the
 * workbench "recharge" error action) calls window.__fluxgateContactDeveloper() instead of opening a
 * purchase page. It shows a dismissible dialog; nothing is paid, opened or requested.
 * Keyboard: the close button gets focus, Enter / Space / Escape close it, Tab stays inside it, and
 * focus returns to where it was. Mouse: the close button or a click outside the dialog closes it.
 * QA 0.6.4 D-2: an entry that opens the dialog on keydown (menus select on keydown) left the rest of
 * that key press (keypress / keyup) to land on the focused 关闭 button, which closed the dialog at
 * once. The rest of the key press that opened or closed the dialog is now swallowed until its keyup,
 * and Enter / Space on 关闭 are handled on keydown, so focus returned to a menu trigger cannot reopen
 * the menu either. D-3: pointer events on the dialog or its backdrop are stopped at window capture,
 * so a modal below (Settings) never sees them as an outside click; only the dialog closes. */
(function () {
  "use strict";
  var w = window;
  var TEXT = "请联系开发者 微信：wyh17808353591";
  var CLOSE = "关闭";
  var open = null;

  function injectStyle() {
    if (document.getElementById("fluxgate-contact-style")) return;
    var css =
      // pointer-events:auto: a modal below (Settings) sets pointer-events:none on <body>; without this the
      // backdrop click falls through to <html>, which that modal takes as an outside click (QA 0.6.4 D-3).
      ".fx-contact-overlay{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45);padding:16px;pointer-events:auto}" +
      ".fx-contact-dialog{min-width:280px;max-width:420px;border-radius:12px;padding:20px 20px 16px;background:var(--bg-elevated,var(--bg-base,#fff));color:var(--text-0,#171717);border:1px solid var(--border-subtle,rgba(127,127,127,.25));box-shadow:0 12px 40px rgba(0,0,0,.35);font:14px/1.6 inherit}" +
      ".fx-contact-text{margin:0 0 16px;font-size:15px;user-select:text;-webkit-user-select:text;word-break:break-all}" +
      ".fx-contact-actions{display:flex;justify-content:flex-end}" +
      ".fx-contact-close{cursor:pointer;border-radius:8px;padding:6px 16px;border:1px solid var(--border-subtle,rgba(127,127,127,.35));background:var(--bg-hover,transparent);color:inherit;font:inherit}" +
      ".fx-contact-close:focus-visible{outline:2px solid var(--accent,#c96442);outline-offset:2px}" +
      "html:not([data-theme=dark]) .fx-contact-dialog{background:var(--bg-elevated,#fff);color:var(--text-0,#171717)}";
    var style = document.createElement("style");
    style.id = "fluxgate-contact-style";
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  // The rest of one key press (keypress, auto-repeat keydown, keyup) goes nowhere until its keyup.
  var swallowing = null;
  var POINTER_EVENTS = ["pointerdown", "pointerup", "mousedown", "mouseup", "click", "auxclick", "dblclick", "contextmenu", "touchstart", "touchend"];
  function swallowKey(key) {
    if (swallowing) swallowing.stop();
    var onEv = function (e) {
      if (e.key !== key && !(e.type === "keypress" && (key === "Enter" || key === " "))) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.type === "keyup") stop();
    };
    var timer = setTimeout(function () { stop(); }, 2000);
    function stop() {
      clearTimeout(timer);
      w.removeEventListener("keypress", onEv, true);
      w.removeEventListener("keyup", onEv, true);
      w.removeEventListener("keydown", onRepeat, true);
      if (swallowing && swallowing.stop === stop) swallowing = null;
    }
    var onRepeat = function (e) { if (e.key === key && e.repeat) { e.preventDefault(); e.stopImmediatePropagation(); } };
    w.addEventListener("keypress", onEv, true);
    w.addEventListener("keyup", onEv, true);
    w.addEventListener("keydown", onRepeat, true);
    swallowing = { key: key, stop: stop };
  }
  // The key of a keydown that is being dispatched right now (an entry that opens us on keydown).
  function currentKeydown() {
    var ev = w.event;
    return ev && ev.type === "keydown" && typeof ev.key === "string" ? ev.key : null;
  }

  function close() {
    if (!open) return;
    var o = open;
    open = null;
    w.removeEventListener("keydown", o.onKey, true);
    for (var k = 0; k < POINTER_EVENTS.length; k++) w.removeEventListener(POINTER_EVENTS[k], o.onPointer, true);
    document.removeEventListener("focusin", o.onFocus, true);
    if (o.overlay.parentNode) o.overlay.parentNode.removeChild(o.overlay);
    for (var i = 0; i < o.inerted.length; i++) o.inerted[i].inert = false;
    // Back to where the user was: the saved element if it is still shown, else the menu trigger.
    var usable = function (el) { return el && document.contains(el) && !el.closest("[inert]") && el.getClientRects().length > 0; };
    var target = usable(o.restore) ? o.restore : usable(o.trigger) ? o.trigger : null;
    try { if (target) target.focus(); } catch (e) { /* ignore */ }
  }

  function show() {
    if (open) { open.button.focus(); return; }
    injectStyle();
    var restore = document.activeElement;
    // Opened from a menu item: the menu closes, so return focus to the button that opened the menu.
    var menuTrigger = document.querySelector('[aria-haspopup][aria-expanded="true"]');
    if (restore && restore.closest && restore.closest('[role="menu"]') && menuTrigger) restore = menuTrigger;
    var overlay = document.createElement("div");
    overlay.className = "fx-contact-overlay";
    overlay.setAttribute("data-testid", "contact-developer-overlay");
    var dialog = document.createElement("div");
    dialog.className = "fx-contact-dialog";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "fx-contact-text");
    dialog.setAttribute("data-testid", "contact-developer-dialog");
    var p = document.createElement("p");
    p.id = "fx-contact-text";
    p.className = "fx-contact-text";
    p.textContent = TEXT;
    var actions = document.createElement("div");
    actions.className = "fx-contact-actions";
    var button = document.createElement("button");
    button.type = "button";
    button.className = "fx-contact-close";
    button.textContent = CLOSE;
    button.setAttribute("data-testid", "contact-developer-close");

    actions.appendChild(button);
    dialog.appendChild(p);
    dialog.appendChild(actions);
    overlay.appendChild(dialog);
    // Pointer events on the dialog or its backdrop are handled here at window capture and go no
    // further, so no handler of the app (a modal's outside-click check, a menu) ever sees them. A click
    // on the backdrop or on 关闭 closes the dialog; text in it stays selectable (default actions run).
    var onPointer = function (e) {
      if (!open || !(e.target instanceof Node) || !overlay.contains(e.target)) return;
      e.stopPropagation();
      if (e.type === "click" && (e.target === overlay || button.contains(e.target))) close();
    };

    var onKey = function (e) {
      if (!open) return;
      if (swallowing && e.key === swallowing.key) return; // the key press that opened us (swallowKey)
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); swallowKey(e.key); return; }
      if ((e.key === "Enter" || e.key === " ") && dialog.contains(e.target)) {
        e.preventDefault(); e.stopPropagation(); close(); swallowKey(e.key); return;
      }
      if (e.key === "Tab") { e.preventDefault(); e.stopPropagation(); button.focus(); return; }
      // Keys belong to the dialog while it is open (no app shortcuts behind it).
      if (!dialog.contains(e.target)) { e.stopPropagation(); }
    };
    // A menu that just closed may hand focus back to its trigger; keep it in the dialog.
    var onFocus = function (e) {
      if (!open || dialog.contains(e.target)) return;
      if (!(e.target.closest && e.target.closest('[role="menu"]'))) open.restore = e.target; // e.g. the account button a closing menu refocused
      setTimeout(function () { if (open) button.focus(); }, 0);
    };
    // Everything else is inert while the dialog is open, so another modal's focus trap (e.g. the
    // settings dialog) cannot pull focus back behind it and nothing below can be clicked or tabbed to.
    var inerted = [];
    for (var c = document.body.firstElementChild; c; c = c.nextElementSibling) {
      if (!c.inert && c.tagName !== "SCRIPT" && c.tagName !== "STYLE") { c.inert = true; inerted.push(c); }
    }
    open = { overlay: overlay, button: button, restore: restore, trigger: menuTrigger, onKey: onKey, onFocus: onFocus, onPointer: onPointer, inerted: inerted };
    var openingKey = currentKeydown();
    if (openingKey) swallowKey(openingKey);
    w.addEventListener("keydown", onKey, true);
    for (var k = 0; k < POINTER_EVENTS.length; k++) w.addEventListener(POINTER_EVENTS[k], onPointer, true);
    document.addEventListener("focusin", onFocus, true);
    document.body.appendChild(overlay);
    button.focus();
    setTimeout(function () { if (open) button.focus(); }, 50);
  }

  w.__fluxgateContactDeveloper = show;
  w.__fluxgateContactDeveloper.close = close;
  w.__fluxgateContactDeveloper.text = TEXT;
})();
