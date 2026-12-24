import { fn_oo, fn_pd, fn_vd, normalizeFilePath } from "@/workbench/lib/codeReviewModel.js";
import { const_hd, fn_Eo, fn_bd, fn_md, fn_uC, plannedSubagentCount } from "@/workbench/lib/deepReviewModel.js";

export function fn_deepReview(arg = {}) {
  let diffController = arg.diffController ?? null,
    count = 1;
  const fn = arg2 => globalThis.crypto?.randomUUID?.() ?? `${arg2}-${count++}`,
    state2 = (arg.wrapState ?? (arg2 => arg2))({
      sessionId: arg.sessionId ?? 'session-1',
      accountId: arg.accountId ?? 'local:default',
      archived: arg.archived ?? false,
      parentPermissionMode: arg.parentPermissionMode ?? 'default',
      confirmDialogOpen: false,
      pendingArgs: '',
      showRawFindings: false,
      stopping: false,
      deepReview: null,
      diffSnapshot: null,
      walkthroughActive: false,
      walkthroughIndex: 0,
      submittingSingleId: null,
      applyingFixes: false
    });
  function connectDiffController(arg2) {
    diffController = arg2;
  }
  function fn2(status, summary) {
    const iSOString = new Date().toISOString(),
      diffVersion = state2.diffSnapshot?.diffVersion ?? 'empty-v0',
      isEmptyDiff = !state2.diffSnapshot || state2.diffSnapshot.isEmpty || state2.diffSnapshot.files.length === 0;
    return {
      id: state2.deepReview?.id ?? fn('deep-review'),
      accountId: state2.accountId,
      sessionId: state2.sessionId,
      linkedReviewId: null,
      reviewScope: 'local_deep',
      isCloudService: false,
      isUltrareview: false,
      commandText: state2.pendingArgs ? `/deep-review ${state2.pendingArgs}` : '/deep-review',
      status,
      usageConfirmed: status !== 'pending_confirmation' && status !== 'cancelled',
      plannedSubagentCount,
      startedSubagentCount: 0,
      isIncomplete: false,
      isEmptyDiff,
      autoAppliedFixes: false,
      summary,
      originDiffVersion: diffVersion,
      latestDiffVersion: diffVersion,
      lastFixMessageId: null,
      stopElapsedMs: null,
      createdAt: iSOString,
      updatedAt: iSOString,
      counts: {
        totalCount: 0,
        openCount: 0,
        fixedCount: 0,
        dismissedCount: 0,
        locatableCount: 0,
        unlocatableCount: 0,
        fileCount: 0,
        rawTotalCount: 0,
        dedupedCount: 0
      },
      concurrency: {
        plannedSubagentCount,
        startedSubagentCount: 0,
        completedSubagentCount: 0,
        failedSubagentCount: 0,
        stoppedSubagentCount: 0,
        overlappingPairCount: 0,
        maxConcurrentSubagents: 0,
        hasParallelOverlap: false
      },
      subagents: [],
      findings: [],
      rawFindings: [],
      fileGroups: []
    };
  }
  function openConfirmDialog(arg2) {
    return arg2?.diffSnapshot !== undefined && (state2.diffSnapshot = arg2.diffSnapshot), state2.pendingArgs = (arg2?.args ?? '').trim(), state2.confirmDialogOpen = true, state2.deepReview = fn2('pending_confirmation', `\u51C6\u5907\u542F\u52A8\u672C\u5730\u6DF1\u5EA6\u5BA1\u67E5\uFF1A\u5C06\u5E76\u884C\u8FD0\u884C ${plannedSubagentCount} \u4E2A\u53EA\u8BFB\u5BA1\u67E5\u5B50\u4EE3\u7406\uFF0C\u4F1A\u6D88\u8017\u8F83\u591A\u6A21\u578B\u7528\u91CF\u3002`), state2.deepReview;
  }
  async function cancelConfirmation() {
    state2.confirmDialogOpen = false;
    const deepReview = fn2('cancelled', '已取消本地深度审查确认：未启动任何审查子代理（启动代理数 0）。');
    return state2.deepReview = deepReview, await arg.onCancelConfirm?.({
      sessionId: state2.sessionId,
      deepReviewId: deepReview.id
    }), deepReview;
  }
  function fn3() {
    if (!state2.deepReview) return;
    const findings2 = state2.deepReview.findings.map(finding => {
        if (!state2.diffSnapshot) return finding;
        const value = fn_oo({
            filePath: finding.filePath,
            side: finding.side,
            lineNumber: finding.lineNumber
          }, state2.diffSnapshot),
          fileDiffVersion = value.fileDiffVersion ?? state2.diffSnapshot.diffVersion;
        let unlocatableReason = value.unlocatableReason;
        return !value.inCurrentDiff && unlocatableReason === 'line_not_in_diff' && finding.inCurrentDiff && fileDiffVersion !== finding.originDiffVersion && (unlocatableReason = 'diff_outdated'), {
          ...finding,
          currentDiffVersion: fileDiffVersion,
          inCurrentDiff: value.inCurrentDiff,
          unlocatableReason,
          hunkHeader: value.hunkHeader ?? finding.hunkHeader,
          lineContent: value.lineContent ?? finding.lineContent
        };
      }),
      fileGroups = fn_md(findings2, state2.diffSnapshot),
      counts = fn_bd(findings2, state2.deepReview.rawFindings, fileGroups),
      concurrency = fn_Eo(state2.deepReview.subagents, state2.deepReview.plannedSubagentCount);
    state2.deepReview = {
      ...state2.deepReview,
      latestDiffVersion: state2.diffSnapshot?.diffVersion ?? state2.deepReview.latestDiffVersion,
      findings: findings2,
      fileGroups,
      counts,
      concurrency
    };
  }
  function loadDeepReview(arg2, diffSnapshot) {
    if (diffSnapshot !== undefined) {
      state2.diffSnapshot = diffSnapshot;
    }
    state2.sessionId = arg2.sessionId;
    state2.accountId = arg2.accountId;
    state2.confirmDialogOpen = arg2.status === 'pending_confirmation';
    state2.deepReview = {
      ...arg2,
      subagents: arg2.subagents.map(subagent => ({
        ...subagent
      })),
      rawFindings: arg2.rawFindings.map(rawFinding => ({
        ...rawFinding
      })),
      findings: arg2.findings.map(finding => ({
        ...finding,
        sources: [...(finding.sources ?? [])],
        directions: [...(finding.directions ?? [])],
        statusHistory: [...(finding.statusHistory ?? [])]
      }))
    };
    fn3();
    if (state2.walkthroughIndex >= state2.deepReview.findings.length) {
      state2.walkthroughIndex = 0;
    }
  }
  function updateDiffSnapshot(diffSnapshot) {
    state2.diffSnapshot = diffSnapshot;
    fn3();
  }
  async function confirmAndStart(arg2) {
    if (arg2?.diffSnapshot !== undefined) {
      state2.diffSnapshot = arg2.diffSnapshot;
    }
    state2.confirmDialogOpen = false;
    const deepReviewId = state2.deepReview?.id ?? fn('deep-review'),
      createdAt = new Date().toISOString(),
      diffVersion = state2.diffSnapshot?.diffVersion ?? 'empty-v0';
    if ((!state2.diffSnapshot || state2.diffSnapshot.isEmpty || state2.diffSnapshot.files.length === 0) && !arg2?.subagentResults) {
      const deepReview = fn2('no_changes', '当前工作区没有未提交的代码改动（无差异），无需启动本地深度审查子代理。');
      return deepReview.usageConfirmed = true, deepReview.isEmptyDiff = true, state2.deepReview = deepReview, deepReview;
    }
    if (await arg.onConfirmStart?.({
      sessionId: state2.sessionId,
      deepReviewId,
      args: state2.pendingArgs
    }), !arg2?.subagentResults) {
      const startedAtMs = Date.now(),
        subagents2 = const_hd.map((direction, index) => ({
          id: fn(`subagent-${direction}`),
          deepReviewId,
          accountId: state2.accountId,
          sessionId: state2.sessionId,
          direction,
          title: direction,
          status: 'running',
          engineSessionId: `engine-sub-${index + 1}`,
          parentPermissionMode: state2.parentPermissionMode,
          effectivePermissionMode: 'plan',
          readOnly: true,
          exceedsParentPermission: false,
          modifiedSystemPreset: false,
          startedAt: createdAt,
          endedAt: null,
          startedAtMs,
          endedAtMs: null,
          durationMs: null,
          rawFindingCount: 0,
          summary: null,
          errorCode: null,
          errorMessage: null
        })),
        deepReview = fn2('running', '正在并行执行本地深度审查…');
      return deepReview.id = deepReviewId, deepReview.usageConfirmed = true, deepReview.startedSubagentCount = subagents2.length, deepReview.subagents = subagents2, state2.deepReview = deepReview, deepReview;
    }
    const value = Date.now(),
      subagents = [],
      rawFindings2 = [];
    let count2 = 1;
    for (const [item, item2] of arg2.subagentResults.entries()) {
      const subagentId = fn(`subagent-${item2.direction}`),
        status2 = item2.status ?? 'completed',
        startedAtMs = item2.startedAtMs ?? value + item * 5,
        endedAtMs = item2.endedAtMs ?? value + 120 + item * 10,
        value7 = status2 === 'completed' ? item2.findings ?? [] : [];
      subagents.push({
        id: subagentId,
        deepReviewId,
        accountId: state2.accountId,
        sessionId: state2.sessionId,
        direction: item2.direction,
        title: item2.direction,
        status: status2,
        engineSessionId: `engine-sub-${item + 1}`,
        parentPermissionMode: state2.parentPermissionMode,
        effectivePermissionMode: 'plan',
        readOnly: true,
        exceedsParentPermission: false,
        modifiedSystemPreset: false,
        startedAt: new Date(startedAtMs).toISOString(),
        endedAt: new Date(endedAtMs).toISOString(),
        startedAtMs,
        endedAtMs,
        durationMs: Math.max(1, endedAtMs - startedAtMs),
        rawFindingCount: value7.length,
        summary: status2 === 'failed' ? item2.errorMessage ?? '执行失败' : `\u5B8C\u6210\uFF08${value7.length} \u9879\uFF09`,
        errorCode: status2 === 'failed' ? 'SUBAGENT_FAILED' : null,
        errorMessage: status2 === 'failed' ? item2.errorMessage ?? 'Subagent failed' : null
      });
      for (const item3 of value7) {
        rawFindings2.push({
          id: item3.id ?? fn('raw-finding'),
          deepReviewId,
          subagentId,
          accountId: state2.accountId,
          sessionId: state2.sessionId,
          direction: item2.direction,
          ordinal: count2++,
          filePath: normalizeFilePath(item3.filePath),
          side: item3.side === 'old' ? 'old' : 'new',
          lineNumber: item3.lineNumber ?? null,
          endLineNumber: item3.endLineNumber ?? null,
          severity: item3.severity ?? 'medium',
          title: item3.title.trim(),
          description: item3.description.trim(),
          suggestion: item3.suggestion ?? null,
          codeSnippet: item3.codeSnippet ?? null,
          mergedIntoFindingId: null,
          isDuplicate: false,
          dedupReason: 'canonical',
          createdAt
        });
      }
    }
    const value2 = fn_uC({
        deepReviewId,
        accountId: state2.accountId,
        sessionId: state2.sessionId,
        rawFindings: rawFindings2,
        diffSnapshot: state2.diffSnapshot
      }),
      concurrency = fn_Eo(subagents, plannedSubagentCount),
      value3 = subagents.some(subagent => subagent.status === 'failed'),
      value4 = subagents.some(subagent => subagent.status === 'completed'),
      value5 = subagents.some(subagent => subagent.status === 'stopped');
    let status = 'completed',
      isIncomplete = false;
    if (value5) {
      status = 'stopped';
      isIncomplete = true;
    } else {
      if (value3 && value4) {
        status = 'incomplete';
        isIncomplete = true;
      } else {
        if (value3 && !value4) {
          status = 'failed';
          isIncomplete = true;
        }
      }
    }
    const value6 = {
      id: deepReviewId,
      accountId: state2.accountId,
      sessionId: state2.sessionId,
      linkedReviewId: null,
      reviewScope: 'local_deep',
      isCloudService: false,
      isUltrareview: false,
      commandText: state2.pendingArgs ? `/deep-review ${state2.pendingArgs}` : '/deep-review',
      status,
      usageConfirmed: true,
      plannedSubagentCount,
      startedSubagentCount: subagents.length,
      isIncomplete,
      isEmptyDiff: false,
      autoAppliedFixes: false,
      summary: isIncomplete ? `\u672C\u5730\u6DF1\u5EA6\u5BA1\u67E5\u4E0D\u5B8C\u6574\uFF08${concurrency.completedSubagentCount}/${plannedSubagentCount} \u5B8C\u6210\uFF09\uFF1A\u4FDD\u7559 ${value2.findings.length} \u9879\u53BB\u91CD\u7ED3\u679C\u3002` : `\u672C\u5730\u6DF1\u5EA6\u5BA1\u67E5\u5B8C\u6210\uFF1A\u539F\u59CB ${value2.rawFindings.length} \u9879\u53BB\u91CD\u5F52\u5E76\u4E3A ${value2.findings.length} \u9879\u95EE\u9898\u3002`,
      originDiffVersion: diffVersion,
      latestDiffVersion: diffVersion,
      lastFixMessageId: null,
      stopElapsedMs: null,
      createdAt,
      updatedAt: createdAt,
      counts: value2.counts,
      concurrency,
      subagents,
      findings: value2.findings,
      rawFindings: value2.rawFindings,
      fileGroups: value2.fileGroups
    };
    return loadDeepReview(value6, state2.diffSnapshot), state2.deepReview;
  }
  async function stopDeepReview() {
    if (!state2.deepReview) return null;
    state2.stopping = true;
    const value = Date.now();
    try {
      await arg.onStopDeepReview?.({
        sessionId: state2.sessionId,
        deepReviewId: state2.deepReview.id
      });
      const value2 = Date.now(),
        stopElapsedMs = Math.max(1, value2 - value),
        subagents = state2.deepReview.subagents.map(subagent => {
          if (subagent.status === 'running' || subagent.status === 'pending') {
            const startedAtMs = subagent.startedAtMs ?? value;
            return {
              ...subagent,
              status: 'stopped',
              endedAt: new Date(value2).toISOString(),
              endedAtMs: Math.max(startedAtMs + 1, value2),
              durationMs: Math.max(1, value2 - startedAtMs)
            };
          }
          return subagent;
        });
      return state2.deepReview = {
        ...state2.deepReview,
        status: 'stopped',
        isIncomplete: true,
        stopElapsedMs,
        subagents,
        concurrency: fn_Eo(subagents, state2.deepReview.plannedSubagentCount)
      }, state2.deepReview;
    } finally {
      state2.stopping = false;
    }
  }
  function toggleRawFindings(arg2) {
    return state2.showRawFindings = typeof arg2 == 'boolean' ? arg2 : !state2.showRawFindings, state2.showRawFindings;
  }
  function findings() {
    return state2.deepReview?.findings ?? [];
  }
  function rawFindings() {
    return state2.deepReview?.rawFindings ?? [];
  }
  function openFindings() {
    return findings().filter(item => item.status === 'open');
  }
  function dismissedFindings() {
    return findings().filter(item => item.status === 'dismissed');
  }
  function fixedFindings() {
    return findings().filter(item => item.status === 'fixed' || item.status === 'fix_requested');
  }
  function walkthroughState() {
    const value = findings(),
      totalSteps = value.length;
    if (totalSteps === 0) return {
      active: state2.walkthroughActive,
      currentIndex: 0,
      currentStep: 0,
      totalSteps: 0,
      stepLabel: '0 / 0',
      hasPrev: false,
      hasNext: false,
      currentFinding: null,
      locatedInDiff: false,
      unlocatableReason: null
    };
    const currentIndex = Math.max(0, Math.min(state2.walkthroughIndex, totalSteps - 1)),
      currentFinding = value[currentIndex],
      currentStep = currentIndex + 1;
    return {
      active: state2.walkthroughActive,
      currentIndex,
      currentStep,
      totalSteps,
      stepLabel: `${currentStep} / ${totalSteps}`,
      hasPrev: currentIndex > 0,
      hasNext: currentIndex < totalSteps - 1,
      currentFinding,
      locatedInDiff: currentFinding.inCurrentDiff,
      unlocatableReason: currentFinding.unlocatableReason
    };
  }
  function fn4() {
    const value = walkthroughState(),
      currentFinding = value.currentFinding;
    return currentFinding && diffController && (diffController.openFromPanelEntry('panel-button', currentFinding.filePath), diffController.selectFile(currentFinding.filePath), currentFinding.inCurrentDiff && currentFinding.lineNumber !== null ? (diffController.focusLine(currentFinding.filePath, currentFinding.side, currentFinding.lineNumber), diffController.hoverLine?.(currentFinding.filePath, currentFinding.side, currentFinding.lineNumber)) : diffController.focusLine(currentFinding.filePath, currentFinding.side, null)), arg.onNavigateDiff?.(value), value;
  }
  function startWalkthrough(arg2) {
    const value = findings();
    if (value.length === 0) return state2.walkthroughActive = false, state2.walkthroughIndex = 0, walkthroughState();
    if (state2.walkthroughActive = true, typeof arg2 == 'number') {
      state2.walkthroughIndex = Math.max(0, Math.min(arg2, value.length - 1));
    } else if (typeof arg2 == 'string') {
      const index = value.findIndex(item => item.id === arg2);
      state2.walkthroughIndex = index >= 0 ? index : 0;
    } else {
      state2.walkthroughIndex = 0;
    }
    return fn4();
  }
  function nextFinding() {
    const value = findings();
    return value.length === 0 ? walkthroughState() : (state2.walkthroughActive = true, state2.walkthroughIndex < value.length - 1 && (state2.walkthroughIndex += 1), fn4());
  }
  function prevFinding() {
    return findings().length === 0 ? walkthroughState() : (state2.walkthroughActive = true, state2.walkthroughIndex > 0 && (state2.walkthroughIndex -= 1), fn4());
  }
  function stopWalkthrough() {
    state2.walkthroughActive = false;
  }
  async function dismissFinding(arg2) {
    if (state2.archived || !state2.deepReview) return null;
    const finding = state2.deepReview.findings.find(finding2 => finding2.id === arg2);
    if (!finding) return null;
    const iSOString = new Date().toISOString(),
      diffVersion = state2.diffSnapshot?.diffVersion ?? state2.deepReview.latestDiffVersion;
    return finding.status = 'dismissed', finding.dismissedAt = iSOString, finding.updatedAt = iSOString, finding.statusHistory = [...finding.statusHistory, {
      status: 'dismissed',
      at: iSOString,
      diffVersion,
      messageId: null,
      note: 'dismissed_by_user'
    }], fn3(), await arg.onDismissFinding?.({
      sessionId: state2.sessionId,
      reviewId: state2.deepReview.id,
      finding
    }), finding;
  }
  function reopenFinding(arg2) {
    if (state2.archived || !state2.deepReview) return null;
    const value = state2.deepReview.findings.find(finding => finding.id === arg2);
    if (!value) return null;
    const iSOString = new Date().toISOString(),
      diffVersion = state2.diffSnapshot?.diffVersion ?? state2.deepReview.latestDiffVersion;
    return value.status = 'open', value.dismissedAt = null, value.updatedAt = iSOString, value.statusHistory = [...value.statusHistory, {
      status: 'open',
      at: iSOString,
      diffVersion,
      messageId: null,
      note: 'reopened_by_user'
    }], fn3(), value;
  }
  async function fixFinding(submittingSingleId) {
    if (state2.archived) return {
      ok: false,
      reason: 'archived',
      submittedCount: 0
    };
    if (!state2.deepReview) return {
      ok: false,
      reason: 'not_found',
      submittedCount: 0
    };
    const finding = state2.deepReview.findings.find(finding2 => finding2.id === submittingSingleId);
    if (!finding) return {
      ok: false,
      reason: 'not_found',
      submittedCount: 0
    };
    if (finding.status === 'fixed') return {
      ok: false,
      reason: 'already_fixed',
      submittedCount: 0
    };
    const promptText = fn_vd(finding);
    state2.submittingSingleId = submittingSingleId;
    try {
      await arg.onFixSingleFinding?.({
        sessionId: state2.sessionId,
        reviewId: state2.deepReview.id,
        finding,
        promptText
      });
      const iSOString = new Date().toISOString(),
        diffVersion = state2.diffSnapshot?.diffVersion ?? state2.deepReview.latestDiffVersion;
      return finding.status = 'fixed', finding.resolvedAt = iSOString, finding.resolvedDiffVersion = diffVersion, finding.updatedAt = iSOString, finding.statusHistory = [...finding.statusHistory, {
        status: 'fixed',
        at: iSOString,
        diffVersion,
        messageId: null,
        note: 'fix_this_one'
      }], fn3(), {
        ok: true,
        finding,
        promptText,
        submittedCount: 1
      };
    } finally {
      state2.submittingSingleId = null;
    }
  }
  async function applyFixes() {
    if (state2.archived) return {
      ok: false,
      reason: 'archived',
      submittedCount: 0
    };
    if (!state2.deepReview) return {
      ok: false,
      reason: 'no_review',
      submittedCount: 0
    };
    const fixedFindings2 = openFindings(),
      skippedFindings = state2.deepReview.findings.filter(finding => finding.status !== 'open');
    if (fixedFindings2.length === 0) return {
      ok: false,
      reason: 'no_open_findings',
      submittedCount: 0
    };
    const promptText = fn_pd(fixedFindings2);
    state2.applyingFixes = true;
    try {
      await arg.onApplyFixes?.({
        sessionId: state2.sessionId,
        reviewId: state2.deepReview.id,
        findings: fixedFindings2,
        skippedFindings,
        promptText
      });
      const iSOString = new Date().toISOString(),
        diffVersion = state2.diffSnapshot?.diffVersion ?? state2.deepReview.latestDiffVersion;
      for (const item of fixedFindings2) {
        item.status = 'fixed';
        item.resolvedAt = iSOString;
        item.resolvedDiffVersion = diffVersion;
        item.updatedAt = iSOString;
        item.statusHistory = [...item.statusHistory, {
          status: 'fixed',
          at: iSOString,
          diffVersion,
          messageId: null,
          note: 'apply_fixes_batch'
        }];
      }
      return fn3(), {
        ok: true,
        submittedCount: fixedFindings2.length,
        fixedFindings: fixedFindings2,
        skippedFindings,
        promptText
      };
    } finally {
      state2.applyingFixes = false;
    }
  }
  return {
    state: state2,
    connectDiffController,
    openConfirmDialog,
    cancelConfirmation,
    confirmAndStart,
    stopDeepReview,
    toggleRawFindings,
    loadDeepReview,
    updateDiffSnapshot,
    findings,
    rawFindings,
    openFindings,
    dismissedFindings,
    fixedFindings,
    walkthroughState,
    startWalkthrough,
    nextFinding,
    prevFinding,
    stopWalkthrough,
    dismissFinding,
    reopenFinding,
    fixFinding,
    applyFixes
  };
}
