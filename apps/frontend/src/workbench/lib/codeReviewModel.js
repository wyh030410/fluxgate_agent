import { fn_ia } from "@/workbench/lib/usagePopover.js";

export function normalizeFilePath(arg) {
  let value = (arg ?? '').trim().replace(/\\/g, '/');
  for (value = value.replace(/^`+|`+$/g, '').trim(), value.startsWith('./') && (value = value.slice(2)), (value.startsWith('a/') || value.startsWith('b/')) && (value = value.slice(2)); value.startsWith('/');) {
    value = value.slice(1);
  }
  return value;
}

export function fn_oo(arg, arg2) {
  const side = arg.side === 'old' ? 'old' : 'new',
    lineNumber = typeof arg.lineNumber == 'number' && Number.isInteger(arg.lineNumber) && arg.lineNumber >= 1 ? arg.lineNumber : null,
    value = normalizeFilePath(arg.filePath),
    value2 = arg2?.files?.find(arg3 => normalizeFilePath(arg3.path) === value || normalizeFilePath(arg3.oldPath) === value || normalizeFilePath(arg3.newPath) === value) ?? null;
  if (!value2) return {
    inCurrentDiff: false,
    unlocatableReason: 'file_not_in_diff',
    side,
    lineNumber,
    hunkHeader: null,
    lineContent: null,
    fileDiffVersion: null
  };
  if (value2.isBinary) return {
    inCurrentDiff: false,
    unlocatableReason: 'binary_file',
    side,
    lineNumber,
    hunkHeader: null,
    lineContent: null,
    fileDiffVersion: value2.diffVersion
  };
  if (lineNumber === null) return {
    inCurrentDiff: false,
    unlocatableReason: 'line_not_in_diff',
    side,
    lineNumber: null,
    hunkHeader: null,
    lineContent: null,
    fileDiffVersion: value2.diffVersion
  };
  const value3 = fn_ia(value2, side, lineNumber);
  if (value3) return {
    inCurrentDiff: true,
    unlocatableReason: null,
    side,
    lineNumber,
    hunkHeader: value3.hunkHeader,
    lineContent: value3.line.content,
    fileDiffVersion: value2.diffVersion
  };
  if (!arg.side) {
    const side2 = side === 'new' ? 'old' : 'new',
      value4 = fn_ia(value2, side2, lineNumber);
    if (value4) return {
      inCurrentDiff: true,
      unlocatableReason: null,
      side: side2,
      lineNumber,
      hunkHeader: value4.hunkHeader,
      lineContent: value4.line.content,
      fileDiffVersion: value2.diffVersion
    };
  }
  return {
    inCurrentDiff: false,
    unlocatableReason: 'line_not_in_diff',
    side,
    lineNumber,
    hunkHeader: null,
    lineContent: null,
    fileDiffVersion: value2.diffVersion
  };
}

export function fn_cd(arg, arg2) {
  const map2 = new Map();
  for (const item of arg) {
    const value = map2.get(item.filePath) ?? [];
    value.push(item);
    map2.set(item.filePath, value);
  }
  const list = [];
  for (const [filePath, findings] of map2.entries()) {
    const value = normalizeFilePath(filePath),
      value2 = arg2?.files?.find(arg3 => normalizeFilePath(arg3.path) === value) ?? null;
    list.push({
      filePath,
      inCurrentDiff: value2 !== null && !value2.isBinary,
      fileDiffVersion: value2?.diffVersion ?? null,
      totalCount: findings.length,
      openCount: findings.filter(finding => finding.status === 'open').length,
      fixedCount: findings.filter(finding => finding.status === 'fixed' || finding.status === 'fix_requested').length,
      dismissedCount: findings.filter(finding => finding.status === 'dismissed').length,
      unlocatableCount: findings.filter(finding => !finding.inCurrentDiff).length,
      findings
    });
  }
  return list;
}

export function fn_fd(arg, arg2) {
  let openCount = 0,
    fixedCount = 0,
    dismissedCount = 0,
    locatableCount = 0,
    unlocatableCount = 0;
  for (const item of arg) {
    if (item.status === 'open') {
      openCount += 1;
    } else {
      if (item.status === 'fixed' || item.status === 'fix_requested') {
        fixedCount += 1;
      } else {
        if (item.status === 'dismissed') {
          dismissedCount += 1;
        }
      }
    }
    if (item.inCurrentDiff) {
      locatableCount += 1;
    } else {
      unlocatableCount += 1;
    }
  }
  return {
    totalCount: arg.length,
    openCount,
    fixedCount,
    dismissedCount,
    locatableCount,
    unlocatableCount,
    fileCount: arg2.length
  };
}

export function fn_vd(arg) {
  const value = arg.lineNumber !== null ? `\u7B2C ${arg.lineNumber} \u884C\uFF08${arg.side === 'old' ? '原文件行' : '新文件行'}\uFF0C\u7248\u672C \`${arg.originDiffVersion}\`\uFF09` : `\u6587\u4EF6\u7EA7\u95EE\u9898\uFF08\u7248\u672C \`${arg.originDiffVersion}\`\uFF09`,
    list = ['请修复以下单项本地代码审查问题（Fix this one）：', '', `### \`${arg.filePath}\``, `- **[${arg.severity.toUpperCase()}] ${arg.title}**\uFF08${value}\uFF0C\u95EE\u9898 ID \`${arg.id}\`\uFF09`, `  \u8BF4\u660E\uFF1A${arg.description}`];
  return arg.suggestion && arg.suggestion.trim() && list.push(`  \u5EFA\u8BAE\u4FEE\u590D\uFF1A${arg.suggestion.trim()}`), list.join(`
`);
}

