// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isWorkbenchSender } from "./folders";

var API_TOKEN_CHANNEL = "studio:api-token";
var NOT_A_ROUTE = /^\/(?:static[^/]*|api)(?:\/|$)/i;
function isAppRouteUrl(raw, appOrigin) {
  if (typeof raw !== "string" || !raw) return false;
  try {
    const expected = new URL(appOrigin);
    if (expected.protocol !== "http:" || expected.hostname !== "127.0.0.1" || !expected.port) return false;
    const u = new URL(raw);
    if (u.origin !== expected.origin || u.username || u.password) return false;
    let decoded = u.pathname;
    try {
      decoded = decodeURIComponent(u.pathname);
    } catch {
      return false;
    }
    return !NOT_A_ROUTE.test(u.pathname) && !NOT_A_ROUTE.test(decoded.replace(/\\/g, "/"));
  } catch {
    return false;
  }
}
function apiTokenForSender(event, ctx) {
  try {
    const appOrigin = ctx.getAppOrigin();
    if (!isAppRouteUrl(event.senderFrame?.url, appOrigin)) return "";
    if (isWorkbenchSender(event, ctx)) return ctx.token;
    for (const win of ctx.getChildWindows?.() ?? []) {
      if (win && isWorkbenchSender(event, { getWindow: () => win, getAppOrigin: () => appOrigin })) return ctx.token;
    }
    return "";
  } catch {
    return "";
  }
}
function isAllowedSubframeUrl(raw, appOrigin) {
  if (typeof raw !== "string" || !raw) return false;
  if (/^(?:about:blank|about:srcdoc)$/i.test(raw)) return true;
  let u;
  try {
    u = new URL(raw);
  } catch {
    return false;
  }
  if (u.protocol === "fluxgate-preview:" || u.protocol === "blob:" || u.protocol === "data:") return true;
  return isAppRouteUrl(raw, appOrigin);
}
function inPreview(frame) {
  for (let f = frame; f; f = f.parent) {
    if (/^about:srcdoc(?:[#?]|$)/i.test(f.url)) return true;
  }
  return false;
}
function preventPreviewNavigation(event) {
  const d = event;
  try {
    if (!inPreview(d.initiator) && (!inPreview(d.frame) || d.url === "about:srcdoc")) return false;
  } catch {
  }
  d.preventDefault();
  return true;
}
function guardAppWindowPopups(wc, openExternal) {
  wc.setWindowOpenHandler((details) => {
    try {
      const url = details?.url;
      if (typeof url === "string" && !wc.mainFrame.framesInSubtree?.some((f) => inPreview(f))) openExternal(url);
    } catch {
    }
    return { action: "deny" };
  });
}
function navArgs(first, rest) {
  const d = first;
  const url = typeof d?.url === "string" ? d.url : typeof rest[0] === "string" ? rest[0] : "";
  const isMainFrame = typeof d?.isMainFrame === "boolean" ? d.isMainFrame : rest[2] !== false;
  return { url, isMainFrame, prevent: () => {
    try {
      d.preventDefault();
    } catch {
    }
  } };
}
function guardAppWindowNavigation(wc, ctx) {
  const log = (m) => {
    try {
      ctx.log?.(m);
    } catch {
    }
  };
  const origin = () => {
    try {
      return ctx.getAppOrigin();
    } catch {
      return "";
    }
  };
  const external = (url) => {
    try {
      const u = new URL(url);
      if ((u.protocol === "https:" || u.protocol === "http:") && u.origin !== new URL(origin()).origin) ctx.openExternal(url);
    } catch {
    }
  };
  const onNavigate = (event, ...rest) => {
    if (preventPreviewNavigation(event)) return;
    const n = navArgs(event, rest);
    if (isAppRouteUrl(n.url, origin())) return;
    n.prevent();
    if (/^https?:/i.test(n.url)) {
      external(n.url);
      log(`app window: navigation refused (${safeOrigin(n.url)}${sameOrigin(n.url, origin()) ? ", not an app route" : ""})`);
    }
  };
  const onRedirect = (event, ...rest) => {
    if (preventPreviewNavigation(event)) return;
    const n = navArgs(event, rest);
    const ok = n.isMainFrame ? isAppRouteUrl(n.url, origin()) : isAllowedSubframeUrl(n.url, origin());
    if (ok) return;
    n.prevent();
    log(`app window: redirect refused (${n.isMainFrame ? "main frame" : "sub-frame"}, ${safeOrigin(n.url)})`);
  };
  const onFrameNavigate = (event, ...rest) => {
    if (preventPreviewNavigation(event)) return;
    const n = navArgs(event, rest);
    if (n.isMainFrame || isAllowedSubframeUrl(n.url, origin())) return;
    n.prevent();
    log(`app window: sub-frame navigation refused (${safeOrigin(n.url)})`);
  };
  wc.on("will-navigate", onNavigate);
  wc.on("will-redirect", onRedirect);
  wc.on("will-frame-navigate", onFrameNavigate);
  return () => {
    wc.removeListener("will-navigate", onNavigate);
    wc.removeListener("will-redirect", onRedirect);
    wc.removeListener("will-frame-navigate", onFrameNavigate);
  };
}
function safeOrigin(url) {
  try {
    return new URL(url).origin;
  } catch {
    return "invalid";
  }
}
function sameOrigin(url, appOrigin) {
  try {
    return new URL(url).origin === new URL(appOrigin).origin;
  } catch {
    return false;
  }
}

export { API_TOKEN_CHANNEL, NOT_A_ROUTE, apiTokenForSender, guardAppWindowNavigation, guardAppWindowPopups, inPreview, isAllowedSubframeUrl, isAppRouteUrl, navArgs, preventPreviewNavigation, safeOrigin, sameOrigin };
