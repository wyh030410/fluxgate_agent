// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function registerVoicePermissions(ses, origin, trusted) {
  const allowed = (wc, permission, url, mainFrame, mediaTypes) => {
    if (!wc || permission !== "media" || !mainFrame || !trusted(wc) || !mediaTypes?.length || mediaTypes.some((t) => t !== "audio")) return false;
    try {
      return new URL(url).origin === origin() && new URL(wc.mainFrame.url).origin === origin();
    } catch {
      return false;
    }
  };
  ses.setPermissionRequestHandler((wc, permission, callback, details) => {
    callback(allowed(wc, permission, details.requestingUrl, details.isMainFrame, "mediaTypes" in details ? details.mediaTypes : []));
  });
  ses.setPermissionCheckHandler((wc, permission, requestingOrigin, details) => {
    return allowed(wc, permission, requestingOrigin, details.isMainFrame === true, details.mediaType === "audio" ? ["audio"] : []);
  });
  return () => {
    ses.setPermissionRequestHandler(null);
    ses.setPermissionCheckHandler(null);
  };
}

export { registerVoicePermissions };
