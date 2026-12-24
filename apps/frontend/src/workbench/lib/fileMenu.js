import { const_r } from "@/ui/greeting/lib/greeting.js";

export const fn_ea = arg => String(arg).padStart(2, '0');

export function fn_ed(arg) {
  const value = Date.parse(arg);
  return Number.isFinite(value) ? new Date(value + const_r) : null;
}

export function fn_Wa(arg) {
  const value = fn_ed(arg);
  return value ? `${fn_ea(value.getUTCHours())}:${fn_ea(value.getUTCMinutes())}:${fn_ea(value.getUTCSeconds())}` : '';
}

export const const_td = Symbol('workbench-file-menu');

export function fn_nd(arg) {
  return Object.freeze({
    invoke: arg2 => arg(arg2)
  });
}

export function fn_e1(arg, arg2 = arg3 => arg3) {
  const state2 = arg2({
    target: null,
    open: false,
    loading: false,
    busy: false,
    editors: [],
    branch: null,
    branchStatus: null,
    error: null,
    completed: null
  });
  let count = 0;
  async function fn(arg3) {
    return arg.bridge ? arg.bridge.invoke(arg3) : {
      ok: false,
      error: 'OPEN_FAILED'
    };
  }
  async function open(arg3) {
    const value = ++count;
    state2.target = {
      ...arg3
    };
    state2.open = true;
    state2.loading = true;
    state2.error = null;
    state2.completed = null;
    state2.editors = [];
    state2.branch = null;
    state2.branchStatus = null;
    state2.busy = false;
    try {
      if (!arg.bridge) {
        state2.error = 'DESKTOP_REQUIRED';
        return;
      }
      const value2 = await fn({
        action: arg3.kind === 'branch' ? 'branch' : 'editors',
        sessionId: arg3.sessionId
      });
      if (value !== count) return;
      if (value2.ok) {
        if (arg3.kind === 'branch') {
          state2.branch = value2.branch ?? arg3.branch;
          state2.branchStatus = value2.branchStatus ?? 'no_branch';
        } else {
          state2.editors = value2.editors ?? [];
        }
      } else {
        state2.error = value2.error;
      }
    } catch {
      if (value === count) {
        state2.error = 'OPEN_FAILED';
      }
    } finally {
      if (value === count) {
        state2.loading = false;
      }
    }
  }
  function close() {
    count++;
    state2.open = false;
    state2.loading = false;
    state2.busy = false;
  }
  async function execute(action) {
    const target = state2.target;
    if (!state2.open || !target || state2.busy) return false;
    const value = count;
    state2.busy = true;
    state2.error = null;
    try {
      if (action === 'attach') {
        if (target.kind !== 'file' || arg.readOnly || !arg.stageAttachment) return state2.error = 'ATTACH_UNAVAILABLE', false;
        try {
          await arg.stageAttachment({
            sessionId: target.sessionId,
            path: target.path,
            source: target.source
          });
        } catch {
          return value === count && (state2.error = 'ATTACH_FAILED'), false;
        }
      } else {
        if (!arg.bridge) return state2.error = 'DESKTOP_REQUIRED', false;
        if (action === 'copy-branch' && target.kind === 'branch') {
          const value4 = await fn({
            action: 'branch',
            sessionId: target.sessionId
          });
          if (value !== count) return false;
          if (!value4.ok) return state2.error = value4.error, false;
          const branch = value4.branch ?? target.branch;
          if (branch !== state2.branch) return state2.branch = branch, state2.branchStatus = value4.branchStatus ?? state2.branchStatus, state2.error = 'BRANCH_CHANGED', false;
        }
        let value2;
        if (action === 'copy-branch' && target.kind === 'branch') {
          value2 = {
            action,
            sessionId: target.sessionId
          };
        } else if (action === 'reveal' && target.kind !== 'branch') {
          value2 = {
            action,
            sessionId: target.sessionId,
            ...(target.kind === 'file' ? {
              path: target.path
            } : {})
          };
        } else if (action.startsWith('open:') && target.kind !== 'branch') {
          const editor = action.slice(5);
          if (!state2.editors.some(editor2 => editor2.id === editor)) return state2.error = 'EDITOR_NOT_FOUND', false;
          value2 = {
            action: 'open',
            sessionId: target.sessionId,
            editor,
            ...(target.kind === 'file' ? {
              path: target.path
            } : {})
          };
        } else if (action.startsWith('copy:') && target.kind === 'file') {
          const format = action.slice(5);
          if (!['absolute', 'relative', 'filename'].includes(format)) return false;
          value2 = {
            action: 'copy',
            sessionId: target.sessionId,
            path: target.path,
            format
          };
        } else return false;
        const value3 = await fn(value2);
        if (value !== count) return false;
        if (!value3.ok) return state2.error = value3.error, false;
        if (action === 'copy-branch' && target.kind === 'branch' && value3.copied) {
          state2.branch = value3.copied;
        }
      }
      return value !== count ? false : (state2.completed = action, close(), true);
    } catch {
      return value === count && (state2.error = 'OPEN_FAILED'), false;
    } finally {
      if (value === count) {
        state2.busy = false;
      }
    }
  }
  return {
    state: state2,
    open,
    close,
    execute
  };
}