export function fn_pd(arg) {
  const map2 = new Map();
  for (const item of arg) {
    const value = map2.get(item.filePath) ?? [];
    value.push(item);
    map2.set(item.filePath, value);
  }
  const list = [`\u8BF7\u4FEE\u590D\u4EE5\u4E0B\u5168\u90E8\u672A\u5173\u95ED\u7684\u672C\u5730\u4EE3\u7801\u5BA1\u67E5\u95EE\u9898\uFF08Apply fixes\uFF0C\u5171 ${arg.length} \u9879\uFF09\uFF1A`];
  for (const [item, item2] of map2.entries()) {
    list.push(`
### \`${item}\``);
    for (const item3 of item2) {
      const value = item3.lineNumber !== null ? `\u7B2C ${item3.lineNumber} \u884C\uFF08${item3.side === 'old' ? '原文件行' : '新文件行'}\uFF0C\u7248\u672C \`${item3.originDiffVersion}\`\uFF09` : `\u6587\u4EF6\u7EA7\u95EE\u9898\uFF08\u7248\u672C \`${item3.originDiffVersion}\`\uFF09`;
      list.push(`- **[${item3.severity.toUpperCase()}] ${item3.title}**\uFF08${value}\uFF0C\u95EE\u9898 ID \`${item3.id}\`\uFF09`);
      list.push(`  \u8BF4\u660E\uFF1A${item3.description}`);
      if (item3.suggestion && item3.suggestion.trim()) {
        list.push(`  \u5EFA\u8BAE\u4FEE\u590D\uFF1A${item3.suggestion.trim()}`);
      }
    }
  }
  return list.join(`
`);
}

export function fn_codeReview(arg) {
  let count = 1;
  const fn = arg2 => globalThis.crypto?.randomUUID?.() ?? `${arg2}-${count++}`,
    reviewId = arg.reviewId ?? fn('review-run'),
    sessionId = arg.sessionId ?? arg.diffSnapshot?.sessionId ?? 'session-1',
    accountId = arg.accountId ?? 'local:default',
    createdAt = new Date().toISOString(),
    originDiffVersion = arg.diffSnapshot?.diffVersion ?? 'empty-v0';
  if (!arg.diffSnapshot || arg.diffSnapshot.isEmpty || arg.diffSnapshot.files.length === 0) {
    const counts2 = {
      totalCount: 0,
      openCount: 0,
      fixedCount: 0,
      dismissedCount: 0,
      locatableCount: 0,
      unlocatableCount: 0,
      fileCount: 0
    };
    return {
      id: reviewId,
      accountId,
      sessionId,
      reviewScope: 'local',
      isCloudService: false,
      commandText: arg.commandText ?? '/code-review',
      status: 'no_changes',
      isEmptyDiff: true,
      summary: arg.summary?.trim() || '当前工作区没有未提交的代码改动（无差异），无需执行本地代码审查。',
      originDiffVersion,
      latestDiffVersion: originDiffVersion,
      triggerMessageId: null,
      lastFixMessageId: null,
      createdAt,
      updatedAt: createdAt,
      counts: counts2,
      findings: [],
      fileGroups: []
    };
  }
  const findings = (arg.findings ?? []).map((finding, index) => {
      const filePath = normalizeFilePath(finding.filePath),
        value = fn_oo({
          filePath,
          side: finding.side,
          lineNumber: finding.lineNumber
        }, arg.diffSnapshot),
        fileDiffVersion = value.fileDiffVersion ?? originDiffVersion;
      return {
        id: finding.id ?? fn('review-finding'),
        reviewId,
        accountId,
        sessionId,
        ordinal: index + 1,
        filePath,
        side: value.side,
        lineNumber: value.lineNumber,
        endLineNumber: finding.endLineNumber ?? null,
        severity: finding.severity ?? 'medium',
        title: finding.title.trim(),
        description: finding.description.trim(),
        suggestion: finding.suggestion ?? null,
        codeSnippet: finding.codeSnippet ?? null,
        originDiffVersion: fileDiffVersion,
        currentDiffVersion: fileDiffVersion,
        resolvedDiffVersion: null,
        inCurrentDiff: value.inCurrentDiff,
        unlocatableReason: value.unlocatableReason,
        hunkHeader: value.hunkHeader,
        lineContent: value.lineContent,
        status: 'open',
        fixMessageId: null,
        dismissedAt: null,
        resolvedAt: null,
        statusHistory: [{
          status: 'open',
          at: createdAt,
          diffVersion: fileDiffVersion,
          messageId: null,
          note: 'reported_by_code_review'
        }],
        createdAt,
        updatedAt: createdAt
      };
    }),
    fileGroups = fn_cd(findings, arg.diffSnapshot),
    counts = fn_fd(findings, fileGroups),
    summary = arg.summary?.trim() || `\u672C\u5730\u4EE3\u7801\u5BA1\u67E5\u5B8C\u6210\uFF1A\u5728 ${fileGroups.length} \u4E2A\u6587\u4EF6\u4E2D\u53D1\u73B0 ${findings.length} \u9879\u95EE\u9898\u3002`;
  return {
    id: reviewId,
    accountId,
    sessionId,
    reviewScope: 'local',
    isCloudService: false,
    commandText: arg.commandText ?? '/code-review',
    status: 'completed',
    isEmptyDiff: false,
    summary,
    originDiffVersion,
    latestDiffVersion: originDiffVersion,
    triggerMessageId: null,
    lastFixMessageId: null,
    createdAt,
    updatedAt: createdAt,
    counts,
    findings,
    fileGroups
  };
}
