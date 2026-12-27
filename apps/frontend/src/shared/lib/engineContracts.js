import { const_crossSessionMessage } from "@/shared/lib/sessionContracts.js";

export const const_computerUseActivity = Object.fromEntries(Object.keys(const_crossSessionMessage).map(item => [item, {
  durable: item !== 'computer_use.activity',
  fromRunner: false
}]));

const const_Yd = {
  AUTH_REQUIRED: {
    http: 401,
    retryable: false,
    action: 'login',
    category: 'auth'
  },
  AUTH_INVALID: {
    http: 401,
    retryable: false,
    action: 'relogin',
    category: 'auth'
  },
  SUBSCRIPTION_EXHAUSTED: {
    http: 429,
    retryable: false,
    action: 'recharge',
    category: 'billing'
  },
  INSUFFICIENT_BALANCE: {
    http: 402,
    retryable: false,
    action: 'recharge',
    category: 'billing'
  },
  GATEWAY_FORBIDDEN: {
    http: 403,
    retryable: false,
    action: 'contact_support',
    category: 'gateway'
  },
  MODEL_NOT_AVAILABLE: {
    http: 400,
    retryable: false,
    action: 'switch_model',
    category: 'gateway'
  },
  RATE_LIMITED: {
    http: 429,
    retryable: true,
    action: 'retry',
    category: 'upstream'
  },
  UPSTREAM_OVERLOADED: {
    http: 503,
    retryable: true,
    action: 'retry',
    category: 'upstream'
  },
  UPSTREAM_ERROR: {
    http: 502,
    retryable: true,
    action: 'retry',
    category: 'upstream'
  },
  CONTEXT_TOO_LONG: {
    http: 400,
    retryable: false,
    action: 'compact',
    category: 'upstream'
  },
  NETWORK_ERROR: {
    http: 502,
    retryable: true,
    action: 'retry',
    category: 'network'
  },
  ENGINE_BINARY_MISSING: {
    http: 500,
    retryable: false,
    action: 'reinstall',
    category: 'engine'
  },
  ENGINE_INTEGRITY_FAILED: {
    http: 500,
    retryable: false,
    action: 'reinstall',
    category: 'engine'
  },
  ENGINE_START_FAILED: {
    http: 500,
    retryable: true,
    action: 'retry',
    category: 'engine'
  },
  ENGINE_CRASHED: {
    http: 500,
    retryable: true,
    action: 'resume',
    category: 'engine'
  },
  ENGINE_PROTOCOL_ERROR: {
    http: 500,
    retryable: true,
    action: 'resume',
    category: 'engine'
  },
  ENGINE_VERSION_BLOCKED: {
    http: 403,
    retryable: false,
    action: 'contact_support',
    category: 'engine'
  },
  ENGINE_SETTINGS_OVERRIDDEN: {
    http: 403,
    retryable: false,
    action: 'contact_support',
    category: 'engine'
  },
  TURN_FAILED: {
    http: 500,
    retryable: true,
    action: 'retry',
    category: 'engine'
  },
  PROJECT_NOT_FOUND: {
    http: 404,
    retryable: false,
    action: 'none',
    category: 'session'
  },
  SESSION_NOT_FOUND: {
    http: 404,
    retryable: false,
    action: 'none',
    category: 'session'
  },
  SESSION_ARCHIVED: {
    http: 409,
    retryable: false,
    action: 'none',
    category: 'session'
  },
  SESSION_BUSY: {
    http: 409,
    retryable: true,
    action: 'retry',
    category: 'session'
  },
  /** The engine no longer has the record of this conversation: it can be read, not continued. */
  CONVERSATION_RECORD_MISSING: {
    http: 409,
    retryable: false,
    action: 'none',
    category: 'session'
  },
  SESSION_LOAD_FAILED: {
    http: 409,
    retryable: false,
    action: 'choose_folder',
    category: 'session'
  },
  PERMISSION_REQUEST_NOT_FOUND: {
    http: 404,
    retryable: false,
    action: 'none',
    category: 'session'
  },
  PERMISSION_ALREADY_RESOLVED: {
    http: 409,
    retryable: false,
    action: 'none',
    category: 'session'
  },
  CAPABILITY_UNAVAILABLE: {
    http: 400,
    retryable: false,
    action: 'none',
    category: 'request'
  },
  INVALID_COMMAND: {
    http: 400,
    retryable: false,
    action: 'none',
    category: 'request'
  },
  FORBIDDEN: {
    http: 403,
    retryable: false,
    action: 'none',
    category: 'request'
  },
  PROJECT_DIR_INVALID: {
    http: 400,
    retryable: false,
    action: 'choose_folder',
    category: 'workspace'
  },
  WORKSPACE_PATH_OUTSIDE: {
    http: 403,
    retryable: false,
    action: 'none',
    category: 'workspace'
  },
  WORKSPACE_IO_ERROR: {
    http: 500,
    retryable: true,
    action: 'retry',
    category: 'workspace'
  },
  ATTACHMENT_TOO_LARGE: {
    http: 413,
    retryable: false,
    action: 'none',
    category: 'request'
  },
  ATTACHMENT_UNSUPPORTED: {
    http: 415,
    retryable: false,
    action: 'none',
    category: 'request'
  },
  ATTACHMENT_CORRUPT: {
    http: 422,
    retryable: false,
    action: 'none',
    category: 'request'
  },
  ATTACHMENT_NOT_FOUND: {
    http: 404,
    retryable: false,
    action: 'none',
    category: 'request'
  },
  GIT_UNAVAILABLE: {
    http: 400,
    retryable: false,
    action: 'none',
    category: 'workspace'
  },
  GIT_LFS_MISSING: {
    http: 409,
    retryable: false,
    action: 'install_lfs',
    category: 'workspace'
  },
  GIT_REPO_UNTRUSTED: {
    http: 400,
    retryable: false,
    action: 'none',
    category: 'workspace'
  },
  GIT_REPO_LOCKED: {
    http: 409,
    retryable: true,
    action: 'retry',
    category: 'workspace'
  },
  WORKTREE_NOT_GIT: {
    http: 409,
    retryable: false,
    action: 'choose_worktree_mode',
    category: 'workspace'
  },
  WORKTREE_LOCATION_INVALID: {
    http: 400,
    retryable: false,
    action: 'choose_folder',
    category: 'workspace'
  },
  WORKTREE_DISK_FULL: {
    http: 507,
    retryable: false,
    action: 'choose_folder',
    category: 'workspace'
  },
  WORKTREE_BRANCH_INVALID: {
    http: 400,
    retryable: false,
    action: 'none',
    category: 'workspace'
  },
  WORKTREE_CREATE_FAILED: {
    http: 500,
    retryable: true,
    action: 'retry',
    category: 'workspace'
  },
  WORKTREE_CWD_LOCKED: {
    http: 409,
    retryable: false,
    action: 'none',
    category: 'workspace'
  },
  WORKTREE_DIRTY: {
    http: 409,
    retryable: false,
    action: 'review_changes',
    category: 'workspace'
  },
  WORKTREE_IN_USE: {
    http: 409,
    retryable: false,
    action: 'none',
    category: 'workspace'
  },
  WORKTREE_NOT_MANAGED: {
    http: 403,
    retryable: false,
    action: 'none',
    category: 'workspace'
  },
  WORKTREE_REMOVE_FAILED: {
    http: 500,
    retryable: true,
    action: 'retry',
    category: 'workspace'
  },
  WORKTREE_NOT_FOUND: {
    http: 404,
    retryable: false,
    action: 'none',
    category: 'workspace'
  },
  SESSION_NOT_ARCHIVED: {
    http: 409,
    retryable: false,
    action: 'none',
    category: 'session'
  },
  CONFIRMATION_REQUIRED: {
    http: 400,
    retryable: false,
    action: 'none',
    category: 'request'
  },
  TERMINAL_NOT_FOUND: {
    http: 404,
    retryable: false,
    action: 'none',
    category: 'session'
  },
  TERMINAL_LIMIT_REACHED: {
    http: 409,
    retryable: false,
    action: 'none',
    category: 'session'
  },
  EXTENSION_NOT_FOUND: {
    http: 404,
    retryable: false,
    action: 'none',
    category: 'request'
  },
  INTERNAL: {
    http: 500,
    retryable: true,
    action: 'retry',
    category: 'internal'
  }
};

