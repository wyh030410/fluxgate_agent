// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import path57 from "node:path";
import { fileURLToPath as fileURLToPath8 } from "node:url";
function isLoopbackHostname(hostname3) {
  let h = hostname3.toLowerCase().replace(/\.$/, "");
  return h === "localhost" || h.endsWith(".localhost") || h === "[::1]" || h === "[::]" || h === "0.0.0.0" || /^\[::ffff:7f[0-9a-f]{2}:[0-9a-f]{1,4}\]$/.test(h) || /^\[::ffff:127\.\d+\.\d+\.\d+\]$/.test(h) ? !0 : /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h);
}
/** A server the user builds something on: this computer, an address in the home network, or a ".test" name. An intranet name can be a real shop. */
function isOwnNetwork(raw2) {
  let host;
  try {
    host = new URL(raw2).hostname.toLowerCase().replace(/\.$/, "");
  } catch {
    return !1;
  }
  return isLoopbackHostname(host) || /^(?:10\.\d+|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d+\.\d+$/.test(host) || /\.test$/.test(host);
}
function siteKeyOf2(raw2) {
  let u2;
  try {
    u2 = new URL(raw2);
  } catch {
    return null;
  }
  if (u2.protocol !== "http:" && u2.protocol !== "https:") return null;
  let host = u2.hostname.toLowerCase().replace(/\.$/, "").replace(/^www\./, "");
  return host && host.length <= MAX_SITE ? host : null;
}
function isSiteKey(value) {
  return typeof value != "string" || value.length === 0 || value.length > MAX_SITE || value !== value.toLowerCase() || value.startsWith("www.") ? !1 : siteKeyOf2(`https://${value}/`) === value;
}
function isInside(child, root2) {
  let norm3 = (p) => {
    let resolved = path57.resolve(p);
    return process.platform === "win32" ? resolved.toLowerCase() : resolved;
  }, c10 = norm3(child), r = norm3(root2).replace(/[\\/]+$/, "");
  return c10 === r || c10.startsWith(r + path57.sep);
}
function classifyBrowserTarget(raw2, opts = {}) {
  if (typeof raw2 != "string" || !raw2 || raw2.length > MAX_URL || /[\u0000-\u001f\u007f]/.test(raw2)) return { kind: "refused", reason: "invalid" };
  if (raw2 === "about:blank") return { kind: "local", reason: "blank", url: raw2 };
  let u2;
  try {
    u2 = new URL(raw2);
  } catch {
    return { kind: "refused", reason: "invalid" };
  }
  if (u2.protocol === "file:") {
    let file4;
    try {
      file4 = fileURLToPath8(u2);
    } catch {
      return { kind: "refused", reason: "invalid" };
    }
    return (opts.projectRoots ?? []).some((root2) => root2 && isInside(file4, root2)) ? { kind: "local", reason: "project_file", url: u2.href } : { kind: "refused", reason: "file_outside_project" };
  }
  if (u2.protocol !== "http:" && u2.protocol !== "https:") return { kind: "refused", reason: "scheme" };
  if (u2.username || u2.password) return { kind: "refused", reason: "credentials" };
  if (isLoopbackHostname(u2.hostname)) {
    let port3 = u2.port || (u2.protocol === "https:" ? "443" : "80");
    return (opts.hostOwnedPorts ?? []).includes(port3) ? { kind: "refused", reason: "host_owned" } : { kind: "local", reason: "loopback", url: u2.href };
  }
  let site = siteKeyOf2(u2.href);
  return site ? { kind: "external", site, url: u2.href } : { kind: "refused", reason: "invalid" };
}
function baseActionName(raw2) {
  let name40 = raw2.toLowerCase().trim(), mcp3 = /^mcp__[^_]+(?:_[^_]+)*?__(.+)$/.exec(name40);
  return mcp3 && (name40 = mcp3[1]), name40.replace(/^(?:preview|browser|page|web|tab)_/, "").replace(/[\s-]+/g, "_");
}
function classifyBrowserAction(toolName, input2) {
  let inner = typeof input2?.action == "string" ? input2.action : null, name40 = baseActionName(inner ?? toolName);
  if (NAVIGATE.has(name40)) return { kind: "navigate", gesture: null, name: name40 };
  if (READ.has(name40)) return { kind: "read", gesture: null, name: name40 };
  let gesture = WRITE_GESTURE[name40] ?? "other";
  return gesture === "key" && typeof input2?.text == "string" && !/^(?:enter|return|kp_enter)$/i.test(input2.text.trim()) && (gesture = "type"), { kind: "write", gesture, name: name40 };
}
function denyMessage(reason, site, takeover) {
  let where2 = site ? ` on ${site}` : "";
  switch (reason) {
    case "disabled":
      return "Browser tools are turned off in Settings. Ask the user to turn them on; do not try other ways to browse.";
    case "sensitive_action":
      return `This step${where2} involves ${TAKEOVER_TEXT[takeover ?? "purchase"]}. That always needs the user: ask them to do it themselves in the Browser pane, then continue.`;
    case "classifier_blocked":
      return `The safety check blocked this action${where2}. Do not retry it; explain to the user what you wanted to do.`;
    case "host_owned":
      return "This address belongs to the app itself and cannot be opened in the Browser pane.";
    case "file_outside_project":
      return "Only files inside the session's project folders can be opened in the Browser pane.";
    case "credentials":
      return "Addresses with a user name or password are not allowed.";
    case "scheme":
      return "Only http, https and project files can be opened in the Browser pane.";
    default:
      return "This address is not valid.";
  }
}
function deny(reason, site, takeover) {
  return { verdict: "deny", reason, site, message: denyMessage(reason, site, takeover), ...takeover ? { takeover } : {} };
}
function decideBrowserCall(f) {
  if (!f.browserEnabled) return deny("disabled", null);
  let t2 = f.target;
  if (t2.kind === "refused") return deny(t2.reason, null);
  if (t2.kind === "local") return { verdict: "allow", reason: "local", site: null };
  if (f.action === "write") {
    if (f.sensitive) return deny("sensitive_action", t2.site, f.sensitive.kind);
    let c10 = f.classifier ?? { state: "unavailable" };
    // Nothing reviews the action here, so the user does: every single one, whatever was approved before. Only a session the
    // user set to bypass goes on without. What needs the user in person (`sensitive`) stays refused there.
    if (c10.state === "unavailable" && f.permissionMode === "bypassPermissions") return { verdict: "allow", reason: "mode", site: t2.site };
    if (c10.state === "unavailable") return { verdict: "ask", reason: "external_write", site: t2.site, url: t2.url };
    if (c10.state === "blocked")
      return c10.fallback ? { verdict: "ask", reason: "classifier_fallback", site: t2.site, url: t2.url } : deny("classifier_blocked", t2.site);
  }
  return SITE_CHECK_EXEMPT_MODES.includes(f.permissionMode) ? { verdict: "allow", reason: "mode", site: t2.site } : f.siteApproved ? { verdict: "allow", reason: "approved", site: t2.site } : { verdict: "ask", reason: "unapproved_site", site: t2.site, url: t2.url };
}
let SITE_CHECK_EXEMPT_MODES, MAX_URL, MAX_SITE, NAVIGATE, READ, WRITE_GESTURE, TAKEOVER_TEXT;

    SITE_CHECK_EXEMPT_MODES = ["auto", "bypassPermissions"], MAX_URL = 8192, MAX_SITE = 253;
    NAVIGATE = /* @__PURE__ */ new Set(["navigate", "open", "goto", "go_to", "open_url", "go_back", "back", "go_forward", "forward", "reload", "refresh", "new_tab", "tabs_create", "open_tab"]), READ = /* @__PURE__ */ new Set([
      "screenshot",
      "snapshot",
      "read_page",
      "get_page_text",
      "page_text",
      "get_text",
      "text",
      "find",
      "query",
      "inspect",
      "inspect_dom",
      "dom",
      "list_tabs",
      "tabs",
      "tabs_context",
      "console",
      "logs",
      "read_console_messages",
      "read_network_requests",
      "network",
      "zoom",
      "hover",
      "scroll",
      "scroll_to",
      "wait",
      "resize",
      "resize_window",
      "get_url",
      "url",
      "title",
      "accessibility",
      "a11y"
    ]), WRITE_GESTURE = {
      click: "click",
      left_click: "click",
      right_click: "click",
      double_click: "click",
      triple_click: "click",
      middle_click: "click",
      tap: "click",
      type: "type",
      fill: "type",
      form_input: "type",
      input: "type",
      set_value: "type",
      clear: "type",
      key: "key",
      press: "key",
      press_key: "key",
      keyboard: "key",
      select: "select",
      select_option: "select",
      check: "click",
      uncheck: "click",
      submit: "submit",
      drag: "drag",
      left_click_drag: "drag",
      drop: "drag",
      upload: "other",
      upload_file: "other",
      file_upload: "other",
      upload_image: "other",
      javascript: "other",
      javascript_tool: "other",
      eval: "other",
      evaluate: "other",
      execute: "other",
      run_script: "other"
    };
    TAKEOVER_TEXT = {
      purchase: "buying something or moving money",
      payment_details: "entering payment details",
      account_creation: "creating an account",
      captcha: "solving a CAPTCHA"
    };

export { MAX_SITE, MAX_URL, NAVIGATE, READ, SITE_CHECK_EXEMPT_MODES, TAKEOVER_TEXT, WRITE_GESTURE, baseActionName, classifyBrowserAction, classifyBrowserTarget, decideBrowserCall, deny, denyMessage, isInside, isLoopbackHostname, isOwnNetwork, isSiteKey, siteKeyOf2 };
