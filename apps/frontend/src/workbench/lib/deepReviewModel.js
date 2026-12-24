import { fn_oo, normalizeFilePath } from "@/workbench/lib/codeReviewModel.js";

export const const_hd = ['correctness', 'security', 'maintainability'];

export const plannedSubagentCount = 3;

const const_nC = 3;

const const_sC = 0.35;

const const_aC = /^\/deep-review(?:\s+(.*))?$/is;

export function fn_oC(arg) {
  const value = (arg ?? '').trim(),
    value2 = const_aC.exec(value);
  return value2 ? {
    isDeepReview: true,
    args: (value2[1] ?? '').trim()
  } : {
    isDeepReview: false,
    args: ''
  };
}

const const_yi = {
  high: 4,
  medium: 3,
  low: 2,
  info: 1
};

function fn_lC(arg, arg2) {
  return const_yi[arg] >= const_yi[arg2] ? arg : arg2;
}

const const_iC = [[/漏洞|隐患|风险|问题|缺陷/g, 'issue'], [/缺失|缺少|未做|没有|遗漏/g, 'missing'], [/校验|验证|检查|判断/g, 'check'], [/空值|空指针|未定义|nullable/gi, 'null'], [/注入|injection/gi, 'inject'], [/越界|穿越|traversal/gi, 'traversal'], [/泄漏|泄露|leak/gi, 'leak'], [/异常|错误|error|exception/gi, 'error'], [/边界|boundary|bounds/gi, 'bound'], [/类型|type/gi, 'type'], [/权限|鉴权|认证|auth|permission/gi, 'auth']];

function fn__i(arg) {
  let value = (arg ?? '').toLowerCase().trim();
  for (const [item, item2] of const_iC) {
    value = value.replace(item, ` ${item2} `);
  }
  return value = value.replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), value;
}

function fn_rC(arg, arg2) {
  const value = fn__i(arg),
    value2 = fn__i(arg2);
  if (!value || !value2) return 0;
  if (value === value2) return 1;
  const value3 = value.replace(/\s+/g, ''),
    value4 = value2.replace(/\s+/g, '');
  if (value3 === value4) return 1;
  let count = 0;
  if (value3.length >= 3 && value4.length >= 3 && (value3.includes(value4) || value4.includes(value3))) {
    count = Math.max(0.65, Math.min(value3.length, value4.length) / Math.max(value3.length, value4.length));
  }
  const fn = arg3 => {
      const set21 = new Set();
      for (const item of arg3.split(/\s+/)) if (item) if (/[\u4e00-\u9fff]/.test(item)) {
        const value9 = Array.from(item);
        for (const item2 of value9) {
          set21.add(item2);
        }
        for (let count4 = 0; count4 < value9.length - 1; count4++) {
          set21.add(`${value9[count4]}${value9[count4 + 1]}`);
        }
      } else {
        if (item.length >= 2) {
          set21.add(item);
        }
      }
      return set21;
    },
    value5 = fn(value),
    value6 = fn(value2);
  let count2 = 0;
  if (value5.size > 0 && value6.size > 0) {
    let count4 = 0;
    for (const item of value5) {
      if (value6.has(item)) {
        count4 += 1;
      }
    }
    const value9 = value5.size + value6.size - count4;
    count2 = value9 > 0 ? count4 / value9 : 0;
  }
  const fn2 = arg3 => {
      const value9 = Array.from(arg3);
      if (value9.length <= 1) return new Set(value9);
      const set21 = new Set();
      for (let count4 = 0; count4 < value9.length - 1; count4++) {
        set21.add(`${value9[count4]}${value9[count4 + 1]}`);
      }
      return set21;
    },
    value7 = fn2(value3),
    value8 = fn2(value4);
  let count3 = 0;
  if (value7.size > 0 && value8.size > 0) {
    let count4 = 0;
    for (const item of value7) {
      if (value8.has(item)) {
        count4 += 1;
      }
    }
    count3 = 2 * count4 / (value7.size + value8.size);
  }
  return Math.round(Math.max(count, count2, count3) * 1000) / 1000;
}

