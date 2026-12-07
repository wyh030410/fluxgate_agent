// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../errors";
import { side } from "../runtime";

function sshHint(code) {
  return `ssh_${code.toLowerCase()}`;
}
function isSshFailure(err) {
  return err instanceof SshFailure;
}
function stderrDetail(stderr, maxLines = 6) {
  let lines = stderr.split(/\r?\n/).map((l2) => l2.trimEnd()).filter(Boolean);
  return lines.length ? lines.slice(-maxLines).join(`
`).replace(/((?:password|passphrase|token|secret)\s*[:=]\s*)\S+/gi, "$1***").slice(0, 2e3) : null;
}
let info, SSH_ERRORS, SSH_ERROR_CODES, SshFailure;

    info = (side2, workbench2, actions, retryable = !1, autoRetry = !1) => ({ side: side2, retryable, autoRetry, actions, workbench: workbench2 }), SSH_ERRORS = {
      // ── host keys (ERR-09, ERR-10, ERR-11, SSH-05, SSH-57) ──────────────────────────
      /** ssh refused a key it does not know without asking (strict checking, no prompt possible). */
      HOST_KEY_UNKNOWN: info("network", "FORBIDDEN", ["review_key", "copy_command", "view_details", "cancel"]),
      /** The saved key differs from the presented one (machine rebuilt, or interception). */
      HOST_KEY_CHANGED: info("network", "FORBIDDEN", ["review_key", "copy_command", "view_details", "cancel"]),
      /** ssh refused the key but we could not get the new key to show ("Couldn't show the new key"). */
      HOST_KEY_UNVERIFIABLE: info("network", "FORBIDDEN", ["copy_command", "view_details", "cancel"]),
      /** The user answered Cancel to a host-key question; nothing was written (SSH-05). */
      HOST_KEY_REJECTED: info("network", "FORBIDDEN", ["retry", "cancel"]),
      /** UserKnownHostsFile is /dev/null or none: nothing would record keys (SSH-57); set ~/.ssh/known_hosts. */
      KNOWN_HOSTS_DISABLED: info("local", "FORBIDDEN", ["fix_known_hosts_setting", "copy_command", "view_details"]),
      /** Windows without a usable Microsoft OpenSSH client (ERR-11; not reported as "key changed"). */
      OPENSSH_CLIENT_MISSING: info("local", "CAPABILITY_UNAVAILABLE", ["install_openssh", "retry", "view_details"]),
      // ── after login (ERR-12 – ERR-17) ───────────────────────────────────────────────
      SFTP_UNAVAILABLE: info("remote", "ENGINE_START_FAILED", ["copy_command", "view_details", "retry"]),
      SFTP_NOT_STARTED: info("remote", "ENGINE_START_FAILED", ["copy_command", "view_details", "retry"]),
      SESSION_LIMIT: info("remote", "ENGINE_START_FAILED", ["switch_openssh", "contact_admin", "view_details"]),
      ENOSPC: info("remote", "WORKSPACE_IO_ERROR", ["free_remote_space", "retry", "view_details"], !0),
      EDQUOT: info("remote", "WORKSPACE_IO_ERROR", ["free_remote_space", "retry", "view_details"], !0),
      CLI_UNRESPONSIVE: info("remote", "ENGINE_START_FAILED", ["retry_later", "copy_command", "view_details"], !0),
      SERVER_NOT_RUNNABLE: info("remote", "ENGINE_START_FAILED", ["contact_admin", "view_details"]),
      SETUP_DIR_NOEXEC: info("remote", "ENGINE_START_FAILED", ["contact_admin", "view_details"]),
      DOWNLOAD_BUSY: info("network", "UPSTREAM_OVERLOADED", ["retry_later", "view_details"], !0, !0),
      // ── preflight (SSH-03) ─────────────────────────────────────────────────────────
      UNSUPPORTED_ARCH: info("remote", "CAPABILITY_UNAVAILABLE", ["view_details"]),
      UNSUPPORTED_OS: info("remote", "CAPABILITY_UNAVAILABLE", ["view_details"]),
      LIBC_UNSUPPORTED: info("remote", "CAPABILITY_UNAVAILABLE", ["view_details", "contact_admin"]),
      SHELL_BROKEN: info("remote", "ENGINE_START_FAILED", ["contact_admin", "copy_command", "view_details"]),
      // ── engine integrity (SSH-02) ─────────────────────────────────────────────────
      ENGINE_CHECKSUM_MISMATCH: info("network", "ENGINE_START_FAILED", ["retry", "view_details"]),
      /** The pinned manifest has no checksum for this platform: we refuse to install (fail closed). */
      ENGINE_NOT_PINNED: info("local", "CAPABILITY_UNAVAILABLE", ["view_details"]),
      ENGINE_DOWNLOAD_FAILED: info("network", "NETWORK_ERROR", ["retry", "view_details"], !0),
      // ── connecting (SSH-09 – SSH-12, SSH-17, SSH-68) ──────────────────────────────
      CONNECT_TIMEOUT: info("network", "NETWORK_ERROR", ["retry", "edit_connection", "view_details"], !0),
      /** ServerAliveInterval × CountMax (45 s) without a byte from the server during login (SSH-17). */
      LOGIN_SILENT_TIMEOUT: info("network", "NETWORK_ERROR", ["retry", "view_details"], !0),
      AUTH_FAILED: info("remote", "AUTH_INVALID", ["edit_connection", "retry", "view_details"]),
      CONNECTION_REFUSED: info("network", "NETWORK_ERROR", ["retry", "edit_connection", "view_details"], !0),
      HOST_UNRESOLVED: info("network", "NETWORK_ERROR", ["edit_connection", "retry", "view_details"], !0),
      CONNECTION_CLOSED: info("network", "NETWORK_ERROR", ["retry", "view_details"], !0),
      /** The built-in client cannot use ProxyJump (SSH-11). */
      PROXYJUMP_UNSUPPORTED: info("local", "CAPABILITY_UNAVAILABLE", ["switch_openssh", "view_details"]),
      /** The built-in client needs an `sh` on PATH to run ProxyCommand (SSH-11). */
      PROXYCOMMAND_NEEDS_SH: info("local", "CAPABILITY_UNAVAILABLE", ["switch_openssh", "view_details"]),
      /** A PuTTY .ppk key: OpenSSH does not read it (SSH-10). */
      PPK_KEY_UNSUPPORTED: info("local", "INVALID_COMMAND", ["edit_connection", "copy_command"]),
      /** The built-in client is not available in this build (SSH library not installed). */
      BUILTIN_CLIENT_UNAVAILABLE: info("local", "CAPABILITY_UNAVAILABLE", ["install_openssh", "view_details"]),
      /** A managed host list (W5-POLICY) does not allow the target or a jump host (SSH-12). */
      HOST_NOT_ALLOWED: info("local", "FORBIDDEN", ["view_details"]),
      /** No safe askpass program on this computer (Windows: never a .cmd / .bat, S-01). */
      ASKPASS_UNAVAILABLE: info("local", "CAPABILITY_UNAVAILABLE", ["view_details"]),
      /** The user cancelled a password / passphrase / code prompt. */
      PROMPT_CANCELLED: info("local", "AUTH_REQUIRED", ["retry", "cancel"]),
      /** The user cancelled the whole attempt. */
      CANCELLED: info("local", "INVALID_COMMAND", []),
      SSH_FAILED: info("network", "NETWORK_ERROR", ["retry", "view_details"], !0)
    }, SSH_ERROR_CODES = Object.keys(SSH_ERRORS), SshFailure = class extends Error {
      code;
      detail;
      params;
      commands;
      /** Overrides the side from the table (ENOSPC / EDQUOT on this computer, ERR-14). */
      sideOverride;
      constructor(code, message, extra = {}) {
        super(message), this.name = "SshFailure", this.code = code, this.detail = extra.detail ?? null, this.params = extra.params ?? {}, this.commands = extra.commands ?? [], this.sideOverride = extra.side ?? null;
      }
      get side() {
        return this.sideOverride ?? SSH_ERRORS[this.code].side;
      }
      toBody() {
        let meta3 = SSH_ERRORS[this.code], actions = [...meta3.actions];
        return (this.code === "ENOSPC" || this.code === "EDQUOT") && this.side === "local" && (actions = actions.map((a) => a === "free_remote_space" ? "free_local_space" : a)), {
          code: this.code,
          side: this.side,
          retryable: meta3.retryable,
          autoRetry: meta3.autoRetry,
          actions,
          message: this.message,
          detail: this.detail,
          params: this.params,
          commands: this.commands
        };
      }
      /** Cross the service boundary with a shared code (hint carries the SSH code). */
      toWorkbenchError() {
        return new WorkbenchError(SSH_ERRORS[this.code].workbench, this.message, { detail: this.detail, hint: sshHint(this.code) });
      }
    };

export { SSH_ERRORS, SSH_ERROR_CODES, SshFailure, info, isSshFailure, sshHint, stderrDetail };
