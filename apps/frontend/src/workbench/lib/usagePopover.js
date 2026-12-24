

export const const_rd = Symbol('wb-usage-popover');

function fn_Po(arg, arg2, arg3) {
  return `${arg}:${arg2}:${arg3}`;
}

export function fn_y4(arg) {
  return arg == null || !Number.isFinite(arg) || arg < 0 ? '' : arg < 1024 ? `${arg} B` : arg < 1024 * 1024 ? `${(arg / 1024).toFixed(1)} KB` : `${(arg / (1024 * 1024)).toFixed(2)} MB`;
}

export function fn_Yx(arg) {
  return arg.isComposing || arg.key !== 'Enter' || arg.shiftKey || arg.altKey ? false : !!(arg.ctrlKey || arg.metaKey);
}

export function fn_Xx(arg) {
  return arg.isComposing || arg.key !== 'Enter' ? false : !arg.ctrlKey && !arg.metaKey && !arg.shiftKey && !arg.altKey;
}

export function fn_ia(arg, arg2, arg3) {
  if (!arg) return null;
  for (const hunk of arg.hunks) for (const line of hunk.lines) if ((arg2 === 'old' ? line.oldLineNumber : line.newLineNumber) === arg3) return {
    line,
    hunkHeader: hunk.header
  };
  return null;
}

function fn_gi(arg, arg2, arg3, arg4) {
  if (!arg) return null;
  const value = arg2.trim();
  if (!value) return null;
  const list = [];
  for (const hunk of arg.hunks) for (const line of hunk.lines) {
    if (line.content.trim() !== value) continue;
    const side = arg3 === 'old' && line.oldLineNumber !== null ? 'old' : line.newLineNumber !== null ? 'new' : 'old',
      lineNumber = side === 'old' ? line.oldLineNumber : line.newLineNumber;
    if (lineNumber !== null) {
      list.push({
        side,
        lineNumber,
        lineContent: line.content,
        distance: Math.abs(lineNumber - arg4) + (side === arg3 ? 0 : 1000)
      });
    }
  }
  if (list.length === 0) return null;
  list.sort((value3, value4) => value3.distance - value4.distance);
  const value2 = list[0];
  return {
    side: value2.side,
    lineNumber: value2.lineNumber,
    lineContent: value2.lineContent,
    diffVersion: arg.diffVersion
  };
}

function fn_Jx(arg, arg2) {
  if (arg.status === 'submitted') return {
    ...arg,
    staleReason: null,
    suggestedLine: null
  };
  if (!arg2) return {
    ...arg,
    status: 'stale',
    staleReason: 'file_unchanged',
    suggestedLine: null
  };
  if (arg2.isDeletedFile && arg.side === 'new') return {
    ...arg,
    status: 'stale',
    staleReason: 'file_deleted',
    suggestedLine: fn_gi(arg2, arg.lineContent, 'old', arg.lineNumber)
  };
  const value = fn_ia(arg2, arg.side, arg.lineNumber);
  if (arg.diffVersion === arg2.diffVersion && value) return {
    ...arg,
    status: 'draft',
    staleReason: null,
    suggestedLine: null
  };
  const suggestedLine = fn_gi(arg2, arg.lineContent, arg.side, arg.lineNumber);
  return {
    ...arg,
    status: 'stale',
    staleReason: suggestedLine ? 'line_moved' : 'line_changed',
    suggestedLine
  };
}

function fn_Zx(arg) {
  const map2 = new Map();
  for (const item of arg) {
    const value = map2.get(item.filePath) ?? [];
    value.push(item);
    map2.set(item.filePath, value);
  }
  const list = ['请根据以下代码改动（Diff）行评论进行修改：'];
  for (const [item, item2] of map2.entries()) {
    const value = [...item2].sort((value2, value3) => value2.lineNumber - value3.lineNumber);
    list.push(`
### \`${item}\``);
    for (const item3 of value) {
      const value2 = item3.side === 'old' ? '原文件行' : '新文件行';
      list.push(`- **\u7B2C ${item3.lineNumber} \u884C**\uFF08${value2}\uFF0C\u7248\u672C \`${item3.diffVersion}\`\uFF09`);
      if (item3.lineContent && item3.lineContent.trim()) {
        list.push(`  > \`${item3.lineContent.trim()}\``);
      }
      list.push(`  \u8BC4\u8BBA\uFF1A${item3.text.trim()}`);
    }
  }
  return list.join(`
`);
}

