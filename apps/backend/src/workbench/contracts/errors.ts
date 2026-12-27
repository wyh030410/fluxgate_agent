// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function isWorkbenchErrorCode(value) {
  return typeof value == "string" && Object.hasOwn(WORKBENCH_ERRORS, value);
}
function errorInfo(code) {
  return WORKBENCH_ERRORS[code];
}
function makeErrorBody(code, message, extra = {}) {
  let body6 = { code, message, detail: extra.detail ?? null, retryable: WORKBENCH_ERRORS[code].retryable, hint: extra.hint ?? null };
  return extra.fields && extra.fields.length > 0 && (body6.fields = extra.fields.slice(0, 100).map((f) => ({ field: String(f.field).slice(0, 200), reason: String(f.reason).slice(0, 200) }))), body6;
}
let WORKBENCH_ERRORS, WORKBENCH_ERROR_CODES, WORKTREE_ERROR_REASONS;

    WORKBENCH_ERRORS = {
      // auth and billing
      AUTH_REQUIRED: { http: 401, retryable: !1, action: "login", category: "auth" },
      AUTH_INVALID: { http: 401, retryable: !1, action: "relogin", category: "auth" },
      SUBSCRIPTION_EXHAUSTED: { http: 429, retryable: !1, action: "recharge", category: "billing" },
      INSUFFICIENT_BALANCE: { http: 402, retryable: !1, action: "recharge", category: "billing" },
      // gateway / upstream
      GATEWAY_FORBIDDEN: { http: 403, retryable: !1, action: "contact_support", category: "gateway" },
      MODEL_NOT_AVAILABLE: { http: 400, retryable: !1, action: "switch_model", category: "gateway" },
      RATE_LIMITED: { http: 429, retryable: !0, action: "retry", category: "upstream" },
      UPSTREAM_OVERLOADED: { http: 503, retryable: !0, action: "retry", category: "upstream" },
      UPSTREAM_ERROR: { http: 502, retryable: !0, action: "retry", category: "upstream" },
      CONTEXT_TOO_LONG: { http: 400, retryable: !1, action: "compact", category: "upstream" },
      NETWORK_ERROR: { http: 502, retryable: !0, action: "retry", category: "network" },
      // engine
      ENGINE_BINARY_MISSING: { http: 500, retryable: !1, action: "reinstall", category: "engine" },
      /** C3 (W3-PACKAGE INSTALL-05, security S-07): bundled engine / portable Git differ from the locked hashes, or were not checked in a packaged build. detail = problem code. */
      ENGINE_INTEGRITY_FAILED: { http: 500, retryable: !1, action: "reinstall", category: "engine" },
      ENGINE_START_FAILED: { http: 500, retryable: !0, action: "retry", category: "engine" },
      ENGINE_CRASHED: { http: 500, retryable: !0, action: "resume", category: "engine" },
      ENGINE_PROTOCOL_ERROR: { http: 500, retryable: !0, action: "resume", category: "engine" },
      ENGINE_VERSION_BLOCKED: { http: 403, retryable: !1, action: "contact_support", category: "engine" },
      /** W3-SECURITY-B (S-38): Claude Code managed settings on this computer change the model endpoint / credential; the Fluxgate sign-in refuses to start the engine. detail = source and key names. */
      ENGINE_SETTINGS_OVERRIDDEN: { http: 403, retryable: !1, action: "contact_support", category: "engine" },
      TURN_FAILED: { http: 500, retryable: !0, action: "retry", category: "engine" },
      // sessions and commands
      PROJECT_NOT_FOUND: { http: 404, retryable: !1, action: "none", category: "session" },
      SESSION_NOT_FOUND: { http: 404, retryable: !1, action: "none", category: "session" },
      SESSION_ARCHIVED: { http: 409, retryable: !1, action: "none", category: "session" },
      SESSION_BUSY: { http: 409, retryable: !0, action: "retry", category: "session" },
      /** The engine has no transcript of this conversation any more: it can be read here, not continued. */
      CONVERSATION_RECORD_MISSING: { http: 409, retryable: !1, action: "none", category: "session" },
      SESSION_LOAD_FAILED: { http: 409, retryable: !1, action: "choose_folder", category: "session" },
      PERMISSION_REQUEST_NOT_FOUND: { http: 404, retryable: !1, action: "none", category: "session" },
      PERMISSION_ALREADY_RESOLVED: { http: 409, retryable: !1, action: "none", category: "session" },
      CAPABILITY_UNAVAILABLE: { http: 400, retryable: !1, action: "none", category: "request" },
      INVALID_COMMAND: { http: 400, retryable: !1, action: "none", category: "request" },
      FORBIDDEN: { http: 403, retryable: !1, action: "none", category: "request" },
      // workspace
      PROJECT_DIR_INVALID: { http: 400, retryable: !1, action: "choose_folder", category: "workspace" },
      WORKSPACE_PATH_OUTSIDE: { http: 403, retryable: !1, action: "none", category: "workspace" },
      WORKSPACE_IO_ERROR: { http: 500, retryable: !0, action: "retry", category: "workspace" },
      // attachments (contracts/attachments.ts; the `hint` says why, e.g. `model_no_images`)
      ATTACHMENT_TOO_LARGE: { http: 413, retryable: !1, action: "none", category: "request" },
      ATTACHMENT_UNSUPPORTED: { http: 415, retryable: !1, action: "none", category: "request" },
      ATTACHMENT_CORRUPT: { http: 422, retryable: !1, action: "none", category: "request" },
      ATTACHMENT_NOT_FOUND: { http: 404, retryable: !1, action: "none", category: "request" },
      // git and per-session worktrees (W2-WORKTREE; `hint` = the reason, see WORKTREE_ERROR_REASONS)
      GIT_UNAVAILABLE: { http: 400, retryable: !1, action: "none", category: "workspace" },
      GIT_LFS_MISSING: { http: 409, retryable: !1, action: "install_lfs", category: "workspace" },
      GIT_REPO_UNTRUSTED: { http: 400, retryable: !1, action: "none", category: "workspace" },
      GIT_REPO_LOCKED: { http: 409, retryable: !0, action: "retry", category: "workspace" },
      WORKTREE_NOT_GIT: { http: 409, retryable: !1, action: "choose_worktree_mode", category: "workspace" },
      WORKTREE_LOCATION_INVALID: { http: 400, retryable: !1, action: "choose_folder", category: "workspace" },
      WORKTREE_DISK_FULL: { http: 507, retryable: !1, action: "choose_folder", category: "workspace" },
      WORKTREE_BRANCH_INVALID: { http: 400, retryable: !1, action: "none", category: "workspace" },
      WORKTREE_CREATE_FAILED: { http: 500, retryable: !0, action: "retry", category: "workspace" },
      WORKTREE_CWD_LOCKED: { http: 409, retryable: !1, action: "none", category: "workspace" },
      WORKTREE_DIRTY: { http: 409, retryable: !1, action: "review_changes", category: "workspace" },
      WORKTREE_IN_USE: { http: 409, retryable: !1, action: "none", category: "workspace" },
      WORKTREE_NOT_MANAGED: { http: 403, retryable: !1, action: "none", category: "workspace" },
      WORKTREE_REMOVE_FAILED: { http: 500, retryable: !0, action: "retry", category: "workspace" },
      WORKTREE_NOT_FOUND: { http: 404, retryable: !1, action: "none", category: "workspace" },
      SESSION_NOT_ARCHIVED: { http: 409, retryable: !1, action: "none", category: "session" },
      CONFIRMATION_REQUIRED: { http: 400, retryable: !1, action: "none", category: "request" },
      // session terminals (W2-TERMINAL, contracts/terminal.ts)
      TERMINAL_NOT_FOUND: { http: 404, retryable: !1, action: "none", category: "session" },
      TERMINAL_LIMIT_REACHED: { http: 409, retryable: !1, action: "none", category: "session" },
      // extensions: MCP / skills / plugins (W4)
      EXTENSION_NOT_FOUND: { http: 404, retryable: !1, action: "none", category: "request" },
      // anything else
      INTERNAL: { http: 500, retryable: !0, action: "retry", category: "internal" }
    }, WORKBENCH_ERROR_CODES = Object.keys(WORKBENCH_ERRORS);
    WORKTREE_ERROR_REASONS = {
      /** ERR-07: no usable git (bundled first, then PATH); offer "use the project folder". */
      git_unavailable: "GIT_UNAVAILABLE",
      /** ERR-07: the repository declares Git LFS but git-lfs is missing / not installed. */
      git_lfs_missing: "GIT_LFS_MISSING",
      /** Git refuses the repository (safe.directory / dubious ownership). */
      git_dubious_ownership: "GIT_REPO_UNTRUSTED",
      /** S-02 ③: the repository's own git configuration runs programs and the user has not trusted it yet (`worktree.trust_repo`). */
      repo_untrusted: "GIT_REPO_UNTRUSTED",
      /** Another git process holds a lock file. */
      git_repo_locked: "GIT_REPO_LOCKED",
      /** WT-06: worktree asked for a folder that is not a Git repository (init / use folder / cancel). */
      not_git_repository: "WORKTREE_NOT_GIT",
      /** WT-06: repository without any commit: nothing to branch from. */
      repo_has_no_commits: "WORKTREE_NOT_GIT",
      /** WT-03: location is not an absolute local path. */
      worktree_location_invalid: "WORKTREE_LOCATION_INVALID",
      /** WT-03: location cannot be created / written. */
      worktree_location_unwritable: "WORKTREE_LOCATION_INVALID",
      /** WT-03: not enough free space for the checkout. */
      worktree_disk_full: "WORKTREE_DISK_FULL",
      /** WT-04: the branch prefix gives an invalid ref name. */
      invalid_branch_prefix: "WORKTREE_BRANCH_INVALID",
      /** Creation failed for another reason (rolled back, nothing registered). */
      worktree_create_failed: "WORKTREE_CREATE_FAILED",
      /** WT-02: the session already has its working folder; it is never moved silently. */
      worktree_already_prepared: "WORKTREE_CWD_LOCKED",
      /** WT-08: archive refused until the user reviewed the uncommitted changes. */
      worktree_uncommitted_changes: "WORKTREE_DIRTY",
      /** WT-08: the change list moved on since the user confirmed; show the dialog again. */
      worktree_changes_changed: "WORKTREE_DIRTY",
      /** Operations that need an archived session (remove now). */
      session_not_archived: "SESSION_NOT_ARCHIVED",
      /** The session has no worktree. */
      no_worktree: "WORKTREE_NOT_FOUND",
      /** Another active session (e.g. a fork) still works in this tree. */
      worktree_in_use: "WORKTREE_IN_USE",
      /** The path is not a worktree the workbench created and registered (never deleted). */
      worktree_not_managed: "WORKTREE_NOT_MANAGED",
      /** Removal could not finish (files locked by another program...); the record stays. */
      worktree_remove_failed: "WORKTREE_REMOVE_FAILED",
      /** Initializing a repository needs an explicit confirmation (WT-06). */
      confirmation_required: "CONFIRMATION_REQUIRED"
    };

export { WORKBENCH_ERRORS, WORKBENCH_ERROR_CODES, WORKTREE_ERROR_REASONS, errorInfo, isWorkbenchErrorCode, makeErrorBody };
