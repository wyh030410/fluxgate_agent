import { const_Mk } from "@/shared/lib/deepReviewContracts.js";

export const const_JS2 = Symbol('wb-menu-portal');

const const_cre = ['auto', 'default', 'acceptEdits', 'plan', 'bypassPermissions'];

export function fn_workbenchPermModeReasonsPolicyDisabled(arg = {}) {
  const set25 = new Set(arg.availableModes ?? const_Mk),
    set26 = new Set(arg.policyDisabledModes ?? []);
  // "Don't ask" is no choice of this menu: it appears where a computer's policy makes it the default.
  return [...const_cre, ...(set25.has('dontAsk') ? ['dontAsk'] : [])].map(mode => {
    const reason2 = set25.has(mode) ? arg.unavailableReasons?.[mode] ?? null : null;
    return set26.has(mode) ? {
      mode,
      disabled: true,
      reason: reason2,
      reasonKey: 'workbenchPerm.modeReasons.policyDisabled',
      action: null
    } : mode === 'bypassPermissions' && arg.allowBypass !== true && set25.has(mode) ? {
      mode,
      disabled: true,
      reason: reason2,
      reasonKey: 'workbenchPerm.modeReasons.bypassNotEnabled',
      action: 'open_bypass_settings'
    } : set25.has(mode) && !reason2 ? {
      mode,
      disabled: false,
      reason: null,
      reasonKey: null,
      action: null
    } : {
      mode,
      disabled: true,
      reason: reason2,
      reasonKey: mode === 'auto' ? 'workbenchPerm.modeReasons.autoUnsupported' : 'workbenchPerm.modeReasons.envUnsupported',
      action: null
    };
  });
}

const set23 = new Set(['Bash', 'PowerShell']);

function fn_wn(arg) {
  return typeof arg == 'string' ? arg : null;
}

function fn_Wr(arg, arg2) {
  for (const item of arg2) {
    const value = fn_wn(arg[item]);
    if (value !== null) return value;
  }
  return null;
}

function fn_Oy(arg) {
  if (!arg || typeof arg != 'object') return null;
  const value = arg,
    before = fn_Wr(value, ['old_string', 'oldText', 'before']),
    after = fn_Wr(value, ['new_string', 'newText', 'after']);
  return before === null && after === null ? null : {
    before,
    after,
    replaceAll: value.replace_all === true
  };
}

export function fn_Pxe(arg, arg2) {
  const input = arg.input ?? {},
    toolName = arg.toolName ?? '',
    edits = [];
  if (Array.isArray(input.edits)) for (const edit of input.edits) {
    const value = fn_Oy(edit);
    if (value) {
      edits.push(value);
    }
  } else {
    const value = fn_Oy(input);
    if (value) {
      edits.push(value);
    }
  }
  let content = null,
    contentKind = null;
  return toolName === 'NotebookEdit' ? (content = fn_wn(input.new_source), contentKind = content === null ? null : 'notebook') : (toolName === 'Write' || !edits.length && (typeof input.content == 'string' || typeof input.contents == 'string')) && (content = fn_Wr(input, ['content', 'contents']), contentKind = content === null ? null : 'write'), {
    command: set23.has(toolName) ? fn_Wr(input, ['command', 'cmd', 'script']) : null,
    target: arg.blockedPath ?? fn_Wr(input, ['file_path', 'notebook_path', 'path', 'target']),
    cwd: arg2 || null,
    url: toolName === 'WebFetch' ? fn_wn(input.url) : null,
    query: toolName === 'WebSearch' ? fn_wn(input.query) : null,
    edits,
    content,
    contentKind
  };
}

function fn_ZS(arg) {
  return typeof arg.toolName == 'string' && /(^|__)preview_start$/.test(arg.toolName) && !!arg.input && typeof arg.input == 'object';
}

export function fn_Sxe2(arg) {
  if (!fn_ZS(arg)) return null;
  const input = arg.input ?? {},
    value = input.script && typeof input.script == 'object' ? input.script : null;
  return {
    name: fn_wn(input.name),
    command: fn_wn(input.command),
    configured: fn_wn(input.configured),
    executable: fn_wn(input.executable),
    cwd: fn_wn(input.cwd),
    envKeys: Array.isArray(input.envKeys) ? input.envKeys.filter(envKey => typeof envKey == 'string') : [],
    url: fn_wn(input.url),
    port: typeof input.port == 'number' && Number.isFinite(input.port) ? input.port : null,
    script: value && fn_wn(value.name) ? {
      name: fn_wn(value.name),
      text: fn_wn(value.text),
      pre: fn_wn(value.pre),
      post: fn_wn(value.post)
    } : null,
    launchJson: fn_wn(input.launchJson)
  };
}

export function fn_Rxe2(arg) {
  return arg.risk === 'dangerous' || arg.risk === 'outside_workspace';
}

export function fn_Oxe2(arg) {
  if (Array.isArray(arg.alwaysRules)) {
    const value = arg.alwaysRules.map(alwaysRule => alwaysRule.trim()).filter(Boolean);
    if (value.length > 0) return value;
  }
  return fn_ZS(arg) ? arg.suggestions.map(suggestion => suggestion.trim()).filter(item => !!item && item !== arg.toolName) : [];
}

export function fn_Dxe2(arg, decision, scope = 'once', arg2 = false, arg3 = {}) {
  if (arg2 || arg.status !== 'pending') return null;
  const message = arg3.message?.trim();
  if (decision === 'deny') return message ? {
    requestId: arg.id,
    decision,
    message
  } : {
    requestId: arg.id,
    decision
  };
  const value = {
    requestId: arg.id,
    decision,
    scope
  };
  if (message) value.message = message;
  return arg3.alwaysScope && scope === 'always' && (value.alwaysScope = arg3.alwaysScope), arg3.answers && (value.answers = arg3.answers), arg3.response && (value.response = arg3.response), arg3.nextMode && (value.nextMode = arg3.nextMode), value;
}