function fn_dC(arg, arg2, arg3 = const_nC) {
  const lineNumber = arg.lineNumber,
    value = arg.endLineNumber !== null && arg.endLineNumber !== undefined && lineNumber !== null ? Math.max(lineNumber, arg.endLineNumber) : lineNumber,
    lineNumber2 = arg2.lineNumber,
    value2 = arg2.endLineNumber !== null && arg2.endLineNumber !== undefined && lineNumber2 !== null ? Math.max(lineNumber2, arg2.endLineNumber) : lineNumber2;
  if (lineNumber === null && lineNumber2 === null) return {
    overlaps: true,
    distance: 0
  };
  if (lineNumber === null || lineNumber2 === null || value === null || value2 === null) return {
    overlaps: false,
    distance: null
  };
  const value3 = Math.max(lineNumber, lineNumber2),
    value4 = Math.min(value, value2);
  if (value3 <= value4) return {
    overlaps: true,
    distance: 0
  };
  const distance = value3 - value4;
  return {
    overlaps: distance <= arg3,
    distance
  };
}

export function fn_Eo(arg, plannedSubagentCount2 = plannedSubagentCount) {
  const value = arg.filter(item => item.startedAtMs !== null),
    value2 = arg.filter(item => item.status === 'completed'),
    value3 = arg.filter(item => item.status === 'failed'),
    value4 = arg.filter(item => item.status === 'stopped'),
    value5 = arg.filter(item => typeof item.startedAtMs == 'number' && typeof item.endedAtMs == 'number').map(item => ({
      start: item.startedAtMs,
      end: Math.max(item.startedAtMs, item.endedAtMs)
    }));
  let overlappingPairCount = 0;
  for (let count = 0; count < value5.length; count++) for (let value6 = count + 1; value6 < value5.length; value6++) {
    if (Math.max(value5[count].start, value5[value6].start) < Math.min(value5[count].end, value5[value6].end)) {
      overlappingPairCount += 1;
    }
  }
  const list = [];
  for (const item of value5) {
    list.push({
      t: item.start,
      delta: 1
    });
    list.push({
      t: item.end,
      delta: -1
    });
  }
  list.sort((value6, value7) => value6.t !== value7.t ? value6.t - value7.t : value7.delta - value6.delta);
  let delta = 0,
    maxConcurrentSubagents = 0;
  for (const item of list) {
    delta += item.delta;
    if (delta > maxConcurrentSubagents) {
      maxConcurrentSubagents = delta;
    }
  }
  return {
    plannedSubagentCount: plannedSubagentCount2,
    startedSubagentCount: value.length,
    completedSubagentCount: value2.length,
    failedSubagentCount: value3.length,
    stoppedSubagentCount: value4.length,
    overlappingPairCount,
    maxConcurrentSubagents,
    hasParallelOverlap: overlappingPairCount >= 1 && maxConcurrentSubagents >= 2
  };
}

export function fn_md(arg, arg2) {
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

export function fn_bd(arg, arg2, arg3) {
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
    fileCount: arg3.length,
    rawTotalCount: arg2.length,
    dedupedCount: Math.max(0, arg2.length - arg.length)
  };
}

