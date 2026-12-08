// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../../db/index";
import { schema_exports } from "../../db/schema";
import { assertTargetEditable } from "./guards";
import { CopilotError, addTimelineEvent, applyMemoOps, assertThreadWritable, getProjectMemo, getProposal, getThread, normalizeMemoItems, parseJson, refreshThreadCounts, saveProjectMemo } from "./store";
import { ensureBaselineVersion, getVersion, recordVersion, resolveTarget2, sha256, writeTarget } from "./targets";
import { now } from "../../utils/response";
import { eq } from "drizzle-orm";

/* ---- */
var EDIT_TOOLS = ["propose_edits", "propose_insert", "propose_replace_section"], MAX_EDITS_PER_CALL = 12, MAX_SECTION_CHARS = 4e3;
function normalizeNewlines(source) {
  let offsets = [], text9 = "";
  for (let i = 0; i < source.length; i++)
    offsets.push(i), source[i] === "\r" ? (text9 += `
`, source[i + 1] === `
` && i++) : text9 += source[i];
  return offsets.push(source.length), { text: text9, offsets };
}
var lineOf = (text9, index) => text9.slice(0, index).split(`
`).length;
function nearbyLines(text9, needle) {
  let lines = text9.split(`
`), probe = needle.split(`
`).map((l2) => l2.trim()).find(Boolean) || "", hit = -1;
  for (let size2 of [12, 8, 5, 3, 2])
    if (!(probe.length < size2)) {
      for (let from2 = 0; from2 + size2 <= probe.length && hit < 0; from2 += Math.max(1, Math.floor(size2 / 2))) {
        let piece = probe.slice(from2, from2 + size2);
        hit = lines.findIndex((line) => line.includes(piece));
      }
      if (hit >= 0) break;
    }
  if (hit < 0) return "";
  let from = Math.max(0, hit - 1);
  return lines.slice(from, hit + 2).map((line, i) => `L${from + i + 1}: ${line.slice(0, 200)}`).join(`
`);
}
function locateUnique(norm3, quote, label) {
  if (typeof quote != "string" || !quote.length) throw new CopilotError(`${label}\u4E0D\u80FD\u4E3A\u7A7A`, 400, "EDIT_INVALID");
  let needle = quote.replace(/\r\n?/g, `
`), first2 = norm3.text.indexOf(needle);
  if (first2 < 0) {
    let nearby = norm3.text ? nearbyLines(norm3.text, needle) : "";
    throw new CopilotError(
      `${label}\u5728\u5F53\u524D\u5185\u5BB9\u91CC\u627E\u4E0D\u5230\u3002\u5F15\u7528\u5FC5\u987B\u4E0E\u539F\u6587\u9010\u5B57\u4E00\u81F4\uFF08\u6807\u70B9\u3001\u7A7A\u683C\u3001\u6362\u884C\u90FD\u7B97\uFF09\u3002` + (norm3.text ? nearby ? `
\u6700\u63A5\u8FD1\u7684\u539F\u6587\uFF08\u5E26\u884C\u53F7\uFF09\uFF1A
${nearby}
\u8BF7\u7167\u6284\u539F\u6587\u540E\u91CD\u8BD5\u3002` : `
\u8BF7\u5BF9\u7167\u6700\u65B0\u5185\u5BB9\u7167\u6284\u539F\u6587\u540E\u91CD\u8BD5\u3002` : `
\u5F53\u524D\u5185\u5BB9\u4E3A\u7A7A\uFF0C\u8BF7\u6539\u7528 propose_insert\uFF08position="start"\uFF09\u5199\u5165\u3002`),
      409,
      "EDIT_NOT_FOUND"
    );
  }
  if (norm3.text.indexOf(needle, first2 + 1) >= 0) {
    let lines = [];
    for (let at2 = first2; at2 >= 0 && lines.length < 5; at2 = norm3.text.indexOf(needle, at2 + 1)) lines.push(lineOf(norm3.text, at2));
    throw new CopilotError(
      `${label}\u5728\u5F53\u524D\u5185\u5BB9\u91CC\u51FA\u73B0\u4E86\u591A\u6B21\uFF08\u7B2C ${lines.join("\u3001")} \u884C${lines.length >= 5 ? " \u7B49" : ""}\uFF09\u3002\u8BF7\u628A\u524D\u540E\u4E00\u4E24\u53E5\u6216\u573A\u6B21\u6807\u9898\u4E00\u8D77\u5E26\u4E0A\uFF0C\u8BA9\u5B83\u53EA\u5339\u914D\u4E00\u5904\u3002`,
      409,
      "EDIT_AMBIGUOUS"
    );
  }
  return [norm3.offsets[first2], norm3.offsets[first2 + needle.length]];
}
function adoptNewlines(source, replacement) {
  let style = source.match(/\r\n|\r|\n/)?.[0] ?? `
`;
  return replacement.replace(/\r\n?|\n/g, style);
}
function makeHunk(source, start, end, replacement, reason, insert) {
  if (typeof replacement != "string") throw new CopilotError("\u7F3A\u5C11 new_text", 400, "EDIT_INVALID");
  let old_text = source.slice(start, end), new_text = adoptNewlines(source, replacement);
  if (old_text === new_text) throw new CopilotError("\u4FEE\u6539\u524D\u540E\u5185\u5BB9\u76F8\u540C", 400, "EDIT_INVALID");
  return {
    idx: 0,
    start,
    end,
    old_text,
    new_text,
    ...typeof reason == "string" && reason.trim() ? { reason: reason.trim() } : {},
    ...insert ? { insert } : {},
    decision: "pending"
  };
}
function assertNoOverlap(hunks) {
  for (let i = 1; i < hunks.length; i++)
    if (hunks[i - 1].end > hunks[i].start || hunks[i - 1].start === hunks[i].start)
      throw new CopilotError("\u591A\u5904\u4FEE\u6539\u7684\u533A\u95F4\u4E92\u76F8\u91CD\u53E0\uFF0C\u8BF7\u5408\u5E76\u6210\u4E00\u6761\u540E\u91CD\u8BD5\u3002", 409, "EDIT_OVERLAP");
}
function buildHunks(source, tool4, input2) {
  let norm3 = normalizeNewlines(source), hunks;
  if (tool4 === "propose_insert") {
    let position = input2?.position;
    if (position === "start" || position === "end") {
      let at2 = position === "start" ? 0 : source.length;
      hunks = [makeHunk(source, at2, at2, input2.new_text, input2.reason, { at: position })];
    } else if (position === "before" || position === "after") {
      let [from, to2] = locateUnique(norm3, input2.anchor_text, "\u951A\u70B9 anchor_text"), at2 = position === "before" ? from : to2;
      hunks = [makeHunk(source, at2, at2, input2.new_text, input2.reason, { anchor: source.slice(from, to2), side: position })];
    } else
      throw new CopilotError("position \u53EA\u652F\u6301 start / end / before / after", 400, "EDIT_INVALID");
  } else if (tool4 === "propose_replace_section") {
    let [start, startEnd] = locateUnique(norm3, input2?.start_anchor, "\u8D77\u59CB\u951A\u70B9 start_anchor"), [endStart, end] = locateUnique(norm3, input2?.end_anchor, "\u7ED3\u675F\u951A\u70B9 end_anchor");
    if (startEnd > endStart) throw new CopilotError("\u8D77\u59CB\u951A\u70B9\u5FC5\u987B\u5B8C\u6574\u5730\u51FA\u73B0\u5728\u7ED3\u675F\u951A\u70B9\u4E4B\u524D", 409, "EDIT_INVALID");
    if ([...source.slice(start, end)].length > MAX_SECTION_CHARS)
      throw new CopilotError(`\u4E00\u6B21\u6574\u6BB5\u66FF\u6362\u4E0D\u8D85\u8FC7 ${MAX_SECTION_CHARS} \u5B57\uFF0C\u8BF7\u7F29\u5C0F\u8303\u56F4\u6216\u5206\u51E0\u6B21\u63D0\u8BAE`, 409, "EDIT_TOO_LARGE");
    hunks = [makeHunk(source, start, end, input2.new_text, input2.reason)];
  } else if (tool4 === "propose_edits") {
    let edits = input2?.edits;
    if (!Array.isArray(edits) || edits.length < 1 || edits.length > MAX_EDITS_PER_CALL)
      throw new CopilotError(`edits \u6BCF\u6B21 1\u2013${MAX_EDITS_PER_CALL} \u5904`, 400, "EDIT_INVALID");
    hunks = edits.map((edit, i) => {
      let [start, end] = locateUnique(norm3, edit?.old_text, `\u7B2C ${i + 1} \u5904\u7684 old_text `);
      return makeHunk(source, start, end, edit?.new_text, edit?.reason);
    }).sort((a, b) => a.start - b.start);
  } else
    throw new CopilotError(`\u672A\u77E5\u7684\u7F16\u8F91\u5DE5\u5177 ${tool4}`, 400, "EDIT_INVALID");
  return assertNoOverlap(hunks), hunks.forEach((hunk, i) => {
    hunk.idx = i;
  }), hunks;
}
function relocateHunks(content, hunks) {
  let norm3 = normalizeNewlines(content), located = hunks.map((hunk) => {
    if (hunk.old_text) {
      let [start, end] = locateUnique(norm3, hunk.old_text, "\u5F85\u66FF\u6362\u7684\u539F\u6587");
      return { ...hunk, start, end, old_text: content.slice(start, end) };
    }
    let insert = hunk.insert;
    if (!insert || "at" in insert) {
      let at3 = insert?.at === "start" ? 0 : content.length;
      return { ...hunk, start: at3, end: at3 };
    }
    let [from, to2] = locateUnique(norm3, insert.anchor, "\u63D2\u5165\u4F4D\u7F6E\u7684\u951A\u70B9"), at2 = insert.side === "before" ? from : to2;
    return { ...hunk, start: at2, end: at2 };
  }).sort((a, b) => a.start - b.start);
  return assertNoOverlap(located), located;
}
function applyHunks(content, hunks) {
  let next = content;
  for (let hunk of [...hunks].sort((a, b) => b.start - a.start))
    next = next.slice(0, hunk.start) + hunk.new_text + next.slice(hunk.end);
  return next;
}
function advanceKnownContent(thread, key, before2, after2) {
  let known = parseJson(thread.syncedContentHashesJson, {});
  known[key] === before2 && (known[key] = after2, db.update(schema_exports.assistantThreads).set({ syncedContentHashesJson: JSON.stringify(known) }).where(eq(schema_exports.assistantThreads.id, thread.id)).run());
}
var isAppendOnly = (content, hunks) => hunks.length > 0 && hunks.every((h) => h.start === content.length && h.end === content.length);
function proposalStatus(hunks, auto) {
  if (hunks.some((h) => h.decision === "pending")) return "pending";
  let accepted = hunks.filter((h) => h.decision === "accepted").length;
  return accepted === hunks.length ? auto ? "auto_applied" : "accepted" : accepted > 0 ? "partially_accepted" : hunks.some((h) => h.decision === "conflicted") ? "conflicted" : "rejected";
}
function createTextProposal(thread, messageId, toolCallId, tool4, input2) {
  return db.transaction(() => {
    assertThreadWritable(thread);
    let target = resolveTarget2(thread, input2?.target), hunks = buildHunks(target.content, tool4, input2);
    assertTargetEditable(target, { appendOnly: isAppendOnly(target.content, hunks) });
    let summary = typeof input2.summary == "string" ? input2.summary.trim().slice(0, 200) : "", payload = { tool: tool4, target_label: target.label, edits: hunks }, inserted = db.insert(schema_exports.assistantProposals).values({
      threadId: thread.id,
      messageId,
      toolCallId,
      proposalType: tool4 === "propose_insert" ? "text_insert" : tool4 === "propose_replace_section" ? "text_replace_section" : "text_edit",
      targetType: target.ref.type,
      targetId: target.ref.id,
      fieldName: target.ref.field || "",
      summary,
      payloadJson: JSON.stringify(payload),
      baseHash: sha256(target.content),
      createdAt: now()
    }).run(), id = Number(inserted.lastInsertRowid);
    if (refreshThreadCounts(thread.id), thread.autoApply) {
      let applied = decideProposal(id, "accept", { auto: !0 });
      return applied.status === "auto_applied" ? { status: "auto_applied", proposal_id: id, edits: hunks.length, version_no: applied.version_no, note: "\u5DF2\u81EA\u52A8\u5E94\u7528\u5E76\u7559\u6709\u7248\u672C\uFF0C\u7528\u6237\u53EF\u4EE5\u4E00\u952E\u64A4\u9500\u3002" } : { status: "conflicted", proposal_id: id, note: applied.conflict || "\u5185\u5BB9\u521A\u521A\u53D1\u751F\u53D8\u5316\uFF0C\u672A\u80FD\u81EA\u52A8\u5E94\u7528\u3002" };
    }
    return { status: "proposed", proposal_id: id, edits: hunks.length, note: "\u4FEE\u6539\u63D0\u8BAE\u5DF2\u5C55\u793A\u7ED9\u7528\u6237\uFF0C\u7B49\u5F85\u7528\u6237\u9010\u6761\u6216\u5168\u90E8\u63A5\u53D7 / \u62D2\u7EDD\uFF1B\u5728\u6B64\u4E4B\u524D\u6B63\u6587\u4E0D\u4F1A\u53D8\u5316\u3002" };
  });
}
function createMemoProposal(thread, messageId, toolCallId, input2) {
  return db.transaction(() => {
    assertThreadWritable(thread);
    let memo = {
      action: String(input2?.action || ""),
      ...typeof input2?.memo_id == "string" ? { memo_id: input2.memo_id } : {},
      ...typeof input2?.text == "string" ? { text: input2.text.trim() } : {},
      ...typeof input2?.category == "string" ? { category: input2.category } : {},
      ...typeof input2?.reason == "string" ? { reason: input2.reason.trim().slice(0, 200) } : {}
    };
    normalizeMemoItems(applyMemoOps(getProjectMemo(thread.projectId).items, [memo], "ai_confirmed"), "project");
    let inserted = db.insert(schema_exports.assistantProposals).values({
      threadId: thread.id,
      messageId,
      toolCallId,
      proposalType: "project_memo",
      targetType: "project_memo",
      targetId: thread.projectId,
      summary: memo.reason || "",
      payloadJson: JSON.stringify({ tool: "propose_project_memo", memo }),
      createdAt: now()
    }).run();
    return refreshThreadCounts(thread.id), { status: "proposed", proposal_id: Number(inserted.lastInsertRowid), note: "\u5DF2\u5411\u7528\u6237\u63D0\u8BAE\uFF0C\u7528\u6237\u70B9\u786E\u8BA4\u540E\u624D\u4F1A\u5199\u5165\u9879\u76EE\u5907\u5FD8\u3002" };
  });
}
function decideProposal(id, action, opts = {}) {
  return db.transaction(() => {
    let proposal = getProposal(id), thread = getThread(proposal.threadId);
    if (assertThreadWritable(thread), proposal.status !== "pending") throw new CopilotError("\u8FD9\u6761\u63D0\u8BAE\u5DF2\u7ECF\u5904\u7406\u8FC7\u4E86", 409, "PROPOSAL_DECIDED");
    let payload = parseJson(proposal.payloadJson, { tool: "" }), result2 = { proposal_id: id, status: proposal.status }, beforeVersionId = proposal.beforeVersionId, appliedVersionId = proposal.appliedVersionId;
    if (proposal.proposalType === "project_memo") {
      if (action === "accept") {
        let current = getProjectMemo(thread.projectId), items = applyMemoOps(current.items, [payload.memo], "ai_confirmed");
        saveProjectMemo(thread.projectId, items, current.version);
      }
      result2.status = action === "accept" ? "accepted" : "rejected";
    } else {
      let hunks = payload.edits ?? [], selected = hunks.filter((h) => h.decision === "pending" && (opts.index === void 0 || h.idx === opts.index));
      if (!selected.length) throw new CopilotError("\u8FD9\u5904\u4FEE\u6539\u5DF2\u7ECF\u5904\u7406\u8FC7\u4E86", 409, "PROPOSAL_DECIDED");
      if (action === "reject")
        for (let hunk of selected) hunk.decision = "rejected";
      else {
        let target = resolveTarget2(thread, { type: proposal.targetType, id: proposal.targetId, field: proposal.fieldName || void 0 });
        if (opts.expectedHash && opts.expectedHash !== sha256(target.content))
          throw new CopilotError("\u7F16\u8F91\u533A\u7684\u5185\u5BB9\u6709\u5C1A\u672A\u4FDD\u5B58\u7684\u6539\u52A8\u6216\u521A\u88AB\u4FEE\u6539\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5", 409, "DRAFT_CHANGED");
        let located = null;
        try {
          located = relocateHunks(target.content, selected);
        } catch (e10) {
          if (!(e10 instanceof CopilotError)) throw e10;
          for (let hunk of selected) hunk.decision = "conflicted";
          result2.conflict = "\u8FD9\u6BB5\u5185\u5BB9\u5DF2\u88AB\u624B\u52A8\u4FEE\u6539\uFF0C\u8BE5\u5904\u63D0\u8BAE\u5DF2\u5931\u6548\uFF1B\u53EF\u4EE5\u8BA9\u52A9\u624B\u57FA\u4E8E\u6700\u65B0\u5185\u5BB9\u91CD\u65B0\u63D0\u8BAE\u3002";
        }
        if (located) {
          assertTargetEditable(target, { appendOnly: isAppendOnly(target.content, located) });
          let next = applyHunks(target.content, located), baseline = ensureBaselineVersion(target, { source: "before_ai_snapshot", summary: "\u52A9\u624B\u4FEE\u6539\u524D", threadId: thread.id, proposalId: id });
          writeTarget(target, next);
          let applied = recordVersion({ ...target, content: next }, next, {
            source: opts.auto ? "ai_auto_apply" : "ai_apply",
            summary: proposal.summary || "\u52A9\u624B\u4FEE\u6539",
            threadId: thread.id,
            proposalId: id
          });
          beforeVersionId ??= baseline.id, appliedVersionId = applied.id, advanceKnownContent(thread, target.key, target.content, next);
          for (let hunk of selected) hunk.decision = "accepted";
          for (let hunk of hunks.filter((h) => h.decision === "pending"))
            try {
              let [fresh] = relocateHunks(next, [hunk]);
              hunk.start = fresh.start, hunk.end = fresh.end;
            } catch {
            }
          result2.target = target.ref, result2.content = next, result2.content_hash = sha256(next), result2.version_no = applied.versionNo;
        }
      }
      result2.status = proposalStatus(hunks, !!opts.auto);
    }
    return db.update(schema_exports.assistantProposals).set({
      status: result2.status,
      payloadJson: JSON.stringify(payload),
      beforeVersionId,
      appliedVersionId,
      syncedToModel: 0,
      decidedAt: now()
    }).where(eq(schema_exports.assistantProposals.id, id)).run(), refreshThreadCounts(thread.id), result2;
  });
}
var UNDOABLE = /* @__PURE__ */ new Set(["accepted", "auto_applied", "partially_accepted", "pending"]);
function undoProposal(id, opts = {}) {
  return db.transaction(() => {
    let proposal = getProposal(id), thread = getThread(proposal.threadId);
    if (assertThreadWritable(thread), !proposal.beforeVersionId || !proposal.appliedVersionId || !UNDOABLE.has(proposal.status))
      throw new CopilotError("\u8FD9\u6761\u63D0\u8BAE\u6CA1\u6709\u53EF\u64A4\u9500\u7684\u6539\u52A8", 409, "UNDO_UNAVAILABLE");
    let target = resolveTarget2(thread, { type: proposal.targetType, id: proposal.targetId, field: proposal.fieldName || void 0 }), applied = getVersion(target.ref, proposal.appliedVersionId), before2 = getVersion(target.ref, proposal.beforeVersionId), currentHash = sha256(target.content);
    if (opts.expectedHash && opts.expectedHash !== currentHash)
      throw new CopilotError("\u7F16\u8F91\u533A\u7684\u5185\u5BB9\u6709\u5C1A\u672A\u4FDD\u5B58\u7684\u6539\u52A8\u6216\u521A\u88AB\u4FEE\u6539\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5", 409, "DRAFT_CHANGED");
    if (applied.contentHash !== currentHash)
      throw new CopilotError("\u8FD9\u6B21\u4FEE\u6539\u4E4B\u540E\u5185\u5BB9\u53C8\u6709\u53D8\u5316\uFF0C\u4E0D\u80FD\u76F4\u63A5\u64A4\u9500\uFF1B\u8BF7\u5230\u300C\u7248\u672C\u8BB0\u5F55\u300D\u91CC\u5BF9\u6BD4\u540E\u56DE\u9000\u3002", 409, "UNDO_STALE");
    assertTargetEditable(target, { appendOnly: before2.contentSnapshot.startsWith(target.content) }), writeTarget(target, before2.contentSnapshot);
    let version4 = recordVersion({ ...target, content: before2.contentSnapshot }, before2.contentSnapshot, {
      source: "rollback",
      summary: `\u64A4\u9500\uFF1A${proposal.summary || "\u52A9\u624B\u4FEE\u6539"}`,
      threadId: thread.id,
      proposalId: id
    });
    advanceKnownContent(thread, target.key, target.content, before2.contentSnapshot);
    let payload = parseJson(proposal.payloadJson, { tool: "" });
    for (let hunk of payload.edits ?? []) hunk.decision === "pending" && (hunk.decision = "rejected");
    return db.update(schema_exports.assistantProposals).set({ status: "undone", payloadJson: JSON.stringify(payload), syncedToModel: 0, decidedAt: now() }).where(eq(schema_exports.assistantProposals.id, id)).run(), refreshThreadCounts(thread.id), {
      proposal_id: id,
      status: "undone",
      target: target.ref,
      content: before2.contentSnapshot,
      content_hash: sha256(before2.contentSnapshot),
      version_no: version4.versionNo
    };
  });
}
function rollbackToVersion(thread, rawTarget, versionId, opts = {}) {
  return db.transaction(() => {
    assertThreadWritable(thread);
    let target = resolveTarget2(thread, rawTarget), version4 = getVersion(target.ref, versionId);
    if (opts.expectedHash && opts.expectedHash !== sha256(target.content))
      throw new CopilotError("\u7F16\u8F91\u533A\u7684\u5185\u5BB9\u6709\u5C1A\u672A\u4FDD\u5B58\u7684\u6539\u52A8\u6216\u521A\u88AB\u4FEE\u6539\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5", 409, "DRAFT_CHANGED");
    if (version4.contentSnapshot === target.content) throw new CopilotError("\u5F53\u524D\u5185\u5BB9\u5DF2\u7ECF\u662F\u8FD9\u4E2A\u7248\u672C", 409, "VERSION_CURRENT");
    assertTargetEditable(target, { appendOnly: version4.contentSnapshot.startsWith(target.content) }), ensureBaselineVersion(target, { source: "manual_checkpoint", summary: "\u56DE\u9000\u524D\u7684\u5185\u5BB9", threadId: thread.id }), writeTarget(target, version4.contentSnapshot);
    let recorded = recordVersion({ ...target, content: version4.contentSnapshot }, version4.contentSnapshot, {
      source: "rollback",
      summary: `\u56DE\u9000\u81F3\u7248\u672C ${version4.versionNo}`,
      threadId: thread.id
    });
    return addTimelineEvent(thread.id, "event", `\u5DF2\u5C06\u300C${target.label}\u300D\u56DE\u9000\u81F3\u7248\u672C ${version4.versionNo}`), refreshThreadCounts(thread.id), {
      target: target.ref,
      content: version4.contentSnapshot,
      content_hash: sha256(version4.contentSnapshot),
      version_no: recorded.versionNo
    };
  });
}

export { EDIT_TOOLS, MAX_EDITS_PER_CALL, MAX_SECTION_CHARS, UNDOABLE, adoptNewlines, advanceKnownContent, applyHunks, assertNoOverlap, buildHunks, createMemoProposal, createTextProposal, decideProposal, isAppendOnly, lineOf, locateUnique, makeHunk, nearbyLines, normalizeNewlines, proposalStatus, relocateHunks, rollbackToVersion, undoProposal };
