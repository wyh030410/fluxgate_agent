import { fn_cd, fn_codeReview, fn_fd, fn_oo, fn_pd, fn_vd, normalizeFilePath } from "@/workbench/lib/codeReviewModel.js";

export function fn_codeReview2(arg = {}) {
  let diffController = arg.diffController ?? null;
  const state2 = {
    sessionId: arg.sessionId ?? 'session-1',
    accountId: arg.accountId ?? 'local:default',
    archived: arg.archived ?? false,
    review: null,
    diffSnapshot: null,
    walkthroughActive: false,
    walkthroughIndex: 0,
    submittingSingleId: null,
    applyingFixes: false,
    lastFixPrompt: null
  };
  function connectDiffController(arg2) {
    diffController = arg2;
  }
  function fn() {
    if (!state2.review) return;
    const findings2 = state2.review.findings.map(finding => {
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
      fileGroups = fn_cd(findings2, state2.diffSnapshot),
      counts = fn_fd(findings2, fileGroups);
    state2.review = {
      ...state2.review,
      latestDiffVersion: state2.diffSnapshot?.diffVersion ?? state2.review.latestDiffVersion,
      findings: findings2,
      fileGroups,
      counts
    };
  }
  function loadReview(arg2, diffSnapshot) {
    if (diffSnapshot !== undefined) {
      state2.diffSnapshot = diffSnapshot;
    }
    state2.sessionId = arg2.sessionId;
    state2.accountId = arg2.accountId;
    state2.review = {
      ...arg2,
      findings: arg2.findings.map(finding => ({
        ...finding,
        statusHistory: [...(finding.statusHistory ?? [])]
      }))
    };
    fn();
    if (state2.walkthroughIndex >= state2.review.findings.length) {
      state2.walkthroughIndex = 0;
    }
  }
  function updateDiffSnapshot(diffSnapshot) {
    state2.diffSnapshot = diffSnapshot;
    fn();
  }
  function runLocalReview(arg2) {
    state2.diffSnapshot = arg2.diffSnapshot;
    const value = fn_codeReview({
      sessionId: state2.sessionId,
      accountId: state2.accountId,
      commandText: arg2.commandText ?? '/code-review',
      summary: arg2.summary,
      diffSnapshot: arg2.diffSnapshot,
      findings: arg2.findings
    });
    return loadReview(value, arg2.diffSnapshot), state2.review;
  }
  function findings() {
    return state2.review?.findings ?? [];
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
  function fn2() {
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
    return fn2();
  }
  function nextFinding(arg2) {
    const value = findings();
    return value.length === 0 ? walkthroughState() : (state2.walkthroughActive = true, state2.walkthroughIndex < value.length - 1 ? state2.walkthroughIndex += 1 : arg2?.wrap && (state2.walkthroughIndex = 0), fn2());
  }
  function prevFinding(arg2) {
    const value = findings();
    return value.length === 0 ? walkthroughState() : (state2.walkthroughActive = true, state2.walkthroughIndex > 0 ? state2.walkthroughIndex -= 1 : arg2?.wrap && (state2.walkthroughIndex = value.length - 1), fn2());
  }
  function goToFinding(arg2) {
    return startWalkthrough(arg2);
  }
  function stopWalkthrough() {
    state2.walkthroughActive = false;
  }
  async function dismissFinding(arg2) {
    if (state2.archived || !state2.review) return null;
    const index = state2.review.findings.findIndex(finding2 => finding2.id === arg2);
    if (index < 0) return null;
    const value = state2.review.findings[index],
      iSOString = new Date().toISOString(),
      diffVersion = state2.diffSnapshot?.diffVersion ?? state2.review.latestDiffVersion,
      finding = {
        ...value,
        status: 'dismissed',
        dismissedAt: iSOString,
        updatedAt: iSOString,
        statusHistory: [...value.statusHistory, {
          status: 'dismissed',
          at: iSOString,
          diffVersion,
          messageId: null,
          note: 'dismissed_by_user'
        }]
      };
    return state2.review.findings[index] = finding, fn(), await arg.onDismissFinding?.({
      sessionId: state2.sessionId,
      reviewId: state2.review.id,
      finding
    }), state2.review.findings[index];
  }
  function reopenFinding(arg2) {
    if (state2.archived || !state2.review) return null;
    const index = state2.review.findings.findIndex(finding => finding.id === arg2);
    if (index < 0) return null;
    const value = state2.review.findings[index],
      iSOString = new Date().toISOString(),
      diffVersion = state2.diffSnapshot?.diffVersion ?? state2.review.latestDiffVersion,
      value2 = {
        ...value,
        status: 'open',
        dismissedAt: null,
        updatedAt: iSOString,
        statusHistory: [...value.statusHistory, {
          status: 'open',
          at: iSOString,
          diffVersion,
          messageId: null,
          note: 'reopened_by_user'
        }]
      };
    return state2.review.findings[index] = value2, fn(), state2.review.findings[index];
  }
  async function fixFinding(submittingSingleId) {
    if (state2.archived) return {
      ok: false,
      reason: 'archived',
      submittedCount: 0
    };
    if (!state2.review) return {
      ok: false,
      reason: 'not_found',
      submittedCount: 0
    };
    const index = state2.review.findings.findIndex(finding2 => finding2.id === submittingSingleId);
    if (index < 0) return {
      ok: false,
      reason: 'not_found',
      submittedCount: 0
    };
    const finding = state2.review.findings[index];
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
        reviewId: state2.review.id,
        finding,
        promptText
      });
      const iSOString = new Date().toISOString(),
        diffVersion = state2.diffSnapshot?.diffVersion ?? state2.review.latestDiffVersion,
        value = {
          ...finding,
          status: 'fixed',
          resolvedDiffVersion: diffVersion,
          resolvedAt: iSOString,
          updatedAt: iSOString,
          statusHistory: [...finding.statusHistory, {
            status: 'fixed',
            at: iSOString,
            diffVersion,
            messageId: null,
            note: 'fix_this_one'
          }]
        };
      return state2.review.findings[index] = value, state2.lastFixPrompt = promptText, fn(), {
        ok: true,
        finding: state2.review.findings[index],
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
    if (!state2.review) return {
      ok: false,
      reason: 'no_review',
      submittedCount: 0
    };
    const findings2 = state2.review.findings.filter(finding => finding.status === 'open'),
      skippedFindings = state2.review.findings.filter(finding => finding.status !== 'open');
    if (findings2.length === 0) return {
      ok: false,
      reason: 'no_open_findings',
      submittedCount: 0
    };
    const promptText = fn_pd(findings2);
    state2.applyingFixes = true;
    try {
      await arg.onApplyFixes?.({
        sessionId: state2.sessionId,
        reviewId: state2.review.id,
        findings: findings2,
        skippedFindings,
        promptText
      });
      const iSOString = new Date().toISOString(),
        diffVersion = state2.diffSnapshot?.diffVersion ?? state2.review.latestDiffVersion,
        set21 = new Set(findings2.map(item => item.id));
      state2.review.findings = state2.review.findings.map(finding => set21.has(finding.id) ? {
        ...finding,
        status: 'fixed',
        resolvedDiffVersion: diffVersion,
        resolvedAt: iSOString,
        updatedAt: iSOString,
        statusHistory: [...finding.statusHistory, {
          status: 'fixed',
          at: iSOString,
          diffVersion,
          messageId: null,
          note: 'apply_fixes_batch'
        }]
      } : finding);
      state2.lastFixPrompt = promptText;
      fn();
      const fixedFindings2 = state2.review.findings.filter(finding => set21.has(finding.id)),
        skippedFindings2 = state2.review.findings.filter(finding => !set21.has(finding.id));
      return {
        ok: true,
        submittedCount: fixedFindings2.length,
        fixedFindings: fixedFindings2,
        skippedFindings: skippedFindings2,
        promptText
      };
    } finally {
      state2.applyingFixes = false;
    }
  }
  function findingsForLine(arg2, arg3, arg4) {
    const value = normalizeFilePath(arg2);
    return findings().filter(item => item.inCurrentDiff && normalizeFilePath(item.filePath) === value && item.side === arg3 && item.lineNumber === arg4);
  }
  return {
    state: state2,
    connectDiffController,
    loadReview,
    updateDiffSnapshot,
    runLocalReview,
    findings,
    openFindings,
    dismissedFindings,
    fixedFindings,
    walkthroughState,
    startWalkthrough,
    nextFinding,
    prevFinding,
    goToFinding,
    stopWalkthrough,
    dismissFinding,
    reopenFinding,
    fixFinding,
    applyFixes,
    findingsForLine
  };
}