export function fn_uC(arg) {
  let count = 1;
  const fn = arg2 => globalThis.crypto?.randomUUID?.() ?? `${arg2}-${count++}`,
    iSOString = new Date().toISOString(),
    diffVersion = arg.diffSnapshot?.diffVersion ?? 'empty-v0',
    list = [],
    rawFindings = [];
  for (const rawFinding of arg.rawFindings) {
    const filePath = normalizeFilePath(rawFinding.filePath);
    let value = null,
      dedupReason = 'canonical';
    for (const item of list) {
      if (item.filePath !== filePath || item.side !== rawFinding.side) continue;
      const value2 = fn_dC({
        lineNumber: item.lineNumber,
        endLineNumber: item.endLineNumber
      }, {
        lineNumber: rawFinding.lineNumber,
        endLineNumber: rawFinding.endLineNumber
      });
      if (!value2.overlaps) continue;
      const list2 = [item.title, ...item.sources.map(source => source.rawTitle)];
      let count2 = 0;
      for (const item2 of list2) {
        const value3 = fn_rC(item2, rawFinding.title);
        if (value3 > count2) {
          count2 = value3;
        }
      }
      if (count2 >= const_sC) {
        value = item;
        dedupReason = `merged:file=${filePath},line_distance=${value2.distance ?? 0},title_similarity=${count2}`;
        break;
      }
    }
    if (value) {
      if (value.severity = fn_lC(value.severity, rawFinding.severity), value.lineNumber !== null && rawFinding.lineNumber !== null) {
        const lineNumber = Math.min(value.lineNumber, rawFinding.lineNumber),
          value2 = Math.max(value.endLineNumber ?? value.lineNumber, rawFinding.endLineNumber ?? rawFinding.lineNumber);
        value.lineNumber = lineNumber;
        value.endLineNumber = value2 > lineNumber ? value2 : value.endLineNumber;
      }
      if (rawFinding.description.trim() && !value.descriptions.includes(rawFinding.description.trim())) {
        value.descriptions.push(rawFinding.description.trim());
      }
      if (rawFinding.suggestion?.trim() && !value.suggestions.includes(rawFinding.suggestion.trim())) {
        value.suggestions.push(rawFinding.suggestion.trim());
      }
      value.sources.push({
        rawFindingId: rawFinding.id,
        subagentId: rawFinding.subagentId,
        direction: rawFinding.direction,
        rawTitle: rawFinding.title.trim(),
        lineNumber: rawFinding.lineNumber,
        endLineNumber: rawFinding.endLineNumber,
        severity: rawFinding.severity
      });
      if (!value.directions.includes(rawFinding.direction)) {
        value.directions.push(rawFinding.direction);
      }
      rawFindings.push({
        ...rawFinding,
        filePath,
        mergedIntoFindingId: value.findingId,
        isDuplicate: true,
        dedupReason
      });
    } else {
      const mergedIntoFindingId = fn('deep-finding');
      list.push({
        findingId: mergedIntoFindingId,
        filePath,
        side: rawFinding.side,
        lineNumber: rawFinding.lineNumber,
        endLineNumber: rawFinding.endLineNumber,
        severity: rawFinding.severity,
        title: rawFinding.title.trim(),
        descriptions: [rawFinding.description.trim()],
        suggestions: rawFinding.suggestion?.trim() ? [rawFinding.suggestion.trim()] : [],
        codeSnippet: rawFinding.codeSnippet ?? null,
        sources: [{
          rawFindingId: rawFinding.id,
          subagentId: rawFinding.subagentId,
          direction: rawFinding.direction,
          rawTitle: rawFinding.title.trim(),
          lineNumber: rawFinding.lineNumber,
          endLineNumber: rawFinding.endLineNumber,
          severity: rawFinding.severity
        }],
        directions: [rawFinding.direction]
      });
      rawFindings.push({
        ...rawFinding,
        filePath,
        mergedIntoFindingId,
        isDuplicate: false,
        dedupReason: 'canonical'
      });
    }
  }
  const findings = list.map((item, index) => {
      const value = fn_oo({
          filePath: item.filePath,
          side: item.side,
          lineNumber: item.lineNumber
        }, arg.diffSnapshot),
        fileDiffVersion = value.fileDiffVersion ?? diffVersion;
      return {
        id: item.findingId,
        reviewId: arg.deepReviewId,
        accountId: arg.accountId,
        sessionId: arg.sessionId,
        ordinal: index + 1,
        filePath: item.filePath,
        side: value.side,
        lineNumber: value.lineNumber,
        endLineNumber: item.endLineNumber,
        severity: item.severity,
        title: item.title,
        description: item.descriptions.join(' | '),
        suggestion: item.suggestions.length > 0 ? item.suggestions.join('；') : null,
        codeSnippet: item.codeSnippet,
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
          at: iSOString,
          diffVersion: fileDiffVersion,
          messageId: null,
          note: `reported_by_deep_review:${item.directions.join(',')}`
        }],
        sources: item.sources,
        directions: item.directions,
        mergedRawCount: item.sources.length,
        createdAt: iSOString,
        updatedAt: iSOString
      };
    }),
    fileGroups = fn_md(findings, arg.diffSnapshot),
    counts = fn_bd(findings, rawFindings, fileGroups);
  return {
    findings,
    rawFindings,
    fileGroups,
    counts
  };
}
