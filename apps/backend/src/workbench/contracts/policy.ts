// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { PERMISSION_MODES } from "./permissions";

function isTrustedPolicySource(source) {
  return source === "machine-high" || source === "machine";
}
function parseSemver(version4) {
  let m = /^(\d+)\.(\d+)\.(\d+)/.exec(version4.trim());
  return m ? [parseInt(m[1], 10), parseInt(m[2], 10), parseInt(m[3], 10)] : null;
}
function compareSemver(a, b) {
  let pa2 = parseSemver(a), pb2 = parseSemver(b);
  if (!pa2 || !pb2) return null;
  for (let i = 0; i < 3; i++) {
    let diff2 = pa2[i] - pb2[i];
    if (diff2 !== 0) return diff2;
  }
  return 0;
}
function isVersionBlocked(bundledVersion, maximumVersion) {
  let cmp = compareSemver(bundledVersion, maximumVersion);
  return cmp === null ? !1 : cmp > 0;
}
function validateBool(value, key, warnings) {
  if (value != null) {
    if (typeof value != "boolean") {
      warnings.push(`policy key "${key}": expected boolean, got ${JSON.stringify(value)} \u2014 ignored`);
      return;
    }
    return value;
  }
}
function validateString(value, key, warnings, opts = {}) {
  if (value == null) return;
  if (typeof value != "string") {
    warnings.push(`policy key "${key}": expected string, got ${typeof value} \u2014 ignored`);
    return;
  }
  let trimmed = value.trim();
  if (opts.maxLen && trimmed.length > opts.maxLen) {
    warnings.push(`policy key "${key}": value too long (${trimmed.length} > ${opts.maxLen}) \u2014 ignored`);
    return;
  }
  return trimmed;
}
function validateStringArray(value, key, warnings) {
  if (value == null) return;
  if (!Array.isArray(value)) {
    warnings.push(`policy key "${key}": expected array, got ${typeof value} \u2014 ignored`);
    return;
  }
  let result2 = [];
  for (let [i, item] of value.entries())
    typeof item != "string" ? warnings.push(`policy key "${key}[${i}]": expected string, got ${typeof item} \u2014 skipped`) : result2.push(item);
  return result2;
}
function normalizeRemoteFolderEntry(value) {
  if (typeof value != "string") return null;
  let raw2 = value.trim();
  if (!raw2 || raw2.length > REMOTE_FOLDER_ENTRY_MAX || /[\u0000-\u001f\u007f\\]/.test(raw2)) return null;
  let prefix, rest2;
  if (raw2 === "~") return "~";
  if (raw2.startsWith("~/"))
    prefix = "~", rest2 = raw2.slice(1);
  else if (raw2.startsWith("/"))
    prefix = "", rest2 = raw2;
  else return null;
  let parts = rest2.split("/").filter((p) => p !== "");
  return parts.some((p) => p === "." || p === "..") ? null : parts.length === 0 ? prefix === "~" ? "~" : "/" : `${prefix}/${parts.join("/")}`;
}
function validateRemoteFolderArray(value, key, warnings) {
  let list = validateStringArray(value, key, warnings);
  if (list === void 0) return;
  let out2 = [];
  for (let [i, item] of list.entries()) {
    let norm3 = normalizeRemoteFolderEntry(item);
    norm3 === null ? warnings.push(`policy key "${key}[${i}]": expected ~, ~/path or an absolute remote path \u2014 skipped`) : out2.includes(norm3) || out2.push(norm3);
  }
  return out2;
}
function validatePermissionMode(value, key, warnings) {
  let str16 = validateString(value, key, warnings);
  if (str16) {
    if (!PERMISSION_MODES.includes(str16)) {
      warnings.push(`policy key "${key}": unknown permission mode "${str16}" \u2014 ignored`);
      return;
    }
    return str16;
  }
}
function validateMcpServer(value, path107, warnings) {
  if (typeof value != "object" || value === null || Array.isArray(value)) {
    warnings.push(`${path107}: expected object \u2014 skipped`);
    return;
  }
  let obj2 = value, name40 = validateString(obj2.name, `${path107}.name`, warnings);
  if (!name40) return;
  let type = validateString(obj2.type, `${path107}.type`, warnings);
  if (type !== "http" && type !== "sse" && type !== "stdio") {
    warnings.push(`${path107}.type: must be "http", "sse", or "stdio" \u2014 skipped`);
    return;
  }
  let server2 = { name: name40, type };
  if (type === "http" || type === "sse") {
    let url2 = validateString(obj2.url, `${path107}.url`, warnings);
    if (!url2) {
      warnings.push(`${path107}.url: required for type "${type}" \u2014 skipped`);
      return;
    }
    server2.url = url2;
  }
  if (type === "stdio") {
    let command = validateString(obj2.command, `${path107}.command`, warnings);
    if (!command) {
      warnings.push(`${path107}.command: required for type "stdio" \u2014 skipped`);
      return;
    }
    if (server2.command = command, Array.isArray(obj2.args) && (server2.args = obj2.args.filter((a) => typeof a == "string")), typeof obj2.env == "object" && obj2.env !== null) {
      let envObj = {};
      for (let [k2, v10] of Object.entries(obj2.env))
        typeof v10 == "string" && (envObj[k2] = v10);
      server2.env = envObj;
    }
  }
  if (typeof obj2.toolPolicy == "object" && obj2.toolPolicy !== null) {
    let tp2 = obj2.toolPolicy, disabled = Array.isArray(tp2.disabledTools) ? tp2.disabledTools.filter((t2) => typeof t2 == "string") : [];
    server2.toolPolicy = { disabledTools: disabled };
  }
  return server2;
}
function validateMcpServerArray(value, key, warnings) {
  if (value == null) return;
  if (!Array.isArray(value)) {
    warnings.push(`policy key "${key}": expected array \u2014 ignored`);
    return;
  }
  let result2 = [];
  for (let [i, item] of value.entries()) {
    let server2 = validateMcpServer(item, `${key}[${i}]`, warnings);
    server2 && result2.push(server2);
  }
  return result2;
}
function validateManagedPluginArray(value, key, warnings) {
  if (value == null) return;
  if (!Array.isArray(value)) {
    warnings.push(`policy key "${key}": expected array \u2014 ignored`);
    return;
  }
  let result2 = [];
  for (let [i, item] of value.entries()) {
    if (typeof item != "object" || item === null) {
      warnings.push(`${key}[${i}]: expected object \u2014 skipped`);
      continue;
    }
    let obj2 = item, id = validateString(obj2.id, `${key}[${i}].id`, warnings);
    if (!id) continue;
    let plugin = { id }, version4 = validateString(obj2.version, `${key}[${i}].version`, warnings);
    version4 && (plugin.version = version4), result2.push(plugin);
  }
  return result2;
}
let STRICT_TRUE, MACHINE_ONLY, PERMISSION_MODE_STRICTNESS, POLICY_KEYS, POLICY_KEY_LIST, AWARE_ONLY_KEYS, SOURCE_PRIORITY, REMOTE_FOLDER_ENTRY_MAX;

    STRICT_TRUE = { kind: "bool", strict: !0 }, MACHINE_ONLY = { kind: "machine-only" }, PERMISSION_MODE_STRICTNESS = ["plan", "dontAsk", "default", "acceptEdits", "auto", "bypassPermissions"];
    POLICY_KEYS = {
      // ── Permission modes (POLICY-02) ─────────────────────────────────────────
      "permissions.disableBypassPermissionsMode": {
        kind: "boolean",
        scope: "machine",
        direction: "restrict",
        lower: STRICT_TRUE,
        failClosed: !0,
        doc: "Remove Bypass from the permission mode menu (POLICY-02)"
      },
      "permissions.disableAutoMode": {
        kind: "boolean",
        scope: "machine",
        direction: "restrict",
        lower: STRICT_TRUE,
        failClosed: !0,
        doc: "Remove Auto from the permission mode menu (POLICY-02)"
      },
      "permissions.defaultMode": {
        kind: "permission-mode",
        scope: "machine",
        direction: "loosen",
        lower: { kind: "mode" },
        failClosed: "plan",
        doc: "Default permission mode for new sessions (POLICY-01)"
      },
      // ── Model restrictions (POLICY-07) ───────────────────────────────────────
      availableModels: {
        kind: "string-array",
        scope: "machine",
        direction: "restrict",
        lower: { kind: "narrow-list", requireTrusted: !1 },
        failClosed: [],
        doc: "If set, only these model ids are available to users (POLICY-07)"
      },
      // ── SSH credential policy (POLICY-04) ────────────────────────────────────
      disableSshSavedPasswords: {
        kind: "boolean",
        scope: "machine",
        direction: "restrict",
        lower: STRICT_TRUE,
        failClosed: !0,
        doc: "Prevent saving SSH passwords (POLICY-04)"
      },
      // ── MCP server policy (POLICY-05) ────────────────────────────────────────
      managedMcpServers: {
        kind: "mcp-server-array",
        scope: "machine",
        direction: "inject",
        lower: MACHINE_ONLY,
        doc: "Organization-mandated MCP servers; users cannot remove them (POLICY-05)"
      },
      // ── Hook and rule restrictions (POLICY-18) ───────────────────────────────
      allowManagedPermissionRulesOnly: {
        kind: "boolean",
        scope: "machine",
        direction: "restrict",
        lower: STRICT_TRUE,
        failClosed: !0,
        doc: "Only managed allow rules apply; user and project rules are ignored (POLICY-18)"
      },
      allowManagedHooksOnly: {
        kind: "boolean",
        scope: "machine",
        direction: "restrict",
        lower: STRICT_TRUE,
        failClosed: !0,
        doc: "Only managed hooks apply; user and project hooks are ignored (POLICY-18)"
      },
      sshHostAllowlist: { kind: "string-array", scope: "machine", direction: "restrict", lower: MACHINE_ONLY, failClosed: [], doc: "Allowed SSH destinations and jump hosts" },
      // W6-FOLLOWUPS (`foldersRestricted`): SSH sessions may open only these remote folders and folders
      // inside them, matched by the folder's real path on the remote machine (`~` = the login user's
      // home). Unset = no restriction; an empty list (or a malformed trusted value) = no remote folder.
      sshFolderAllowlist: {
        kind: "string-array",
        scope: "machine",
        direction: "restrict",
        lower: MACHINE_ONLY,
        failClosed: [],
        remoteFolders: !0,
        doc: "Remote folders (and their subfolders) SSH sessions may open; ~ is the remote home"
      },
      sshHostCommands: { kind: "ssh-entries", scope: "machine", direction: "inject", lower: MACHINE_ONLY, doc: "Provisioning commands supplied by an administrator" },
      sshConfigs: { kind: "ssh-entries", scope: "machine", direction: "inject", lower: MACHINE_ONLY, doc: "SSH connections supplied by an administrator" },
      strictPluginOnlyCustomization: {
        kind: "boolean-or-string-array",
        scope: "machine",
        direction: "restrict",
        lower: STRICT_TRUE,
        failClosed: !0,
        doc: "Allow customization only through installed plugins (POLICY-18)"
      },
      disableAllHooks: {
        kind: "boolean",
        scope: "machine",
        direction: "restrict",
        lower: STRICT_TRUE,
        failClosed: !0,
        doc: "Disable all hooks regardless of source (POLICY-18)"
      },
      // ── Browser restrictions (BROWSER-12, BROWSER-13, BROWSER-14) ───────────
      // An empty allow list means "no host is allowed by policy"; "*" in a list matches any host.
      browserAllowList: {
        kind: "string-array",
        scope: "machine",
        direction: "loosen",
        lower: { kind: "narrow-list", requireTrusted: !0 },
        failClosed: [],
        doc: "Hostname patterns that are always allowed in the external browser (BROWSER-12)"
      },
      browserBlockList: {
        kind: "string-array",
        scope: "machine",
        direction: "restrict",
        lower: { kind: "append-list" },
        failClosed: ["*"],
        doc: "Hostname patterns that are always blocked in the external browser (BROWSER-12)"
      },
      browserExternalPageTools: {
        kind: "string",
        scope: "machine",
        direction: "loosen",
        lower: { kind: "enum", order: ["disabled", "allowed"] },
        failClosed: "disabled",
        enumValues: ["disabled", "allowed"],
        doc: '"disabled" prevents the model from using read/write tools on external pages (BROWSER-13)'
      },
      disableBrowserExternalNavigation: {
        kind: "boolean",
        scope: "machine",
        direction: "restrict",
        lower: STRICT_TRUE,
        failClosed: !0,
        doc: "Block all external navigation for both user and model (BROWSER-14)"
      },
      // ── Preview scripts (PREVIEW-06, PREVIEW-07) ─────────────────────────────
      disableRemotePreviewScripts: {
        kind: "boolean",
        scope: "machine",
        direction: "restrict",
        lower: STRICT_TRUE,
        failClosed: !0,
        doc: "Prevent remote preview panels from running scripts (PREVIEW-06)"
      },
      // ── Plugin / sideload restrictions (EXT-14) ──────────────────────────────
      disableSideload: {
        kind: "boolean",
        scope: "machine",
        direction: "restrict",
        lower: STRICT_TRUE,
        failClosed: !0,
        doc: "Prevent users from side-loading unlisted plugins (EXT-14)"
      },
      managedPlugins: {
        kind: "managed-plugin-array",
        scope: "machine",
        direction: "inject",
        lower: MACHINE_ONLY,
        doc: "Organization-managed plugins installed at a fixed version (EXT-14)"
      },
      // ── Local session restriction (ENV-15) ───────────────────────────────────
      disableDesktopLocalSessions: {
        kind: "boolean",
        scope: "machine",
        direction: "restrict",
        lower: STRICT_TRUE,
        failClosed: !0,
        doc: "Disable local (non-SSH) coding sessions on this device (ENV-15)"
      },
      // ── Version cap (ERR-05) ─────────────────────────────────────────────────
      // A malformed ceiling fails closed to 0.0.0, i.e. every engine version is blocked until the
      // administrator fixes the value (the provider explains this in the error).
      requiredMaximumVersion: {
        kind: "string",
        scope: "machine",
        direction: "restrict",
        lower: { kind: "semver-ceiling" },
        failClosed: "0.0.0",
        semver: !0,
        doc: "Semver ceiling; if the bundled engine is newer, startup is blocked (ERR-05)"
      },
      // ── OTel (POLICY-16) ─────────────────────────────────────────────────────
      // Policy can force export off from any level; turning it on (and the endpoint) is trusted only.
      otelEnabled: {
        kind: "boolean",
        scope: "machine",
        direction: "loosen",
        lower: { kind: "bool", strict: !1 },
        failClosed: !1,
        doc: "Enable OpenTelemetry export (default: false, POLICY-16)"
      },
      otelEndpoint: {
        kind: "string",
        scope: "machine",
        direction: "inject",
        lower: MACHINE_ONLY,
        doc: "OTel collector endpoint (requires otelEnabled, POLICY-16)"
      },
      // ── Device-level feature policy (POLICY-11) ──────────────────────────────
      disableDesktopCodeMode: {
        kind: "boolean",
        scope: "machine",
        direction: "restrict",
        lower: STRICT_TRUE,
        failClosed: !0,
        doc: "Disable the coding mode entry point on this device (POLICY-11)"
      },
      // ── Aware-only CLI keys (POLICY-08) ──────────────────────────────────────
      // These keys are recognized and stored but have no effect in the desktop app. They are shown
      // in diagnostics as organization settings, so they are accepted from trusted sources only.
      awaySummaryEnabled: {
        kind: "boolean",
        scope: "machine",
        direction: "inject",
        lower: MACHINE_ONLY,
        doc: "Aware-only: Claude Code CLI away-summary; no effect in desktop (POLICY-08)"
      },
      bashEditDiffEnabled: {
        kind: "boolean",
        scope: "machine",
        direction: "inject",
        lower: MACHINE_ONLY,
        doc: "Aware-only: CLI bash edit diff; no effect in desktop (POLICY-08)"
      },
      companyAnnouncements: {
        kind: "string",
        scope: "machine",
        direction: "inject",
        lower: MACHINE_ONLY,
        doc: "Aware-only: CLI company announcements; no effect in desktop (POLICY-08)"
      },
      pluginTrustMessage: {
        kind: "string",
        scope: "machine",
        direction: "inject",
        lower: MACHINE_ONLY,
        doc: "Aware-only: CLI plugin trust message; no effect in desktop (POLICY-08)"
      },
      prUrlTemplate: {
        kind: "string",
        scope: "machine",
        direction: "inject",
        lower: MACHINE_ONLY,
        doc: "Aware-only: CLI PR URL template; desktop always uses the real URL (POLICY-08)"
      },
      // ── Aware-only file/worktree CLI keys (POLICY-09) ────────────────────────
      fileSuggestion: {
        kind: "boolean",
        scope: "machine",
        direction: "inject",
        lower: MACHINE_ONLY,
        doc: "Aware-only: CLI file suggestion commands; desktop does not execute them (POLICY-09)"
      },
      respectGitignore: {
        kind: "boolean",
        scope: "machine",
        direction: "inject",
        lower: MACHINE_ONLY,
        doc: "Aware-only: CLI git ignore flag; desktop file panel handles this independently (POLICY-09)"
      }
    }, POLICY_KEY_LIST = Object.keys(POLICY_KEYS), AWARE_ONLY_KEYS = /* @__PURE__ */ new Set([
      "awaySummaryEnabled",
      "bashEditDiffEnabled",
      "companyAnnouncements",
      "pluginTrustMessage",
      "prUrlTemplate",
      "fileSuggestion",
      "respectGitignore"
    ]), SOURCE_PRIORITY = ["machine-high", "machine", "user", "project"];
    REMOTE_FOLDER_ENTRY_MAX = 4096;

export { AWARE_ONLY_KEYS, MACHINE_ONLY, PERMISSION_MODE_STRICTNESS, POLICY_KEYS, POLICY_KEY_LIST, REMOTE_FOLDER_ENTRY_MAX, SOURCE_PRIORITY, STRICT_TRUE, compareSemver, isTrustedPolicySource, isVersionBlocked, normalizeRemoteFolderEntry, parseSemver, validateBool, validateManagedPluginArray, validateMcpServer, validateMcpServerArray, validatePermissionMode, validateRemoteFolderArray, validateString, validateStringArray };
