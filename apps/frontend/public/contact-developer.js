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

  /* QA 0.6.4 D-11: "打开官网" asks the system browser to open the official site; when the browser does
   * not take the address (or opening fails) nothing visible happened. Every "打开官网" button now goes
   * through __fluxgateOpenOfficialSite(open): it runs open() (the app's own call, which opens the fixed
   * address) and then shows a small notice (not modal) with the address to copy: a hint when opening was
   * handed to the browser, an error that stays until closed when it failed. The usage buttons pass their own
   * page of the same site as the second argument. */
  var SITE = "https://fluxgate.tech/";
  var siteNotice = null;
  function closeSiteNotice() {
    if (!siteNotice) return;
    clearTimeout(siteNotice.timer);
    if (siteNotice.el.parentNode) siteNotice.el.parentNode.removeChild(siteNotice.el);
    siteNotice = null;
  }
  function showSiteNotice(failed, url) {
    closeSiteNotice();
    injectStyle();
    if (!document.getElementById("fluxgate-site-notice-style")) {
      var st = document.createElement("style");
      st.id = "fluxgate-site-notice-style";
      st.textContent =
        ".fx-site-notice{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147482000;max-width:min(520px,calc(100vw - 32px));border-radius:12px;padding:14px 16px;background:var(--bg-elevated,var(--bg-base,#fff));color:var(--text-0,#171717);border:1px solid var(--border-subtle,rgba(127,127,127,.25));box-shadow:0 12px 40px rgba(0,0,0,.3);font:14px/1.6 inherit;pointer-events:auto}" +
        ".fx-site-notice.is-error{border-color:var(--danger,#d4483b)}" +
        ".fx-site-notice p{margin:0 0 8px}" +
        ".fx-site-notice code{display:block;margin:0 0 10px;padding:6px 8px;border-radius:6px;background:var(--bg-hover,rgba(127,127,127,.12));user-select:all;-webkit-user-select:all;word-break:break-all;font:13px/1.5 ui-monospace,Consolas,monospace}" +
        ".fx-site-notice .fx-site-actions{display:flex;gap:8px;justify-content:flex-end}" +
        ".fx-site-notice button{cursor:pointer;border-radius:8px;padding:4px 12px;border:1px solid var(--border-subtle,rgba(127,127,127,.35));background:var(--bg-hover,transparent);color:inherit;font:inherit}";
      (document.head || document.documentElement).appendChild(st);
    }
    var el = document.createElement("div");
    el.className = "fx-site-notice" + (failed ? " is-error" : "");
    el.setAttribute("role", failed ? "alert" : "status");
    el.setAttribute("data-testid", failed ? "site-open-failed" : "site-open-hint");
    var p = document.createElement("p");
    p.textContent = failed ? "无法打开系统浏览器。请复制下面的网址，在浏览器中打开：" : "已请求系统浏览器打开网页。如果没有看到浏览器窗口，请复制下面的网址手动打开：";
    var code = document.createElement("code");
    code.textContent = url;
    code.setAttribute("data-testid", "site-open-url");
    var actions = document.createElement("div");
    actions.className = "fx-site-actions";
    var copy = document.createElement("button");
    copy.type = "button";
    copy.textContent = "复制网址";
    copy.setAttribute("data-testid", "site-open-copy");
    copy.addEventListener("click", function () {
      var done = function () { copy.textContent = "已复制"; };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(url).then(done, function () { selectUrl(); }); return; }
      } catch (e) { /* fall back to selecting */ }
      selectUrl();
    });
    function selectUrl() {
      try { var r = document.createRange(); r.selectNodeContents(code); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); copy.textContent = "已选中，按 Ctrl+C 复制"; } catch (e) { /* ignore */ }
    }
    var x = document.createElement("button");
    x.type = "button";
    x.textContent = CLOSE;
    x.setAttribute("data-testid", "site-open-close");
    x.addEventListener("click", closeSiteNotice);
    actions.appendChild(copy);
    actions.appendChild(x);
    el.appendChild(p);
    el.appendChild(code);
    el.appendChild(actions);
    document.body.appendChild(el);
    siteNotice = { el: el, timer: failed ? null : setTimeout(closeSiteNotice, 20000) };
  }
  w.__fluxgateOpenOfficialSite = function (open, page) {
    var url = page || SITE;
    var result;
    try { result = typeof open === "function" ? open() : undefined; } catch (e) { showSiteNotice(true, url); return; }
    Promise.resolve(result).then(function (r) { showSiteNotice(!!(r && r.ok === false), url); }, function () { showSiteNotice(true, url); });
  };
  w.__fluxgateOpenOfficialSite.url = SITE;
  w.__fluxgateOpenOfficialSite.close = closeSiteNotice; // the start screen takes its notice along when it goes
})();