export const const_rl = Object.keys(const_Yd);

export function fn_zN2(arg) {
  return typeof arg == 'string' && Object.hasOwn(const_Yd, arg);
}

export function fn_w2e(arg) {
  return const_Yd[arg];
}

export function fn_aa(code2, message, arg = {}) {
  const value = {
    code: code2,
    message,
    detail: arg.detail ?? null,
    retryable: const_Yd[code2].retryable,
    hint: arg.hint ?? null
  };
  return arg.fields && arg.fields.length > 0 && (value.fields = arg.fields.slice(0, 100).map(item => ({
    field: String(item.field).slice(0, 200),
    reason: String(item.reason).slice(0, 200)
  }))), value;
}

export const const_Za = ['claude', 'gpt', 'gemini', 'other'];

export function fn_ll(arg, arg2) {
  const value = typeof arg == 'string' ? arg.trim().toLowerCase() : '';
  return value === 'claude' || value === 'anthropic' ? 'claude' : value === 'gpt' || value === 'openai' ? 'gpt' : value === 'gemini' || value === 'google' ? 'gemini' : value === 'other' ? 'other' : arg2 ? fn_ZN3(arg2) : 'other';
}

export const const_KN2 = Object.freeze({
  collaborator: ['claude-opus-5-5'],
  worker: ['gpt-6.2-astra', 'gpt-6.1-sol']
});

