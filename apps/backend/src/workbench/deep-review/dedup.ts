// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid, nowIso } from "../contracts/common";
import { locateFindingInDiff, normalizeReviewFilePath } from "../review/parser";

function higherSeverity(a, b) {
  return SEVERITY_RANK[a] >= SEVERITY_RANK[b] ? a : b;
}
function normalizeSemanticText(raw2) {
  let text9 = (raw2 ?? "").toLowerCase().trim();
  for (let [pattern2, replacement] of SYNONYM_REPLACEMENTS)
    text9 = text9.replace(pattern2, ` ${replacement} `);
  return text9 = text9.replace(/[^\p{L}\p{N}]+/gu, " ").trim(), text9;
}
function extractSemanticTokens(raw2) {
  let norm3 = normalizeSemanticText(raw2);
  if (!norm3) return /* @__PURE__ */ new Set();
  let tokens = /* @__PURE__ */ new Set();
  for (let part of norm3.split(/\s+/))
    if (part)
      if (/[\u4e00-\u9fff]/.test(part)) {
        let chars = Array.from(part);
        for (let ch2 of chars)
          ch2.trim() && tokens.add(ch2);
        for (let i = 0; i < chars.length - 1; i++)
          tokens.add(`${chars[i]}${chars[i + 1]}`);
      } else part.length >= 2 && tokens.add(part);
  return tokens;
}
function extractCharacterBigrams(raw2) {
  let compact2 = normalizeSemanticText(raw2).replace(/\s+/g, ""), chars = Array.from(compact2);
  if (chars.length === 0) return /* @__PURE__ */ new Set();
  if (chars.length === 1) return /* @__PURE__ */ new Set([chars[0]]);
  let bigrams = /* @__PURE__ */ new Set();
  for (let i = 0; i < chars.length - 1; i++)
    bigrams.add(`${chars[i]}${chars[i + 1]}`);
  return bigrams;
}
function computeTitleSimilarity(titleA, titleB) {
  let normA = normalizeSemanticText(titleA), normB = normalizeSemanticText(titleB);
  if (!normA || !normB) return 0;
  if (normA === normB) return 1;
  let compactA = normA.replace(/\s+/g, ""), compactB = normB.replace(/\s+/g, "");
  if (compactA === compactB) return 1;
  let containmentScore = 0;
  if (compactA.length >= 3 && compactB.length >= 3 && (compactA.includes(compactB) || compactB.includes(compactA))) {
    let minLen = Math.min(compactA.length, compactB.length), maxLen = Math.max(compactA.length, compactB.length);
    containmentScore = Math.max(0.65, minLen / maxLen);
  }
  let tokensA = extractSemanticTokens(titleA), tokensB = extractSemanticTokens(titleB), tokenJaccard = 0;
  if (tokensA.size > 0 && tokensB.size > 0) {
    let intersection3 = 0;
    for (let t2 of tokensA)
      tokensB.has(t2) && (intersection3 += 1);
    let union3 = tokensA.size + tokensB.size - intersection3;
    tokenJaccard = union3 > 0 ? intersection3 / union3 : 0;
  }
  let bigramsA = extractCharacterBigrams(titleA), bigramsB = extractCharacterBigrams(titleB), bigramDice = 0;
  if (bigramsA.size > 0 && bigramsB.size > 0) {
    let overlap = 0;
    for (let bg2 of bigramsA)
      bigramsB.has(bg2) && (overlap += 1);
    bigramDice = 2 * overlap / (bigramsA.size + bigramsB.size);
  }
  let rawScore = Math.max(containmentScore, tokenJaccard, bigramDice);
  return Math.round(rawScore * 1e3) / 1e3;
}
function checkLineRangeOverlap(a, b, proximityThreshold = LINE_PROXIMITY_THRESHOLD) {
  let startA = a.lineNumber, endA = a.endLineNumber !== null && a.endLineNumber !== void 0 && startA !== null ? Math.max(startA, a.endLineNumber) : startA, startB = b.lineNumber, endB = b.endLineNumber !== null && b.endLineNumber !== void 0 && startB !== null ? Math.max(startB, b.endLineNumber) : startB;
  if (startA === null && startB === null)
    return { overlaps: !0, exactOverlap: !0, distance: 0 };
  if (startA === null || startB === null || endA === null || endB === null)
    return { overlaps: !1, exactOverlap: !1, distance: null };
  let maxStart = Math.max(startA, startB), minEnd = Math.min(endA, endB);
  if (maxStart <= minEnd)
    return { overlaps: !0, exactOverlap: !0, distance: 0 };
  let distance = maxStart - minEnd;
  return {
    overlaps: distance <= proximityThreshold,
    exactOverlap: !1,
    distance
  };
}
function deduplicateDeepReviewFindings(input2) {
  let now5 = input2.createdAt ?? nowIso(), proximityThreshold = input2.lineProximityThreshold ?? LINE_PROXIMITY_THRESHOLD, similarityThreshold = input2.titleSimilarityThreshold ?? TITLE_SIMILARITY_THRESHOLD, diffVersion = input2.diffSnapshot?.diffVersion ?? "empty-v0", clusters = [], annotatedRaws = [];
  for (let raw2 of input2.rawFindings) {
    let normPath = normalizeReviewFilePath(raw2.filePath), matchedCluster = null, matchedReason = "canonical";
    for (let cluster of clusters) {
      if (cluster.filePath !== normPath || cluster.side !== raw2.side) continue;
      let rangeCheck = checkLineRangeOverlap(
        { lineNumber: cluster.lineNumber, endLineNumber: cluster.endLineNumber },
        { lineNumber: raw2.lineNumber, endLineNumber: raw2.endLineNumber },
        proximityThreshold
      );
      if (!rangeCheck.overlaps) continue;
      let candidateTitles = [cluster.title, ...cluster.sources.map((s) => s.rawTitle)], bestSim = 0;
      for (let candidateTitle of candidateTitles) {
        let sim = computeTitleSimilarity(candidateTitle, raw2.title);
        sim > bestSim && (bestSim = sim);
      }
      if (bestSim >= similarityThreshold) {
        matchedCluster = cluster, matchedReason = `merged:file=${normPath},line_distance=${rangeCheck.distance ?? 0},title_similarity=${bestSim}`;
        break;
      }
    }
    if (matchedCluster) {
      if (matchedCluster.severity = higherSeverity(matchedCluster.severity, raw2.severity), matchedCluster.lineNumber !== null && raw2.lineNumber !== null) {
        let minLine = Math.min(matchedCluster.lineNumber, raw2.lineNumber), maxEnd = Math.max(
          matchedCluster.endLineNumber ?? matchedCluster.lineNumber,
          raw2.endLineNumber ?? raw2.lineNumber
        );
        matchedCluster.lineNumber = minLine, matchedCluster.endLineNumber = maxEnd > minLine ? maxEnd : matchedCluster.endLineNumber;
      }
      let trimmedDesc = raw2.description.trim();
      trimmedDesc && !matchedCluster.descriptions.includes(trimmedDesc) && matchedCluster.descriptions.push(trimmedDesc);
      let trimmedSug = raw2.suggestion?.trim();
      trimmedSug && !matchedCluster.suggestions.includes(trimmedSug) && matchedCluster.suggestions.push(trimmedSug), !matchedCluster.codeSnippet && raw2.codeSnippet && (matchedCluster.codeSnippet = raw2.codeSnippet), matchedCluster.sources.push({
        rawFindingId: raw2.id,
        subagentId: raw2.subagentId,
        direction: raw2.direction,
        rawTitle: raw2.title.trim(),
        lineNumber: raw2.lineNumber,
        endLineNumber: raw2.endLineNumber,
        severity: raw2.severity
      }), matchedCluster.directions.includes(raw2.direction) || matchedCluster.directions.push(raw2.direction), annotatedRaws.push({
        ...raw2,
        filePath: normPath,
        mergedIntoFindingId: matchedCluster.findingId,
        isDuplicate: !0,
        dedupReason: matchedReason
      });
    } else {
      let findingId = newUuid(), newCluster = {
        findingId,
        filePath: normPath,
        side: raw2.side,
        lineNumber: raw2.lineNumber,
        endLineNumber: raw2.endLineNumber,
        severity: raw2.severity,
        title: raw2.title.trim(),
        descriptions: [raw2.description.trim()],
        suggestions: raw2.suggestion && raw2.suggestion.trim() ? [raw2.suggestion.trim()] : [],
        codeSnippet: raw2.codeSnippet ?? null,
        sources: [
          {
            rawFindingId: raw2.id,
            subagentId: raw2.subagentId,
            direction: raw2.direction,
            rawTitle: raw2.title.trim(),
            lineNumber: raw2.lineNumber,
            endLineNumber: raw2.endLineNumber,
            severity: raw2.severity
          }
        ],
        directions: [raw2.direction]
      };
      clusters.push(newCluster), annotatedRaws.push({
        ...raw2,
        filePath: normPath,
        mergedIntoFindingId: findingId,
        isDuplicate: !1,
        dedupReason: "canonical"
      });
    }
  }
  let findings = clusters.map((cluster, idx) => {
    let loc = locateFindingInDiff(
      {
        filePath: cluster.filePath,
        side: cluster.side,
        lineNumber: cluster.lineNumber
      },
      input2.diffSnapshot
    ), originVer = loc.fileDiffVersion ?? diffVersion;
    return {
      id: cluster.findingId,
      reviewId: input2.deepReviewId,
      accountId: input2.accountId,
      sessionId: input2.sessionId,
      ordinal: idx + 1,
      filePath: cluster.filePath,
      side: loc.side,
      lineNumber: loc.lineNumber,
      endLineNumber: cluster.endLineNumber,
      severity: cluster.severity,
      title: cluster.title,
      description: cluster.descriptions.join(" | "),
      suggestion: cluster.suggestions.length > 0 ? cluster.suggestions.join("\uFF1B") : null,
      codeSnippet: cluster.codeSnippet,
      originDiffVersion: originVer,
      currentDiffVersion: originVer,
      resolvedDiffVersion: null,
      inCurrentDiff: loc.inCurrentDiff,
      unlocatableReason: loc.unlocatableReason,
      hunkHeader: loc.hunkHeader,
      lineContent: loc.lineContent,
      status: "open",
      fixMessageId: null,
      dismissedAt: null,
      resolvedAt: null,
      statusHistory: [
        {
          status: "open",
          at: now5,
          diffVersion: originVer,
          messageId: null,
          note: `reported_by_deep_review:${cluster.directions.join(",")}`
        }
      ],
      sources: cluster.sources,
      directions: cluster.directions,
      mergedRawCount: cluster.sources.length,
      createdAt: now5,
      updatedAt: now5
    };
  }), fileGroups = groupDeepReviewFindingsByFile(findings, input2.diffSnapshot), counts = computeDeepReviewCounts(findings, annotatedRaws, fileGroups);
  return {
    findings,
    rawFindings: annotatedRaws,
    fileGroups,
    counts
  };
}
function groupDeepReviewFindingsByFile(findings, diffSnapshot) {
  let byFile = /* @__PURE__ */ new Map();
  for (let f of findings) {
    let list = byFile.get(f.filePath) ?? [];
    list.push(f), byFile.set(f.filePath, list);
  }
  let groups = [];
  for (let [filePath, items] of byFile.entries()) {
    let norm3 = normalizeReviewFilePath(filePath), diffFile = diffSnapshot?.files?.find(
      (f) => normalizeReviewFilePath(f.path) === norm3 || normalizeReviewFilePath(f.oldPath ?? "") === norm3 || normalizeReviewFilePath(f.newPath ?? "") === norm3
    ) ?? null;
    groups.push({
      filePath,
      inCurrentDiff: diffFile !== null && !diffFile.isBinary,
      fileDiffVersion: diffFile?.diffVersion ?? null,
      totalCount: items.length,
      openCount: items.filter((i) => i.status === "open").length,
      fixedCount: items.filter((i) => i.status === "fixed" || i.status === "fix_requested").length,
      dismissedCount: items.filter((i) => i.status === "dismissed").length,
      unlocatableCount: items.filter((i) => !i.inCurrentDiff).length,
      findings: items
    });
  }
  return groups;
}
function computeDeepReviewCounts(findings, rawFindings, fileGroups) {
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
    fileCount: fileGroups.length,
    rawTotalCount: rawFindings.length,
    dedupedCount: Math.max(0, rawFindings.length - findings.length)
  };
}
let LINE_PROXIMITY_THRESHOLD, TITLE_SIMILARITY_THRESHOLD, SEVERITY_RANK, SYNONYM_REPLACEMENTS;


    LINE_PROXIMITY_THRESHOLD = 3, TITLE_SIMILARITY_THRESHOLD = 0.35, SEVERITY_RANK = {
      high: 4,
      medium: 3,
      low: 2,
      info: 1
    };
    SYNONYM_REPLACEMENTS = [
      [/漏洞|隐患|风险|问题|缺陷/g, "issue"],
      [/缺失|缺少|未做|没有|遗漏/g, "missing"],
      [/校验|验证|检查|判断/g, "check"],
      [/空值|空指针|未定义|nullable/gi, "null"],
      [/注入|injection/gi, "inject"],
      [/越界|穿越|traversal/gi, "traversal"],
      [/泄漏|泄露|leak/gi, "leak"],
      [/异常|错误|error|exception/gi, "error"],
      [/边界|boundary|bounds/gi, "bound"],
      [/类型|type/gi, "type"],
      [/权限|鉴权|认证|auth|permission/gi, "auth"]
    ];

export { LINE_PROXIMITY_THRESHOLD, SEVERITY_RANK, SYNONYM_REPLACEMENTS, TITLE_SIMILARITY_THRESHOLD, checkLineRangeOverlap, computeDeepReviewCounts, computeTitleSimilarity, deduplicateDeepReviewFindings, extractCharacterBigrams, extractSemanticTokens, groupDeepReviewFindingsByFile, higherSeverity, normalizeSemanticText };