export function fn__4(arg = {}) {
  let count = 1;
  const fn = () => globalThis.crypto?.randomUUID?.() ?? `diff-comment-${count++}`,
    state2 = (arg.observe ?? (arg2 => arg2))({
      sessionId: arg.sessionId ?? 'session-1',
      accountId: arg.accountId ?? 'local:default',
      archived: arg.archived ?? false,
      isOpen: false,
      entrySource: null,
      snapshot: null,
      selectedFilePath: null,
      collapsedContext: false,
      hoveredLineKey: null,
      focusedLineKey: null,
      activeEditor: null,
      comments: [],
      submitting: false,
      lastSubmittedPrompt: null
    });
  function fn2() {
    return state2.snapshot?.files ?? [];
  }
  function selectedFile() {
    const value = fn2();
    if (value.length === 0) return null;
    if (state2.selectedFilePath) {
      const value2 = value.find(item => item.path === state2.selectedFilePath);
      if (value2) return value2;
    }
    return value[0] ?? null;
  }
  function fn3() {
    const value = fn2(),
      map2 = new Map(value.map(item => [item.path, item]));
    state2.comments = state2.comments.map(comment => fn_Jx(comment, map2.get(comment.filePath) ?? null));
  }
  function loadSnapshot(snapshot) {
    state2.snapshot = snapshot;
    state2.sessionId = snapshot.sessionId;
    if (snapshot.comments && snapshot.comments.length > 0 && state2.comments.length === 0) {
      state2.comments = snapshot.comments.map(comment => ({
        ...comment
      }));
    }
    fn3();
    const files = snapshot.files;
    if (files.length === 0) {
      state2.selectedFilePath = null;
    } else {
      if (!state2.selectedFilePath || !files.some(file => file.path === state2.selectedFilePath)) {
        state2.selectedFilePath = files[0].path;
      }
    }
  }
  function openFromStatsBadge(selectedFilePath) {
    return state2.isOpen = true, state2.entrySource = 'stats-badge', selectedFilePath && fn2().some(item => item.path === selectedFilePath) ? state2.selectedFilePath = selectedFilePath : !state2.selectedFilePath && fn2().length > 0 && (state2.selectedFilePath = fn2()[0].path), {
      isOpen: state2.isOpen,
      entrySource: state2.entrySource,
      diffVersion: state2.snapshot?.diffVersion ?? null,
      selectedFile: selectedFile()
    };
  }
  function openFromPanelEntry(entrySource = 'panel-button', selectedFilePath) {
    return state2.isOpen = true, state2.entrySource = entrySource, selectedFilePath && fn2().some(item => item.path === selectedFilePath) ? state2.selectedFilePath = selectedFilePath : !state2.selectedFilePath && fn2().length > 0 && (state2.selectedFilePath = fn2()[0].path), {
      isOpen: state2.isOpen,
      entrySource: state2.entrySource,
      diffVersion: state2.snapshot?.diffVersion ?? null,
      selectedFile: selectedFile()
    };
  }
  function selectFile(arg2) {
    const value = fn2().find(item => item.path === arg2) ?? null;
    return value && (state2.selectedFilePath = value.path), value;
  }
  function hoverLine(arg2, arg3, arg4) {
    state2.hoveredLineKey = arg4 === null ? null : fn_Po(arg2, arg3, arg4);
  }
  function focusLine(arg2, arg3, arg4) {
    state2.focusedLineKey = arg4 === null ? null : fn_Po(arg2, arg3, arg4);
  }
  function isAddCommentVisible(arg2, arg3, arg4) {
    if (state2.archived) return false;
    const value = fn_Po(arg2, arg3, arg4);
    return state2.hoveredLineKey === value || state2.focusedLineKey === value;
  }
  function openCommentEditor(filePath, side, lineNumber) {
    if (state2.archived) return null;
    const value = fn2().find(item => item.path === filePath) ?? null;
    if (!value || value.isBinary) return null;
    const value2 = fn_ia(value, side, lineNumber);
    return state2.activeEditor = {
      filePath,
      side,
      lineNumber,
      diffVersion: value.diffVersion,
      lineContent: value2?.line.content ?? '',
      hunkHeader: value2?.hunkHeader ?? null,
      text: '',
      editingCommentId: null
    }, state2.activeEditor;
  }
  function setEditorText(text) {
    if (state2.activeEditor) {
      state2.activeEditor.text = text;
    }
  }
  function cancelCommentEditor() {
    state2.activeEditor = null;
  }
  function saveDraftComment() {
    if (state2.archived || !state2.activeEditor) return null;
    const activeEditor = state2.activeEditor,
      text = activeEditor.text.trim();
    if (!text) return null;
    const updatedAt = new Date().toISOString();
    if (activeEditor.editingCommentId) {
      const index = state2.comments.findIndex(comment => comment.id === activeEditor.editingCommentId);
      if (index >= 0) {
        const value2 = {
          ...state2.comments[index],
          text,
          updatedAt
        };
        return state2.comments[index] = value2, state2.activeEditor = null, value2;
      }
    }
    const value = {
      id: fn(),
      accountId: state2.accountId,
      sessionId: state2.sessionId,
      filePath: activeEditor.filePath,
      side: activeEditor.side,
      lineNumber: activeEditor.lineNumber,
      diffVersion: activeEditor.diffVersion,
      lineContent: activeEditor.lineContent,
      hunkHeader: activeEditor.hunkHeader,
      text,
      status: 'draft',
      staleReason: null,
      suggestedLine: null,
      createdAt: updatedAt,
      updatedAt
    };
    return state2.comments.push(value), state2.activeEditor = null, value;
  }
  function editComment(arg2) {
    if (state2.archived) return null;
    const value = state2.comments.find(comment => comment.id === arg2);
    return !value || value.status === 'submitted' ? null : (state2.activeEditor = {
      filePath: value.filePath,
      side: value.side,
      lineNumber: value.lineNumber,
      diffVersion: value.diffVersion,
      lineContent: value.lineContent,
      hunkHeader: value.hunkHeader,
      text: value.text,
      editingCommentId: value.id
    }, state2.activeEditor);
  }
  function deleteComment(arg2) {
    const length = state2.comments.length;
    return state2.comments = state2.comments.filter(comment => comment.id !== arg2), state2.activeEditor?.editingCommentId === arg2 && (state2.activeEditor = null), state2.comments.length < length;
  }
  function relocateComment(arg2, arg3) {
    if (state2.archived) return null;
    const index = state2.comments.findIndex(comment => comment.id === arg2);
    if (index < 0) return null;
    const value = state2.comments[index],
      value2 = fn2().find(item => item.path === value.filePath) ?? null;
    if (!value2) return null;
    const side = arg3?.side ?? value.suggestedLine?.side ?? value.side,
      lineNumber = arg3?.lineNumber ?? value.suggestedLine?.lineNumber;
    if (!lineNumber || lineNumber < 1) return null;
    const value3 = fn_ia(value2, side, lineNumber),
      value4 = {
        ...value,
        side,
        lineNumber,
        diffVersion: value2.diffVersion,
        lineContent: value3?.line.content ?? value.suggestedLine?.lineContent ?? value.lineContent,
        hunkHeader: value3?.hunkHeader ?? value.hunkHeader,
        status: 'draft',
        staleReason: null,
        suggestedLine: null,
        updatedAt: new Date().toISOString()
      };
    return state2.comments[index] = value4, value4;
  }
  function pendingComments() {
    return state2.comments.filter(comment => comment.status !== 'submitted');
  }
  function staleComments() {
    return state2.comments.filter(comment => comment.status === 'stale');
  }
  async function submitAllComments() {
    if (state2.archived) return {
      ok: false,
      reason: 'archived',
      staleCommentIds: [],
      submittedCount: 0
    };
    if (state2.activeEditor && state2.activeEditor.text.trim().length > 0) {
      saveDraftComment();
    }
    fn3();
    const comments = pendingComments();
    if (comments.length === 0) return {
      ok: false,
      reason: 'empty_comments',
      staleCommentIds: [],
      submittedCount: 0
    };
    const value = comments.filter(comment => comment.status === 'stale');
    if (value.length > 0) return {
      ok: false,
      reason: 'stale_comments',
      staleCommentIds: value.map(item => item.id),
      submittedCount: 0
    };
    const promptText = fn_Zx(comments);
    state2.submitting = true;
    try {
      await arg.onSubmitBatch?.({
        sessionId: state2.sessionId,
        comments,
        promptText
      });
      const iSOString = new Date().toISOString(),
        set21 = new Set(comments.map(comment => comment.id));
      return state2.comments = state2.comments.map(comment => set21.has(comment.id) ? {
        ...comment,
        status: 'submitted',
        updatedAt: iSOString
      } : comment), state2.lastSubmittedPrompt = promptText, {
        ok: true,
        submittedCount: comments.length,
        promptText,
        comments: state2.comments.filter(comment => set21.has(comment.id))
      };
    } finally {
      state2.submitting = false;
    }
  }
  async function handleKeydown(arg2) {
    return arg2.key === 'Escape' && state2.activeEditor ? (cancelCommentEditor(), {
      action: 'cancelled'
    }) : fn_Yx(arg2) ? {
      action: 'submitted_batch',
      result: await submitAllComments()
    } : state2.activeEditor && fn_Xx(arg2) ? {
      action: 'saved_draft',
      comment: saveDraftComment()
    } : {
      action: 'none'
    };
  }
  return {
    state: state2,
    selectedFile,
    pendingComments,
    staleComments,
    loadSnapshot,
    openFromStatsBadge,
    openFromPanelEntry,
    selectFile,
    hoverLine,
    focusLine,
    isAddCommentVisible,
    openCommentEditor,
    setEditorText,
    cancelCommentEditor,
    saveDraftComment,
    editComment,
    deleteComment,
    relocateComment,
    submitAllComments,
    handleKeydown
  };
}
