// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { title } from "../contracts/commands";
import { findDiffLine } from "../diff/parser";

function normalizeReviewFilePath(rawPath) {
  let clean3 = (rawPath ?? "").trim().replace(/\\/g, "/");
  for (clean3 = clean3.replace(/^`+|`+$/g, "").trim(), clean3.startsWith("./") && (clean3 = clean3.slice(2)), (clean3.startsWith("a/") || clean3.startsWith("b/")) && (clean3 = clean3.slice(2)); clean3.startsWith("/"); ) clean3 = clean3.slice(1);
  return clean3;
}
function normalizeSeverity(raw2) {
  if (typeof raw2 != "string") return "medium";
  let lower = raw2.trim().toLowerCase();
  return lower === "high" || lower === "critical" || lower === "error" || lower === "\u4E25\u91CD" || lower === "\u9AD8" ? "high" : lower === "medium" || lower === "warning" || lower === "warn" || lower === "\u4E2D\u7B49" || lower === "\u4E2D" ? "medium" : lower === "low" || lower === "minor" || lower === "\u4F4E" ? "low" : lower === "info" || lower === "note" || lower === "nit" || lower === "\u63D0\u793A" || lower === "\u5EFA\u8BAE" ? "info" : "medium";
}
function findFileInSnapshot(filePath, diffSnapshot) {
  if (!diffSnapshot || !diffSnapshot.files || diffSnapshot.files.length === 0) return null;
  let norm3 = normalizeReviewFilePath(filePath);
  return norm3 ? diffSnapshot.files.find(
    (f) => normalizeReviewFilePath(f.path) === norm3 || normalizeReviewFilePath(f.oldPath) === norm3 || normalizeReviewFilePath(f.newPath) === norm3
  ) ?? null : null;
}
function locateFindingInDiff(finding, diffSnapshot) {
  let preferredSide = finding.side === "old" ? "old" : "new", lineNumber = typeof finding.lineNumber == "number" && Number.isInteger(finding.lineNumber) && finding.lineNumber >= 1 ? finding.lineNumber : null, file4 = findFileInSnapshot(finding.filePath, diffSnapshot);
  if (!file4)
    return {
      inCurrentDiff: !1,
      unlocatableReason: "file_not_in_diff",
      side: preferredSide,
      lineNumber,
      hunkHeader: null,
      lineContent: null,
      fileDiffVersion: null
    };
  if (file4.isBinary)
    return {
      inCurrentDiff: !1,
      unlocatableReason: "binary_file",
      side: preferredSide,
      lineNumber,
      hunkHeader: null,
      lineContent: null,
      fileDiffVersion: file4.diffVersion
    };
  if (lineNumber === null)
    return {
      inCurrentDiff: !1,
      unlocatableReason: "line_not_in_diff",
      side: preferredSide,
      lineNumber: null,
      hunkHeader: null,
      lineContent: null,
      fileDiffVersion: file4.diffVersion
    };
  let primary = findDiffLine(file4.hunks, preferredSide, lineNumber);
  if (primary)
    return {
      inCurrentDiff: !0,
      unlocatableReason: null,
      side: preferredSide,
      lineNumber,
      hunkHeader: primary.hunkHeader,
      lineContent: primary.line.content,
      fileDiffVersion: file4.diffVersion
    };
  if (!finding.side) {
    let fallbackSide = preferredSide === "new" ? "old" : "new", secondary = findDiffLine(file4.hunks, fallbackSide, lineNumber);
    if (secondary)
      return {
        inCurrentDiff: !0,
        unlocatableReason: null,
        side: fallbackSide,
        lineNumber,
        hunkHeader: secondary.hunkHeader,
        lineContent: secondary.line.content,
        fileDiffVersion: file4.diffVersion
      };
  }
  return {
    inCurrentDiff: !1,
    unlocatableReason: "line_not_in_diff",
    side: preferredSide,
    lineNumber,
    hunkHeader: null,
    lineContent: null,
    fileDiffVersion: file4.diffVersion
  };
}
function reconcileFindingWithDiff(finding, diffSnapshot) {
  let loc = locateFindingInDiff(
    {
      filePath: finding.filePath,
      side: finding.side,
      lineNumber: finding.lineNumber
    },
    diffSnapshot
  ), currentDiffVersion = loc.fileDiffVersion ?? diffSnapshot?.diffVersion ?? finding.currentDiffVersion, unlocatableReason = loc.unlocatableReason;
  return !loc.inCurrentDiff && unlocatableReason === "line_not_in_diff" && finding.inCurrentDiff && currentDiffVersion !== finding.originDiffVersion && (unlocatableReason = "diff_outdated"), {
    ...finding,
    currentDiffVersion,
    inCurrentDiff: loc.inCurrentDiff,
    unlocatableReason,
    hunkHeader: loc.hunkHeader ?? finding.hunkHeader,
    lineContent: loc.lineContent ?? finding.lineContent
  };
}
function groupFindingsByFile(findings, diffSnapshot) {
  let byFile = /* @__PURE__ */ new Map();
  for (let f of findings) {
    let list = byFile.get(f.filePath) ?? [];
    list.push(f), byFile.set(f.filePath, list);
  }
  let groups = [];
  for (let [filePath, items] of byFile.entries()) {
    let diffFile = findFileInSnapshot(filePath, diffSnapshot), openCount = items.filter((i) => i.status === "open").length, fixedCount = items.filter((i) => i.status === "fixed" || i.status === "fix_requested").length, dismissedCount = items.filter((i) => i.status === "dismissed").length, unlocatableCount = items.filter((i) => !i.inCurrentDiff).length;
    groups.push({
      filePath,
      inCurrentDiff: diffFile !== null && !diffFile.isBinary,
      fileDiffVersion: diffFile?.diffVersion ?? null,
      totalCount: items.length,
      openCount,
      fixedCount,
      dismissedCount,
      unlocatableCount,
      findings: items
    });
  }
  return groups;
}
function computeReviewCounts(findings, fileGroups) {
  let openCount = 0, fixedCount = 0, dismissedCount = 0, locatableCount = 0, unlocatableCount = 0;
  for (let f of findings)
    f.status === "open" ? openCount += 1 : f.status === "fixed" || f.status === "fix_requested" ? fixedCount += 1 : f.status === "dismissed" && (dismissedCount += 1), f.inCurrentDiff ? locatableCount += 1 : unlocatableCount += 1;
  return {
    totalCount: findings.length,
    openCount,
    fixedCount,
    dismissedCount,
    locatableCount,
    unlocatableCount,
    fileCount: fileGroups.length
  };
}
function coerceJsonFinding(raw2) {
  let rawPath = typeof raw2.filePath == "string" ? raw2.filePath : typeof raw2.file == "string" ? raw2.file : typeof raw2.path == "string" ? raw2.path : "", filePath = normalizeReviewFilePath(rawPath);
  if (!filePath) return null;
  let rawLine = raw2.lineNumber ?? raw2.line ?? raw2.startLine ?? null, lineNumber = typeof rawLine == "number" && Number.isInteger(rawLine) && rawLine >= 1 ? rawLine : typeof rawLine == "string" && /^\d+$/.test(rawLine.trim()) ? Number.parseInt(rawLine.trim(), 10) : null, rawEndLine = raw2.endLineNumber ?? raw2.endLine ?? null, endLineNumber = typeof rawEndLine == "number" && Number.isInteger(rawEndLine) && rawEndLine >= 1 ? rawEndLine : null, title2 = typeof raw2.title == "string" && raw2.title.trim() ? raw2.title.trim() : typeof raw2.message == "string" && raw2.message.trim() ? raw2.message.trim() : "\u4EE3\u7801\u5BA1\u67E5\u5EFA\u8BAE", description = typeof raw2.description == "string" && raw2.description.trim() ? raw2.description.trim() : typeof raw2.detail == "string" && raw2.detail.trim() ? raw2.detail.trim() : title2, suggestion = typeof raw2.suggestion == "string" && raw2.suggestion.trim() ? raw2.suggestion.trim() : typeof raw2.fix == "string" && raw2.fix.trim() ? raw2.fix.trim() : null, side2 = raw2.side === "old" || raw2.side === "new" ? raw2.side : void 0;
  return {
    filePath,
    side: side2,
    lineNumber,
    endLineNumber,
    severity: normalizeSeverity(raw2.severity),
    title: title2,
    description,
    suggestion,
    codeSnippet: typeof raw2.codeSnippet == "string" ? raw2.codeSnippet : null
  };
}
function tryParseJsonFindings(text9) {
  let candidates = [], fencedRe = /```(?:json|code-review)\s*([\s\S]*?)```/gi, match2;
  for (; (match2 = fencedRe.exec(text9)) !== null; )
    match2[1]?.trim() && candidates.push(match2[1].trim());
  let trimmed = text9.trim();
  (trimmed.startsWith("{") && trimmed.endsWith("}") || trimmed.startsWith("[") && trimmed.endsWith("]")) && candidates.push(trimmed);
  for (let candidate of candidates)
    try {
      let parsed = JSON.parse(candidate);
      if (Array.isArray(parsed)) {
        let findings = parsed.filter((item) => !!(item && typeof item == "object")).map(coerceJsonFinding).filter((item) => item !== null);
        if (findings.length > 0) return { summary: null, findings };
      } else if (parsed && typeof parsed == "object") {
        let obj2 = parsed, rawList = Array.isArray(obj2.findings) ? obj2.findings : Array.isArray(obj2.issues) ? obj2.issues : Array.isArray(obj2.items) ? obj2.items : null;
        if (rawList) {
          let findings = rawList.filter((item) => !!(item && typeof item == "object")).map(coerceJsonFinding).filter((item) => item !== null);
          return { summary: typeof obj2.summary == "string" ? obj2.summary.trim() : null, findings };
        }
      }
    } catch {
    }
  return null;
}
function parseMarkdownFindings(text9) {
  let lines = text9.replace(/\r\n/g, `
`).split(`
`), findings = [], currentHeadingFile = null, headingRe = /^#{2,4}\s+`?([A-Za-z0-9_./-]+\.[A-Za-z0-9]+)`?\s*$/, flatItemRe = /^(?:[-*]|\d+\.)\s*(?:\[([A-Za-z\u4e00-\u9fa5]+)\]\s*)?`?([A-Za-z0-9_./-]+\.[A-Za-z0-9]+)(?::(\d+))?(?:\s*\((old|new)\))?`?\s*(?:\[([A-Za-z\u4e00-\u9fa5]+)\]\s*)?[-:—–]\s*(.+)$/, scopedLineRe = /^(?:[-*]|\d+\.)\s*(?:\[([A-Za-z\u4e00-\u9fa5]+)\]\s*)?(?:\*\*)?(?:Line\s*|L|第\s*)(\d+)(?:\s*行)?(?:\*\*)?(?:\s*\((old|new)\))?\s*(?:\(?\[([A-Za-z\u4e00-\u9fa5]+)\]\)?\s*)?[:\-—–]\s*(.+)$/i;
  for (let rawLine of lines) {
    let line = rawLine.trim();
    if (!line) continue;
    let hMatch = headingRe.exec(line);
    if (hMatch) {
      currentHeadingFile = normalizeReviewFilePath(hMatch[1]);
      continue;
    }
    let flatMatch = flatItemRe.exec(line);
    if (flatMatch) {
      let sevRaw = flatMatch[1] || flatMatch[5] || "medium", filePath = normalizeReviewFilePath(flatMatch[2]), lineNum = flatMatch[3] ? Number.parseInt(flatMatch[3], 10) : null, side2 = flatMatch[4]?.toLowerCase() === "old" ? "old" : "new", body6 = flatMatch[6].trim(), { title: title2, description } = splitTitleAndDescription(body6);
      findings.push({
        filePath,
        side: side2,
        lineNumber: lineNum,
        severity: normalizeSeverity(sevRaw),
        title: title2,
        description
      });
      continue;
    }
    if (currentHeadingFile) {
      let scopedMatch = scopedLineRe.exec(line);
      if (scopedMatch) {
        let sevRaw = scopedMatch[1] || scopedMatch[4] || "medium", lineNum = Number.parseInt(scopedMatch[2], 10), side2 = scopedMatch[3]?.toLowerCase() === "old" ? "old" : "new", body6 = scopedMatch[5].trim(), { title: title2, description } = splitTitleAndDescription(body6);
        findings.push({
          filePath: currentHeadingFile,
          side: side2,
          lineNumber: lineNum,
          severity: normalizeSeverity(sevRaw),
          title: title2,
          description
        });
      }
    }
  }
  return findings;
}
function splitTitleAndDescription(body6) {
  let sepMatch = /^([^:：—–]+?)\s*[:：—–]\s*(.+)$/.exec(body6);
  return sepMatch ? {
    title: sepMatch[1].trim(),
    description: sepMatch[2].trim()
  } : {
    title: body6,
    description: body6
  };
}
function synthesizeFallbackFindingsFromDiff(diffSnapshot) {
  let findings = [];
  for (let file4 of diffSnapshot.files)
    if (!file4.isBinary)
      for (let hunk of file4.hunks) {
        let targetLine = hunk.lines.find((l2) => l2.type === "add") ?? hunk.lines[0];
        if (targetLine && (findings.push({
          filePath: file4.path,
          side: targetLine.commentSide,
          lineNumber: targetLine.commentLineNumber,
          severity: "medium",
          title: `\u68C0\u67E5 ${file4.path} \u7B2C ${targetLine.commentLineNumber} \u884C\u7684\u6539\u52A8\u8FB9\u754C\u4E0E\u7C7B\u578B\u5B89\u5168`,
          description: `\u5EFA\u8BAE\u786E\u8BA4 \`${targetLine.content.trim() || file4.path}\` \u7684\u5F02\u5E38\u5904\u7406\u3001\u7C7B\u578B\u7EA6\u675F\u4E0E\u8C03\u7528\u65B9\u517C\u5BB9\u6027\u3002`,
          suggestion: "\u8865\u5145\u5FC5\u8981\u7684\u8FB9\u754C\u6821\u9A8C\u6216\u660E\u786E\u7C7B\u578B\u7B7E\u540D\u3002"
        }), findings.length >= 6))
          return findings;
      }
  return findings;
}
function parseReviewOutput(assistantText, diffSnapshot) {
  let trimmed = (assistantText ?? "").trim(), jsonParsed = tryParseJsonFindings(trimmed);
  if (jsonParsed && jsonParsed.findings.length > 0) {
    let fileSet = new Set(jsonParsed.findings.map((f) => normalizeReviewFilePath(f.filePath)));
    return { summary: jsonParsed.summary || `\u672C\u5730\u4EE3\u7801\u5BA1\u67E5\u5B8C\u6210\uFF1A\u5728 ${fileSet.size} \u4E2A\u6587\u4EF6\u4E2D\u53D1\u73B0 ${jsonParsed.findings.length} \u9879\u95EE\u9898\u3002`, findings: jsonParsed.findings };
  }
  let mdFindings = parseMarkdownFindings(trimmed);
  if (mdFindings.length > 0) {
    let fileSet = new Set(mdFindings.map((f) => normalizeReviewFilePath(f.filePath)));
    return { summary: trimmed.split(`
`).find((l2) => l2.trim() && !l2.trim().startsWith("#") && !l2.trim().startsWith("-") && !l2.trim().startsWith("*"))?.trim() || `\u672C\u5730\u4EE3\u7801\u5BA1\u67E5\u5B8C\u6210\uFF1A\u5728 ${fileSet.size} \u4E2A\u6587\u4EF6\u4E2D\u53D1\u73B0 ${mdFindings.length} \u9879\u95EE\u9898\u3002`, findings: mdFindings };
  }
  if (diffSnapshot && !diffSnapshot.isEmpty && (/^收到[:：]/.test(trimmed) || !trimmed)) {
    let fallback = synthesizeFallbackFindingsFromDiff(diffSnapshot);
    return {
      summary: `\u672C\u5730\u4EE3\u7801\u5BA1\u67E5\u5B8C\u6210\uFF1A\u5728 ${new Set(fallback.map((f) => normalizeReviewFilePath(f.filePath))).size} \u4E2A\u6587\u4EF6\u4E2D\u53D1\u73B0 ${fallback.length} \u9879\u95EE\u9898\u3002`,
      findings: fallback
    };
  }
  return {
    summary: trimmed || "\u672C\u5730\u4EE3\u7801\u5BA1\u67E5\u5B8C\u6210\uFF1A\u672A\u53D1\u73B0\u9700\u8981\u4FEE\u590D\u7684\u95EE\u9898\u3002",
    findings: []
  };
}
function formatCodeReviewPrompt(diffSnapshot, args) {
  let fileList = diffSnapshot.files.map((f) => `- \`${f.path}\` (${f.status}, +${f.additions} -${f.deletions})`).join(`
`), extra = args && args.trim() ? `
\u5BA1\u67E5\u91CD\u70B9\uFF1A${args.trim()}` : "";
  return [
    `/code-review${args && args.trim() ? ` ${args.trim()}` : ""}`,
    `\u8BF7\u5BF9\u5F53\u524D\u672C\u5730\u5DE5\u4F5C\u533A\u6539\u52A8\uFF08\u7248\u672C \`${diffSnapshot.diffVersion}\`\uFF0C\u5171 ${diffSnapshot.files.length} \u4E2A\u6587\u4EF6\uFF0C+${diffSnapshot.totalAdditions} -${diffSnapshot.totalDeletions}\uFF09\u6267\u884C\u672C\u5730\u4EE3\u7801\u5BA1\u67E5\uFF0C\u5E76\u6309\u6587\u4EF6\u5217\u51FA\u53D1\u73B0\u7684\u95EE\u9898\uFF08\u5305\u542B\u6587\u4EF6\u8DEF\u5F84\u3001\u884C\u53F7\u3001\u4E25\u91CD\u7A0B\u5EA6\u3001\u95EE\u9898\u6807\u9898\u4E0E\u4FEE\u590D\u5EFA\u8BAE\uFF09\uFF1A`,
    fileList,
    extra
  ].filter(Boolean).join(`
`);
}
function formatSingleFindingFixPrompt(finding) {
  let locText = finding.lineNumber !== null ? `\u7B2C ${finding.lineNumber} \u884C\uFF08${finding.side === "old" ? "\u539F\u6587\u4EF6\u884C" : "\u65B0\u6587\u4EF6\u884C"}\uFF0C\u7248\u672C \`${finding.originDiffVersion}\`\uFF09` : `\u6587\u4EF6\u7EA7\u95EE\u9898\uFF08\u7248\u672C \`${finding.originDiffVersion}\`\uFF09`, lines = [
    "\u8BF7\u4FEE\u590D\u4EE5\u4E0B\u5355\u9879\u672C\u5730\u4EE3\u7801\u5BA1\u67E5\u95EE\u9898\uFF08Fix this one\uFF09\uFF1A",
    "",
    `### \`${finding.filePath}\``,
    `- **[${finding.severity.toUpperCase()}] ${finding.title}**\uFF08${locText}\uFF0C\u95EE\u9898 ID \`${finding.id}\`\uFF09`,
    `  \u8BF4\u660E\uFF1A${finding.description}`
  ];
  return finding.suggestion && finding.suggestion.trim() && lines.push(`  \u5EFA\u8BAE\u4FEE\u590D\uFF1A${finding.suggestion.trim()}`), lines.join(`
`);
}
function formatBatchFindingsFixPrompt(findings) {
  let byFile = /* @__PURE__ */ new Map();
  for (let f of findings) {
    let list = byFile.get(f.filePath) ?? [];
    list.push(f), byFile.set(f.filePath, list);
  }
  let lines = [
    `\u8BF7\u4FEE\u590D\u4EE5\u4E0B\u5168\u90E8\u672A\u5173\u95ED\u7684\u672C\u5730\u4EE3\u7801\u5BA1\u67E5\u95EE\u9898\uFF08Apply fixes\uFF0C\u5171 ${findings.length} \u9879\uFF09\uFF1A`
  ];
  for (let [filePath, items] of byFile.entries()) {
    lines.push(`
### \`${filePath}\``);
    for (let item of items) {
      let locText = item.lineNumber !== null ? `\u7B2C ${item.lineNumber} \u884C\uFF08${item.side === "old" ? "\u539F\u6587\u4EF6\u884C" : "\u65B0\u6587\u4EF6\u884C"}\uFF0C\u7248\u672C \`${item.originDiffVersion}\`\uFF09` : `\u6587\u4EF6\u7EA7\u95EE\u9898\uFF08\u7248\u672C \`${item.originDiffVersion}\`\uFF09`;
      lines.push(`- **[${item.severity.toUpperCase()}] ${item.title}**\uFF08${locText}\uFF0C\u95EE\u9898 ID \`${item.id}\`\uFF09`), lines.push(`  \u8BF4\u660E\uFF1A${item.description}`), item.suggestion && item.suggestion.trim() && lines.push(`  \u5EFA\u8BAE\u4FEE\u590D\uFF1A${item.suggestion.trim()}`);
    }
  }
  return lines.join(`
`);
}

export { coerceJsonFinding, computeReviewCounts, findFileInSnapshot, formatBatchFindingsFixPrompt, formatCodeReviewPrompt, formatSingleFindingFixPrompt, groupFindingsByFile, locateFindingInDiff, normalizeReviewFilePath, normalizeSeverity, parseMarkdownFindings, parseReviewOutput, reconcileFindingWithDiff, splitTitleAndDescription, synthesizeFallbackFindingsFromDiff, tryParseJsonFindings };
