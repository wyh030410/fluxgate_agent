// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../../errors";


function __export(target, all) {
  for (const name in all) Object.defineProperty(target, name, { enumerable: true, get: all[name] });
}
var remote_diag_exports = {};
__export(remote_diag_exports, {
  PROXY_VAR_NAMES: () => PROXY_VAR_NAMES,
  REMOTE_DIAG_COMMAND: () => REMOTE_DIAG_COMMAND,
  looksLikeSecret: () => looksLikeSecret,
  maskProxyValue: () => maskProxyValue,
  parseRemoteProxyVars: () => parseRemoteProxyVars,
  remoteProxyDiagScript: () => remoteProxyDiagScript
});
function looksLikeSecret(value) {
  return SECRET_PATTERNS2.some((r) => r.test(value));
}
function remoteProxyDiagScript(varNames = PROXY_VAR_NAMES) {
  let allowed = new Set(PROXY_VAR_NAMES);
  for (let name40 of varNames)
    if (typeof name40 != "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(name40) || !allowed.has(name40))
      throw new WorkbenchError("INVALID_COMMAND", "unknown proxy variable name", { hint: "ssh_diag_var_invalid" });
  return `#!/bin/sh
# FLUXGATE_SSH_DIAG: proxy variable diagnostic (W6-SSH-NETWORK SSH-08)
# Output: VAR=source:has_secret for each var that is set. No values are printed.
set -e
${varNames.map((name40) => `
_v='${name40}'
if printenv "$_v" >/dev/null 2>&1; then
  _val=$(printenv "$_v")
  _src=shell
  if [ -f /proc/1/environ ] && tr '\\0' '\\n' </proc/1/environ 2>/dev/null | grep -q "^$_v="; then
    _src=service
  elif grep -qr "^$_v=" /etc/environment /etc/profile.d /etc/bash.bashrc /etc/zshrc /etc/profile 2>/dev/null; then
    _src=profile
  fi
  if printf '%s\\n' "$_val" | grep -qE ':[^@]+@|^[A-Za-z0-9+/]{30,}={0,2}$|Bearer |token=|token:'; then
    _secret=1
  else
    _secret=0
  fi
  echo "$_v=$_src:$_secret"
fi`).join(`
`)}
echo "FLUXGATE_SSH_DIAG_DONE"
`;
}
function parseRemoteProxyVars(rawOutput) {
  let lines = rawOutput.split(/\r?\n/).map((l2) => l2.trim()).filter(Boolean), vars = [];
  for (let line of lines) {
    if (line === "FLUXGATE_SSH_DIAG_DONE") break;
    let eq2 = line.indexOf("=");
    if (eq2 === -1) continue;
    let name40 = line.slice(0, eq2), rest2 = line.slice(eq2 + 1), colon = rest2.indexOf(":");
    if (colon === -1) continue;
    let sourceRaw = rest2.slice(0, colon), hasSecretRaw = rest2.slice(colon + 1), source = ["shell", "profile", "service", "unknown"].includes(sourceRaw) ? sourceRaw : "unknown";
    vars.push({
      name: name40,
      source,
      overridden: !1,
      // set below
      hasSecret: hasSecretRaw === "1"
    });
  }
  let seen = /* @__PURE__ */ new Map();
  for (let i = 0; i < vars.length; i++) {
    let key = vars[i].name.toLowerCase();
    seen.has(key) && (vars[seen.get(key)].overridden = !0), seen.set(key, i);
  }
  let done = lines.includes("FLUXGATE_SSH_DIAG_DONE");
  return {
    vars,
    rawLines: lines.filter((l2) => l2 !== "FLUXGATE_SSH_DIAG_DONE"),
    requiresRestart: vars.length > 0 && !done ? !1 : vars.some((v10) => v10.source === "service")
  };
}
function maskProxyValue(value) {
  if (!value) return value;
  try {
    let u2 = new URL(value);
    if (u2.username || u2.password)
      return u2.username = "***", u2.password = "***", u2.toString();
  } catch {
  }
  return looksLikeSecret(value) ? value.slice(0, 4) + "\u2026" + value.slice(-2) : value;
}
let REMOTE_DIAG_COMMAND, PROXY_VAR_NAMES, SECRET_PATTERNS2;

    REMOTE_DIAG_COMMAND = "/bin/sh -s", PROXY_VAR_NAMES = [
      "HTTPS_PROXY",
      "https_proxy",
      "HTTP_PROXY",
      "http_proxy",
      "NO_PROXY",
      "no_proxy",
      "NODE_EXTRA_CA_CERTS",
      "SSL_CERT_FILE"
      // shown but marked as "not approved for this route" (SSH-07)
    ], SECRET_PATTERNS2 = [
      /:[^@]+@/,
      // userinfo in URL
      /^[A-Za-z0-9+/]{30,}={0,2}$/,
      // base64-ish token
      /Bearer\s+/i,
      /token[=:]/i
    ];

export { PROXY_VAR_NAMES, REMOTE_DIAG_COMMAND, SECRET_PATTERNS2, looksLikeSecret, maskProxyValue, parseRemoteProxyVars, remoteProxyDiagScript, remote_diag_exports };
