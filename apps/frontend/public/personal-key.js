/* Fluxgate Agent: signing in. Every "log in" entry of the app calls window.__fluxgateConnect(options).
 * On a computer that knows nobody yet the website opens at once, otherwise with the button of the first screen. The user
 * signs in there and allows this app; the backend receives the key (integration/web-login.ts) and this window only asks
 * how far it is, then comes back to the front. "Use an API key" is the other way: where to
 * copy a key and where to paste it; the backend checks the key with the gateway before it keeps anything
 * (POST /integration/connect). When this computer already knows other keys,
 * a second step asks whose key it is and a third one to confirm, so local sessions go to the right person
 * (docs/LOGIN-FLOW.md). The checkbox asks again for a known key, to correct a wrong answer.
 *
 * options: { locale, site, status, openUrl(url) -> {ok}, get(path), post(path, body) }; status is GET /integration/status
 * (reconnect_reason, key_storage, local_accounts). Resolves true once connected.
 * A pasted key lives only in the input field and the one request: it is never logged, stored or shown back.
 * It is a native modal <dialog>: the browser keeps focus inside and makes the page below inert. */
(function () {
  "use strict";
  var TEXT = {
    zh: {
      title: "用 API 密钥连接 Fluxgate",
      web: {
        title: "登录 Fluxgate",
        intro: "用浏览器登录你的 Fluxgate 账号，然后点「允许」。客户端会自动连上，直接用你账号里的余额。",
        start: "在浏览器中登录",
        again: "重新打开浏览器",
        waiting: "浏览器已打开。在网页上登录或注册，再点「允许」，这里会自动继续。",
        checking: "正在连接你的账号…",
        openFailed: "浏览器没有打开，请把下面的网址复制到浏览器：",
        useKey: "改用 API 密钥",
        useWeb: "改用浏览器登录",
        expired: "这次登录已过期，请重新点「在浏览器中登录」。",
        reconnect: "需要重新登录一次。本机的会话都还在。",
        session: "这台电脑的系统不能安全保存登录信息，下次启动时需要重新登录。本机的会话不受影响。",
        choose: "重新选择本机会话的使用者",
        confirmNote: "选错了可以改：退出登录，再登录时勾选「重新选择本机会话的使用者」。",
        whose: "这是哪位使用者？",
        whoseHelp: "这台电脑上已有用 API 密钥连接过的使用者。如果是你本人，请选原来的那一项，接着用原来的本机会话；如果不是，请选「新的使用者」。",
        errors: { INVALID_KEY: "网站给出的密钥不能用，请重新登录。", UNREACHABLE: "连不上 Fluxgate，请检查网络后重新登录。", FAILED: "登录没有完成，请重试。" }
      },
      reconnect: {
        refused: "上次使用的 API 密钥已失效（被删除、停用或过期），请粘贴一把有效的密钥。本机的会话都还在。",
        not_saved: "上次的 API 密钥没有保存在这台电脑上，请重新粘贴。本机的会话都还在。",
        unreadable: "这台电脑上保存的 API 密钥读不出来，请重新粘贴。本机的会话都还在。"
      },
      step1: "在浏览器打开 API 密钥页并登录；没有账号就先注册。",
      open: "打开 API 密钥页",
      sidebar: "如果登录或注册后没有停在 API 密钥页，就在侧栏点「API 密钥」。",
      openFailed: "浏览器没有打开，请手动访问上面的网址。",
      step2: "在「API 密钥」页创建一把名称为 Fluxgate Agent 的密钥（已经有就用原来的；要选分组时选 Claude 模型所在的分组），然后点复制。",
      step3: "把密钥粘贴到这里，然后点「连接」。",
      label: "API 密钥",
      placeholder: "粘贴以 sk- 开头的密钥",
      storage: {
        disk: "密钥加密保存在这台电脑上。退出登录只清除本机的密钥，不会删除网页上的密钥。",
        session: "这台电脑的系统不能安全保存密钥，所以密钥只在本次运行中使用，不写入磁盘。下次启动 Fluxgate Agent 时需要重新粘贴。本机的会话不受影响。"
      },
      choose: "重新选择这把密钥的使用者",
      connect: "连接",
      checking: "正在验证…",
      cancel: "取消",
      whose: "这把密钥是谁的？",
      whoseHelp: "这台电脑用其他密钥连接过。如果是同一个人换了密钥，请选原来的那一项，接着用原来的本机会话；如果是另一个人，请选「新的使用者」，不会看到已有的会话。",
      known: "尾号 {hint} 的密钥的使用者（上次使用 {date}）",
      knownNoKey: "之前的一位使用者（上次使用 {date}）",
      hasKey: "，这把密钥现在属于这一项",
      fresh: "新的使用者",
      proceed: "继续",
      back: "返回",
      confirmTitle: "确认使用者",
      confirmKnown: "你选的是：{who}。连接后会显示这位使用者在这台电脑上的会话，请确认是同一个人。",
      confirmFresh: "你选的是：新的使用者。连接后从空白开始，这台电脑上已有的会话不会显示，也不会删除。",
      confirmNote: "选错了可以改：退出登录，再用同一把密钥连接，并勾选「重新选择这把密钥的使用者」。",
      confirm: "确认并连接",
      errors: {
        EMPTY: "请先粘贴密钥。",
        CHOICE: "请先选择一项。",
        FORMAT: "这不像一把 API 密钥，请在「API 密钥」页点复制后再粘贴。",
        INVALID_KEY: "这把密钥无效、已停用或已过期，请在「API 密钥」页检查。",
        UNREACHABLE: "连不上 Fluxgate，请检查网络后重试。",
        UNCONFIRMED: "Fluxgate 没有确认这把密钥。请在「API 密钥」页检查它的状态和分组，或稍后再试。",
        SUPERSEDED: "连接状态刚刚有变化，请再点一次「连接」。",
        FAILED: "连接没有完成，请重试。"
      }
    },
    en: {
      title: "Connect to Fluxgate with an API key",
      web: {
        title: "Sign in to Fluxgate",
        intro: "Sign in to your Fluxgate account in the browser, then click “Allow”. The app connects by itself and uses the balance of your account.",
        start: "Sign in with the browser",
        again: "Open the browser again",
        waiting: "The browser is open. Sign in or register there, then click “Allow”. This continues by itself.",
        checking: "Connecting your account…",
        openFailed: "The browser did not open. Copy this address into your browser:",
        useKey: "Use an API key instead",
        useWeb: "Sign in with the browser instead",
        expired: "This sign-in has expired. Click “Sign in with the browser” again.",
        reconnect: "Please sign in again. The sessions on this computer are still here.",
        session: "This computer cannot store the sign-in safely, so you sign in again the next time you start the app. The sessions on this computer are not affected.",
        choose: "Choose again whose local sessions to use",
        confirmNote: "A wrong choice can be changed: sign out, then tick “Choose again whose local sessions to use” when you sign in.",
        whose: "Which user is this?",
        whoseHelp: "Someone has already connected on this computer with an API key. If that was you, pick the earlier entry to go on with those local sessions. If not, pick “A new user”.",
        errors: { INVALID_KEY: "The key from the website does not work. Sign in again.", UNREACHABLE: "Fluxgate cannot be reached. Check your network and sign in again.", FAILED: "Signing in was not completed. Please try again." }
      },
      reconnect: {
        refused: "The API key used before no longer works (deleted, disabled or expired). Paste a working key. The sessions on this computer are still here.",
        not_saved: "The API key used before was not saved on this computer. Paste it again. The sessions on this computer are still here.",
        unreadable: "The API key saved on this computer cannot be read. Paste it again. The sessions on this computer are still here."
      },
      step1: "Open the API Keys page in your browser and sign in. Register first if you have no account.",
      open: "Open the API Keys page",
      sidebar: "If you do not land on the API Keys page after signing in or registering, click “API Keys” in the sidebar.",
      openFailed: "The browser did not open. Go to the address above yourself.",
      step2: "On the API Keys page, create a key named Fluxgate Agent (or use the one you already have; if asked for a group, pick the one with the Claude models), then copy it.",
      step3: "Paste the key here, then click “Connect”.",
      label: "API key",
      placeholder: "Paste the key that starts with sk-",
      storage: {
        disk: "The key is stored encrypted on this computer. Signing out only removes it from this computer; the key on the website is not deleted.",
        session: "This computer cannot store the key safely, so it is used for this run only and not written to disk. Paste it again the next time you start Fluxgate Agent. The sessions on this computer are not affected."
      },
      choose: "Choose again whose key this is",
      connect: "Connect",
      checking: "Checking…",
      cancel: "Cancel",
      whose: "Whose key is this?",
      whoseHelp: "Other keys were used on this computer. If the same person changed keys, pick the earlier entry to go on with those local sessions. If this is another person, pick “A new user”: the existing sessions stay hidden.",
      known: "The user of the key ending in {hint} (last used {date})",
      knownNoKey: "An earlier user (last used {date})",
      hasKey: ", this key now belongs to this entry",
      fresh: "A new user",
      proceed: "Continue",
      back: "Back",
      confirmTitle: "Confirm the user",
      confirmKnown: "You picked: {who}. After connecting, the sessions of this user on this computer are shown. Make sure it is the same person.",
      confirmFresh: "You picked: a new user. You start empty; the sessions already on this computer are not shown and not deleted.",
      confirmNote: "A wrong choice can be changed: sign out, connect with the same key again and tick “Choose again whose key this is”.",
      confirm: "Confirm and connect",
      errors: {
        EMPTY: "Paste the key first.",
        CHOICE: "Pick one first.",
        FORMAT: "This does not look like an API key. Copy it on the API Keys page and paste it again.",
        INVALID_KEY: "This key is invalid, disabled or expired. Check it on the API Keys page.",
        UNREACHABLE: "Fluxgate cannot be reached. Check your network and try again.",
        UNCONFIRMED: "Fluxgate did not confirm this key. Check its status and group on the API Keys page, or try again later.",
        SUPERSEDED: "The connection state just changed. Click “Connect” again.",
        FAILED: "The connection was not completed. Please try again."
      }
    }
  };
  var CSS =
    ".fx-key{pointer-events:auto;width:min(560px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;margin:auto;padding:22px 24px 18px;border-radius:14px;border:1px solid var(--border-subtle,rgba(127,127,127,.25));background:var(--bg-elevated,var(--bg-base,#fff));color:var(--text-0,#171717);box-shadow:0 16px 48px rgba(0,0,0,.35);font-size:14px;line-height:1.6}" +
    "html:not([data-theme=dark]) .fx-key{background:var(--bg-elevated,#fff);color:var(--text-0,#171717)}" +
    ".fx-key::backdrop{background:rgba(0,0,0,.45)}" +
    ".fx-key h2{margin:0 0 12px;font-size:17px;font-weight:600}" +
    ".fx-key ol{margin:0;padding-left:20px}.fx-key li{margin:0 0 14px}.fx-key p{margin:0 0 8px}" +
    ".fx-key .fx-key-muted{color:var(--text-2,#6b6b6b);font-size:13px;margin:6px 0 0}" +
    ".fx-key code{user-select:all;-webkit-user-select:all;font:13px/1.5 ui-monospace,Consolas,monospace;margin-left:8px}" +
    ".fx-key .fx-key-label{display:block;margin:8px 0 4px;font-weight:600}" +
    ".fx-key input[type=password]{box-sizing:border-box;width:100%;padding:8px 10px;border-radius:8px;border:1px solid var(--border-subtle,rgba(127,127,127,.45));background:var(--bg-base,transparent);color:inherit;font:inherit}" +
    ".fx-key .fx-key-choice{display:flex;gap:8px;align-items:baseline;padding:6px 0;cursor:pointer}" +
    ".fx-key .fx-key-error{color:var(--danger,#c0392b);margin:8px 0 0}.fx-key .fx-key-error:empty{display:none}" +
    ".fx-key .fx-key-notice{padding:8px 10px;border-radius:8px;background:var(--bg-hover,rgba(127,127,127,.12));margin:0 0 12px}" +
    ".fx-key .fx-key-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:16px}" +
    ".fx-key button{cursor:pointer;border-radius:8px;padding:6px 14px;border:1px solid var(--border-subtle,rgba(127,127,127,.35));background:var(--bg-hover,transparent);color:inherit;font:inherit}" +
    ".fx-key button.fx-key-primary{background:var(--accent,#171717);border-color:transparent;color:var(--on-accent,#fafafa)}" +
    ".fx-key [hidden]{display:none}" +
    ".fx-key .fx-key-web{text-align:center;padding:10px 0 4px}.fx-key .fx-key-web p{margin:0 auto 16px;max-width:26em}" +
    ".fx-key .fx-key-web button.fx-key-primary{padding:11px 26px;font-size:15px;font-weight:600}" +
    ".fx-key .fx-key-web code{display:block;margin:0 0 12px;word-break:break-all;text-align:left}" +
    ".fx-key .fx-key-web .fx-key-choice{justify-content:center;margin-top:10px;color:var(--text-2,#6b6b6b);font-size:13px}" +
    ".fx-key .fx-key-web [role=status]{margin:14px auto 0}" +
    ".fx-key button.fx-key-link{margin-right:auto;border-color:transparent;background:none;padding-left:0;color:var(--text-2,#8a8a8a);text-decoration:underline;text-underline-offset:3px}" +
    ".fx-key button:disabled{opacity:.55;cursor:default}" +
    ".fx-key button:focus-visible,.fx-key input:focus-visible{outline:2px solid var(--accent,#c96442);outline-offset:2px}";
  // The page below must not take events in the dialog for its own (outside click, focus left, Escape).
  var KEEP_INSIDE = ["pointerdown", "pointerup", "mousedown", "mouseup", "click", "touchstart", "touchend", "focusin", "focusout", "keydown", "keyup"];
  var current = null;

  function el(tag, props, children) {
    var node = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      if (k === "text") node.textContent = props[k];
      else if (k === "onclick") node.addEventListener("click", props[k]);
      else node.setAttribute(k, props[k]);
    });
    (children || []).forEach(function (c) { node.appendChild(c); });
    return node;
  }
  function when(iso, locale) {
    var at = new Date(iso);
    return isNaN(at.getTime()) ? "—" : at.toLocaleString(locale === "en" ? "en-US" : "zh-CN", { dateStyle: "medium", timeStyle: "short" });
  }

  function connect(options) {
    if (current) { current.focus(); return current.done; }
    var locale = options.locale === "en" ? "en" : "zh";
    var t = TEXT[locale];
    var status = options.status || {};
    var keysUrl = options.site + "/keys";
    if (!document.getElementById("fluxgate-key-style")) document.head.appendChild(el("style", { id: "fluxgate-key-style", text: CSS }));

    var restore = document.activeElement;
    var busy = false;
    var finish;
    var done = new Promise(function (resolve) { finish = resolve; });

    var openFailed = el("p", { class: "fx-key-error", role: "alert", "data-testid": "personal-key-open-failed" });
    var input = el("input", { type: "password", id: "fx-key-input", placeholder: t.placeholder, autocomplete: "off", spellcheck: "false", "aria-describedby": "fx-key-error", "data-testid": "personal-key-input" });
    var guide = el("div", {}, [
      el("ol", {}, [
        el("li", {}, [
          el("p", { text: t.step1 }),
          el("button", { type: "button", text: t.open, "data-testid": "personal-key-open", onclick: openKeysPage }),
          el("code", { text: keysUrl }),
          el("p", { class: "fx-key-muted", text: t.sidebar }),
          openFailed
        ]),
        el("li", {}, [el("p", { text: t.step2 })]),
        el("li", {}, [
          el("p", { text: t.step3 }),
          el("label", { class: "fx-key-label", for: "fx-key-input", text: t.label }),
          input,
          el("p", { class: "fx-key-muted", text: status.key_storage === "session" ? t.storage.session : t.storage.disk, "data-testid": "personal-key-storage" })
        ])
      ])
    ]);
    var again = el("input", { type: "checkbox", "data-testid": "personal-key-choose-again" });
    if (status.local_accounts > 0) guide.appendChild(el("label", { class: "fx-key-choice" }, [again, el("span", { text: t.choose })]));
    // ---- Signing in with the browser
    var attempt = null; // the id of the running attempt; its key stays in the backend
    var timer = null;
    var turn = 0; // counts the starts and ends: an answer to an earlier start is late and only gives its attempt up
    var webStart = el("button", { type: "button", class: "fx-key-primary", text: t.web.start, "data-testid": "web-login-start", onclick: startWeb });
    var webNote = el("p", { class: "fx-key-muted", role: "status", "data-testid": "web-login-note" });
    var webFailed = el("p", { text: t.web.openFailed });
    var webUrl = el("code", { "data-testid": "web-login-url" });
    var webCopy = el("div", { hidden: "" }, [webFailed, webUrl]);
    var web = el("div", { class: "fx-key-web", "data-testid": "web-login" }, [el("p", { text: t.web.intro }), webStart, webNote, webCopy]);
    var webAgain = el("input", { type: "checkbox", "data-testid": "web-login-choose-again" });
    if (status.local_accounts > 0) web.appendChild(el("label", { class: "fx-key-choice" }, [webAgain, el("span", { text: t.web.choose })]));
    if (status.key_storage === "session") web.appendChild(el("p", { class: "fx-key-muted", text: t.web.session, "data-testid": "web-login-session" }));
    if (status.reconnect_reason) web.insertBefore(el("p", { class: "fx-key-notice", text: t.web.reconnect, "data-testid": "web-login-reconnect" }), web.firstChild);
    var other = el("button", { type: "button", class: "fx-key-link", "data-testid": "personal-key-other-way", onclick: function () { stopWeb(); show(web.hidden ? web : guide); } });
    var fromWeb = false; // the question whose data to use was asked for the browser sign-in

    /** Resolves once the backend has given up the attempt. */
    function stopWeb() {
      turn += 1;
      clearTimeout(timer);
      var gone = attempt ? options.post("/integration/login/" + attempt + "/cancel").catch(function () {}) : Promise.resolve();
      attempt = null;
      webCopy.hidden = true;
      webNote.textContent = "";
      webStart.disabled = false;
      webStart.textContent = t.web.start;
      return gone;
    }
    function webError(code) {
      attempt = null;
      stopWeb();
      show(web);
      error.textContent = code === "EXPIRED" ? t.web.expired : t.web.errors[code] || t.web.errors.FAILED;
    }
    function startWeb() {
      stopWeb();
      var mine = turn;
      error.textContent = "";
      webStart.disabled = true;
      options.post("/integration/login", { choose: webAgain.checked, locale: locale }).then(function (r) {
        if (turn !== mine) { options.post("/integration/login/" + r.id + "/cancel").catch(function () {}); return; }
        attempt = r.id;
        webStart.disabled = false;
        webStart.textContent = t.web.again;
        webNote.textContent = t.web.waiting;
        ask(r.id);
        return Promise.resolve(options.openUrl(r.url)).then(function (o) { return !!o && o.ok; }, function () { return false; }).then(function (ok) {
          if (attempt !== r.id || ok) return;
          webNote.textContent = "";
          webUrl.textContent = r.url;
          webCopy.hidden = false;
        });
      }).catch(function () { if (turn === mine) webError("FAILED"); });
    }
    /** How far the attempt is, every second until it ends or another one starts. */
    function ask(id) {
      timer = setTimeout(function () {
        options.get("/integration/login/" + id).then(function (r) { if (attempt === id) webAnswer(id, r); }, function () { if (attempt === id) ask(id); });
      }, 1000);
    }
    /** The browser is in front now: the app comes back when there is something to see here. */
    function comeForward() {
      try { Promise.resolve(window.studioDesktop.showWindow()).catch(function () {}); } catch (e) { /* not in the desktop app */ }
    }
    function webAnswer(id, r) {
      if (r.state === "waiting") { ask(id); return; }
      if (r.state === "checking") { webCopy.hidden = true; webStart.disabled = true; webNote.textContent = t.web.checking; ask(id); return; }
      if (r.state !== "finished") { webError("EXPIRED"); return; }
      if (r.result.ok) { attempt = null; close(true); comeForward(); return; }
      if (r.result.code === "CHOOSE_ACCOUNT") { comeForward(); fromWeb = true; showChoices(r.result.accounts); return; }
      webError(r.result.code);
    }

    var reason = t.reconnect[status.reconnect_reason];
    if (reason) guide.insertBefore(el("p", { class: "fx-key-notice", text: reason, "data-testid": "personal-key-reconnect" }), guide.firstChild);
    var choices = el("div", { hidden: "", role: "radiogroup", "aria-labelledby": "fx-key-title", "data-testid": "personal-key-accounts" });
    var confirm = el("div", { hidden: "", "data-testid": "personal-key-confirm" });
    var title = el("h2", { id: "fx-key-title", text: t.title });
    var error = el("p", { class: "fx-key-error", id: "fx-key-error", role: "alert", "data-testid": "personal-key-error" });
    var cancel = el("button", { type: "button", text: t.cancel, "data-testid": "personal-key-cancel", onclick: function () { if (!confirm.hidden) show(choices); else if (!choices.hidden) { if (fromWeb) stopWeb(); show(fromWeb ? web : guide); } else close(false); } });
    var submit = el("button", { type: "submit", class: "fx-key-primary", text: t.connect, "data-testid": "personal-key-submit" });
    var form = el("form", { novalidate: "" }, [title, web, guide, choices, confirm, error, el("div", { class: "fx-key-actions" }, [other, cancel, submit])]);
    var dialog = el("dialog", { class: "fx-key", "aria-labelledby": "fx-key-title", "data-testid": "personal-key-dialog" }, [form]);

    KEEP_INSIDE.forEach(function (type) { dialog.addEventListener(type, function (e) { e.stopPropagation(); }); });
    dialog.addEventListener("cancel", function (e) { e.preventDefault(); if (!busy) close(false); });
    form.addEventListener("submit", function (e) { e.preventDefault(); send(); });

    function close(connected) {
      input.value = "";
      var gone = stopWeb();
      current = null;
      dialog.close();
      dialog.remove();
      if (restore && document.contains(restore) && restore.focus) restore.focus();
      gone.then(function () { finish(connected); });
    }
    /** One of the steps: web or guide, then choices, confirm. */
    function show(step) {
      if (step === web || step === guide) fromWeb = false;
      web.hidden = step !== web;
      other.hidden = step !== web && step !== guide;
      other.textContent = step === web ? t.web.useKey : t.web.useWeb;
      submit.hidden = step === web;
      guide.hidden = step !== guide;
      choices.hidden = step !== choices;
      confirm.hidden = step !== confirm;
      title.textContent = step === web ? t.web.title : step === guide ? t.title : step === choices ? (fromWeb ? t.web.whose : t.whose) : t.confirmTitle;
      cancel.textContent = step === web || step === guide ? t.cancel : t.back;
      submit.textContent = step === guide ? t.connect : step === choices ? t.proceed : t.confirm;
      error.textContent = "";
      (step === web ? webStart : step === guide ? input : step === choices ? choices.querySelector("input:checked") || choices.querySelector("input") : submit).focus();
    }
    function showConfirm(picked) {
      var who = picked.parentNode.querySelector("span").textContent;
      confirm.replaceChildren(el("p", { text: picked.value === "new" ? t.confirmFresh : t.confirmKnown.replace("{who}", who) }), el("p", { class: "fx-key-muted", text: fromWeb ? t.web.confirmNote : t.confirmNote }));
      show(confirm);
    }
    function showChoices(accounts) {
      var row = function (value, label) {
        return el("label", { class: "fx-key-choice" }, [el("input", { type: "radio", name: "fx-key-account", value: value, "data-testid": "personal-key-account" }), el("span", { text: label })]);
      };
      choices.replaceChildren.apply(choices, [el("p", { text: fromWeb ? t.web.whoseHelp : t.whoseHelp })].concat(
        accounts.map(function (a) { return row(a.owner, (a.hint ? t.known.replace("{hint}", a.hint) : t.knownNoKey).replace("{date}", when(a.last_used_at, locale)) + (a.has_key ? t.hasKey : "")); }),
        [row("new", t.fresh)]
      ));
      show(choices);
    }
    function openKeysPage() {
      openFailed.textContent = "";
      Promise.resolve(options.openUrl(keysUrl)).then(function (r) { return !!r && r.ok; }, function () { return false; })
        .then(function (ok) { openFailed.textContent = ok ? "" : t.openFailed; });
    }
    function send() {
      if (busy || !web.hidden) return;
      var key = input.value.trim();
      var picked = guide.hidden ? choices.querySelector("input:checked") : null;
      if (!key && !fromWeb) { error.textContent = t.errors.EMPTY; input.focus(); return; }
      if (!choices.hidden) { if (picked) showConfirm(picked); else error.textContent = t.errors.CHOICE; return; }
      busy = true;
      error.textContent = "";
      cancel.disabled = submit.disabled = input.disabled = true;
      var label = submit.textContent;
      submit.textContent = t.checking;
      (fromWeb
        ? options.post("/integration/login/" + attempt + "/account", { account: picked.value }).then(function (r) { return r.state === "finished" ? r.result : { ok: false, code: "EXPIRED" }; })
        : options.post("/integration/connect", picked ? { key: key, account: picked.value } : { key: key, choose: again.checked })
      ).catch(function () { return { ok: false, code: "FAILED" }; }).then(function (r) {
        busy = false;
        cancel.disabled = submit.disabled = input.disabled = false;
        submit.textContent = label;
        if (r && r.ok) { close(true); return; }
        if (r && r.code === "CHOOSE_ACCOUNT") { showChoices(r.accounts); return; }
        if (fromWeb) { webError(r && r.code); return; }
        show(guide);
        error.textContent = t.errors[r && r.code] || t.errors.FAILED;
        input.focus();
      });
    }

    document.body.appendChild(dialog);
    dialog.showModal();
    var self = current = { focus: function () { (web.hidden ? input : webStart).focus(); }, done: done };
    show(web);
    // Nobody has connected here before, so there is nothing to read or to choose first.
    if (!status.local_accounts && !status.reconnect_reason && navigator.onLine !== false) startWeb();
    return done;
  }
  window.__fluxgateConnect = connect;
})();
