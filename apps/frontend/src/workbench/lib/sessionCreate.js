import { onBeforeUnmount, onMounted, ref, watch } from "vue";

export function fn_Tr(arg) {
  const state2 = ref(Date.now());
  let value;
  function fn() {
    clearTimeout(value);
    state2.value = Date.now();
    const value2 = Date.parse(arg() ?? '') - state2.value;
    if (value2 > 0) {
      value = setTimeout(fn, Math.min(value2, 2147483647));
    }
  }
  return watch(arg, fn, {
    immediate: true
  }), onMounted(() => globalThis.window?.addEventListener?.('focus', fn)), onBeforeUnmount(() => {
    clearTimeout(value);
    globalThis.window?.removeEventListener?.('focus', fn);
  }), state2;
}

export const maxlength = 60;

export function fn_Al(arg) {
  const value = (arg ?? '').trim();
  return value.length >= 1 && value.length <= maxlength ? value : null;
}

export function fn_sessionCreate(projectId, arg) {
  const value = !!(arg.folder?.noFolder && arg.runner !== 'ssh'),
    value2 = value ? {
      type: 'session.create',
      noFolder: true,
      ...(arg.thinking ? {
        thinking: arg.thinking
      } : {})
    } : {
      type: 'session.create',
      ...(projectId ? {
        projectId
      } : {}),
      ...(arg.environmentId ? {
        environmentId: arg.environmentId
      } : {}),
      ...(arg.thinking ? {
        thinking: arg.thinking
      } : {})
    };
  if (arg.agent && (arg.runner ?? 'local') === 'local') {
    value2.agent = arg.agent;
  }
  if (arg.touched.permissionMode) {
    value2.permissionMode = arg.permissionMode;
  }
  if (arg.touched.model) {
    value2.model = arg.model;
  }
  if (arg.touched.effort || arg.touched.model) {
    value2.effort = arg.effort;
  }
  if (arg.runner === 'wsl') {
    value2.runnerKind = 'wsl';
  }
  if (!value && arg.runner === 'ssh' && arg.folder?.sshEnvironmentId) {
    value2.runnerKind = 'ssh';
    value2.sshEnvironmentId = arg.folder.sshEnvironmentId;
  }
  if (!value && arg.worktreeMode) {
    value2.worktree = {
      mode: arg.worktreeMode
    };
  }
  const additionalFolderHandles = (arg.additionalFolders ?? []).map(additionalFolder => additionalFolder.folderHandle).filter(item => !!item),
    additionalDirectories = (arg.additionalFolders ?? []).filter(additionalFolder => !additionalFolder.folderHandle).map(item => item.rootPath ?? item.displayPath).filter(Boolean);
  return additionalFolderHandles.length && (value2.additionalFolderHandles = additionalFolderHandles), additionalDirectories.length && (value2.additionalDirectories = additionalDirectories), value2;
}

export function fn_projectCreate(arg, arg2) {
  const title = fn_Al(arg2),
    value = title ? {
      title
    } : {};
  return arg.sshEnvironmentId ? {
    type: 'project.create',
    sshEnvironmentId: arg.sshEnvironmentId,
    ...value
  } : arg.parentProjectId && arg.childDir ? {
    type: 'project.create',
    parentProjectId: arg.parentProjectId,
    childDir: arg.childDir,
    ...value
  } : arg.folderHandle && arg.childDir ? {
    type: 'project.create',
    folderHandle: arg.folderHandle,
    childDir: arg.childDir,
    ...value
  } : arg.folderHandle ? {
    type: 'project.create',
    folderHandle: arg.folderHandle,
    ...value
  } : {
    type: 'project.create',
    rootPath: arg.rootPath,
    ...value
  };
}

export function fn_Xs(arg, arg2) {
  const fn = arg3 => arg3.replace(/[\\/]+$/, '').replace(/\\/g, '/'),
    value = fn(arg),
    value2 = fn(arg2);
  return /^[a-z]:\//i.test(value) ? value.toLowerCase() === value2.toLowerCase() : value === value2;
}
