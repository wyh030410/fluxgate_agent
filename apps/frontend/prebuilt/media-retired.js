/* Fluxgate Agent: image/video media creation is retired (see tools/media-retire/patch-frontend.mjs).
 * Loaded by every HTML shell before the app bundle. It
 *  1. drops stored hand-offs that would auto-send an image/video request (old sessionStorage),
 *  2. sends routes that only exist for media creation to the home page (deep links and in-app),
 *  3. hides buttons whose only job is to start image/video generation.
 * The backend refuses those requests anyway (HTTP 410 MEDIA_CREATION_DISABLED); this keeps the UI
 * from offering them. Existing media (quick sessions, director projects, storyboards) stays viewable. */
(function () {
  "use strict";
  var w = window;
  var api = (w.__fluxgateMediaRetired = w.__fluxgateMediaRetired || {});
  var HOME = "/";
  var RETIRED_ROUTES = [/^\/dev\/media-chat(?:\/|$)/];
  var MEDIA_LABELS = [
    "生成图片", "生成视频", "批量生成视频", "用这张图生成视频", "用这段话生图", "全部重新生成", "生成多版本",
    "Generate image", "Generate video", "Batch generate videos", "Make a video from this image", "Make a video", "Use as image prompt", "Regenerate all"
  ];

  function isRetiredPath(p) {
    var path = String(p || "").split("?")[0].split("#")[0];
    for (var i = 0; i < RETIRED_ROUTES.length; i++) if (RETIRED_ROUTES[i].test(path)) return true;
    return false;
  }
  api.isRetiredPath = isRetiredPath;

  function isTextMode(mode) {
    return mode === undefined || mode === null || mode === "" || mode === "text";
  }

  // 1. Stored hand-offs from the home composer / "use this image" actions of an older version.
  function sanitizeStorage(store) {
    if (!store) return;
    try {
      var pending = store.getItem("quick:pending");
      if (pending) {
        var p = null;
        try { p = JSON.parse(pending); } catch (e) { p = null; }
        // An image/video request waiting to be auto-sent (/quick/:id?send=1) is dropped, never sent.
        if (!p || typeof p !== "object" || !isTextMode(p.mode)) store.removeItem("quick:pending");
      }
    } catch (e) { /* storage blocked */ }
    try {
      var prefill = store.getItem("quick:prefill");
      if (prefill) {
        var f = null;
        try { f = JSON.parse(prefill); } catch (e) { f = null; }
        if (!f || typeof f !== "object") store.removeItem("quick:prefill");
        else if (!isTextMode(f.mode)) {
          // Keep the user's text and images as a text-chat draft; only the media mode goes.
          f.mode = "text";
          store.setItem("quick:prefill", JSON.stringify(f));
        }
      }
    } catch (e) { /* storage blocked */ }
  }
  api.sanitizeStorage = sanitizeStorage;
  try { sanitizeStorage(w.sessionStorage); } catch (e) { /* ignore */ }

  // 2a. Deep link / reload straight into a retired route: rewrite the URL before the router reads it.
  try {
    if (isRetiredPath(w.location.pathname)) w.history.replaceState(w.history.state, "", HOME);
  } catch (e) { /* ignore */ }

  // 2b. In-app navigation: add a guard to the Vue router once the app is mounted.
  function installRouterGuard() {
    var el = document.getElementById("__nuxt");
    var app = el && el.__vue_app__;
    var router = app && app.config && app.config.globalProperties && app.config.globalProperties.$router;
    if (!router || typeof router.beforeEach !== "function") return false;
    if (router.__fluxgateMediaRetired) return true;
    router.__fluxgateMediaRetired = true;
    router.beforeEach(function (to) {
      return to && isRetiredPath(to.path) ? { path: HOME, replace: true } : true;
    });
    try {
      var cur = router.currentRoute && router.currentRoute.value;
      if (cur && isRetiredPath(cur.path)) router.replace(HOME);
    } catch (e) { /* ignore */ }
    return true;
  }
  var tries = 0;
  (function waitForRouter() {
    try { if (installRouterGuard()) return; } catch (e) { /* ignore */ }
    if (++tries < 600) setTimeout(waitForRouter, 50);
  })();

  // 3. Buttons that only start image/video generation (those without a data-testid hook).
  function hideMediaButtons(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var nodes = scope.querySelectorAll('button, [role="menuitem"]');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.hasAttribute("data-media-retired")) continue;
      var label = (n.textContent || "").replace(/\s+/g, " ").trim();
      if (label && MEDIA_LABELS.indexOf(label) !== -1) n.setAttribute("data-media-retired", "");
    }
  }
  api.hideMediaButtons = hideMediaButtons;
  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    (w.requestAnimationFrame || setTimeout)(function () {
      scheduled = false;
      try { hideMediaButtons(document); } catch (e) { /* ignore */ }
    });
  }
  function startObserver() {
    try {
      new MutationObserver(schedule).observe(document.body || document.documentElement, { childList: true, subtree: true, characterData: true });
      schedule();
    } catch (e) { /* ignore */ }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startObserver);
  else startObserver();
})();
