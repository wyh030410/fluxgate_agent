// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function previewCsp(scripts) {
  return [
    "default-src 'none'",
    scripts ? "script-src 'unsafe-inline'" : "script-src 'none'",
    "style-src 'unsafe-inline'",
    "img-src data: blob:",
    "font-src data:",
    "media-src data: blob:",
    "connect-src 'none'",
    "frame-src 'none'",
    "worker-src 'none'",
    "object-src 'none'",
    "form-action 'none'",
    "base-uri 'none'"
  ].join("; ");
}
function escapeAttr(v10) {
  return v10.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function startTagRe(name40) {
  return new RegExp(`<${name40}(?=[\\s/>])(?:[^>"']|"[^"]*"|'[^']*')*>?`, "gi");
}
function buildRestrictedPreview(input2) {
  let scripts = input2.scriptsAllowed === !0, csp = previewCsp(scripts), meta3 = `<meta http-equiv="Content-Security-Policy" content="${escapeAttr(csp)}"><meta name="referrer" content="no-referrer">`, body6 = input2.content.replace(META_TAG, (tag) => HTTP_EQUIV_ATTR.test(tag) ? "" : tag).replace(BASE_TAG, "");
  return {
    html: `<!doctype html><html><head>${meta3}</head>${body6}</html>`,
    csp,
    sandbox: scripts ? "allow-scripts" : "",
    notice: scripts ? "no_network" : "no_scripts_no_network",
    noticeEveryOpen: !0,
    export: { available: input2.exportable !== !1, warning: "export_runs_scripts_and_network" },
    sourcePath: input2.path,
    truncated: input2.truncated === !0
  };
}
function isHtmlPath(p) {
  return /\.(html?|xhtml)$/i.test(p);
}
let META_TAG, BASE_TAG, HTTP_EQUIV_ATTR;

    META_TAG = startTagRe("meta"), BASE_TAG = startTagRe("base"), HTTP_EQUIV_ATTR = /[\s/"']http-equiv\s*(?:=|[\s/>]|$)/i;

export { BASE_TAG, HTTP_EQUIV_ATTR, META_TAG, buildRestrictedPreview, escapeAttr, isHtmlPath, previewCsp, startTagRe };