export const const_GN = 600;

const maxParallelWorkers = 8;

export const max = 32;

export function fn_QN(arg) {
  if (typeof arg != 'number' || !Number.isFinite(arg)) return maxParallelWorkers;
  const value = Math.floor(arg);
  return value < 1 ? maxParallelWorkers : Math.min(value, max);
}

export const const_YN = Object.freeze({
  discussionRounds: 2,
  consultTimeoutSeconds: 600,
  dispatchTimeoutSeconds: 3600,
  maxParallelWorkers,
  maxCallsPerTurn: 6,
  maxCollaborators: 3,
  maxWorkers: 10,
  retryBackoffSeconds: [2, 8]
});

const const_XN = ['default', 'off', 'adaptive', 'budget'];

export const thinking = (arg, arg2) => {
  if (!arg || typeof arg != 'object' || Array.isArray(arg)) return `${arg2}: expected object`;
  const value = arg,
    value2 = Object.keys(value);
  return value.mode === 'budget' ? value2.some(item => item !== 'mode' && item !== 'budgetTokens') ? `${arg2}: unexpected field` : Number.isSafeInteger(value.budgetTokens) && value.budgetTokens > 0 && value.budgetTokens <= 1000000 ? null : `${arg2}.budgetTokens: expected a positive integer` : value.mode === 'default' || value.mode === 'off' || value.mode === 'adaptive' ? value2.length === 1 ? null : `${arg2}: unexpected field` : `${arg2}.mode: expected one of ${const_XN.join(', ')}`;
};

export const const_JN2 = ['policy', 'folder', 'account', 'builtin'];

function fn_ZN3(arg) {
  return /^claude/i.test(arg) ? 'claude' : /^(gpt|o\d|codex)/i.test(arg) ? 'gpt' : /^gemini/i.test(arg) ? 'gemini' : 'other';
}
