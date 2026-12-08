// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../../db/index";
import { schema_exports } from "../../db/schema";
import { now } from "../../utils/response";

import { randomUUID as randomUUID8 } from "node:crypto";
import { and, asc, desc, eq, gt, inArray, sql } from "drizzle-orm";
var CopilotError = class extends Error {
  constructor(message, status2 = 400, reason = "INVALID_REQUEST") {
    super(message);
    this.status = status2;
    this.reason = reason;
    this.name = "CopilotError";
  }
  status;
  reason;
};
function parseId(value, label = "\u7F16\u53F7") {
  let id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) throw new CopilotError(`${label}\u65E0\u6548`);
  return id;
}
var STAGES = {
  plan: { title: "\u5206\u96C6\u89C4\u5212", perEpisode: !1 },
  rewrite: { title: "\u5168\u5267\u6539\u5199\u7EDF\u7B79", perEpisode: !1 },
  assets: { title: "\u8D44\u4EA7\u8BA8\u8BBA", perEpisode: !1 },
  storyboard: { title: "\u5206\u955C\u65B9\u6848", perEpisode: !1 },
  ep_script: { title: "\u5267\u672C\u6539\u5199", perEpisode: !0 },
  ep_assets: { title: "\u672C\u96C6\u8D44\u4EA7", perEpisode: !0 },
  ep_videos: { title: "\u5206\u955C\u63D0\u793A\u8BCD", perEpisode: !0 },
  // 项目页「分镜头规划」阶段选中某一集时的会话：能改的内容与 ep_videos 相同（镜头的文字字段），另带本集剧本作参考
  ep_storyboard: { title: "\u5206\u955C\u89C4\u5212", perEpisode: !0 }
};
function isStageKey(value) {
  return typeof value == "string" && Object.hasOwn(STAGES, value);
}
function loadProject(projectId) {
  let drama = db.select().from(schema_exports.dramas).where(eq(schema_exports.dramas.id, projectId)).get();
  if (!drama || drama.deletedAt) throw new CopilotError("\u9879\u76EE\u4E0D\u5B58\u5728", 404, "PROJECT_NOT_FOUND");
  return drama;
}
function loadEpisode2(episodeId) {
  let ep2 = db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, episodeId)).get();
  return ep2 && !ep2.deletedAt ? ep2 : null;
}
function resolveScope(input2) {
  let projectId = parseId(input2.project_id, "\u9879\u76EE\u7F16\u53F7");
  if (loadProject(projectId), !isStageKey(input2.stage_key)) throw new CopilotError("\u672A\u77E5\u9636\u6BB5");
  let stageKey = input2.stage_key, perEpisode = STAGES[stageKey].perEpisode, hasEpisode = input2.episode_id !== void 0 && input2.episode_id !== null;
  if (perEpisode !== hasEpisode) throw new CopilotError("\u9636\u6BB5\u4E0E\u96C6\u4E0D\u5339\u914D");
  if (!perEpisode)
    return { projectId, episodeId: null, episodeNumber: null, stageKey, scopeKey: `drama:${projectId}:${stageKey}`, title: STAGES[stageKey].title };
  let episodeId = parseId(input2.episode_id, "\u96C6\u7F16\u53F7"), ep2 = loadEpisode2(episodeId);
  if (!ep2 || ep2.dramaId !== projectId) throw new CopilotError("\u8BE5\u96C6\u4E0D\u5C5E\u4E8E\u5F53\u524D\u9879\u76EE", 404, "EPISODE_NOT_FOUND");
  return {
    projectId,
    episodeId,
    episodeNumber: ep2.episodeNumber,
    stageKey,
    scopeKey: `drama:${projectId}:ep:${episodeId}:${stageKey}`,
    title: `${STAGES[stageKey].title} \xB7 \u7B2C ${ep2.episodeNumber} \u96C6`
  };
}
function getThread(id) {
  let thread = db.select().from(schema_exports.assistantThreads).where(eq(schema_exports.assistantThreads.id, id)).get();
  if (!thread) throw new CopilotError("\u5BF9\u8BDD\u4E0D\u5B58\u5728", 404, "THREAD_NOT_FOUND");
  return thread;
}
function findActiveThread(scopeKey) {
  return db.select().from(schema_exports.assistantThreads).where(and(eq(schema_exports.assistantThreads.scopeKey, scopeKey), eq(schema_exports.assistantThreads.isArchived, 0))).get();
}
function assertThreadIdle(thread) {
  if (thread.status === "streaming") throw new CopilotError("\u8BF7\u7B49\u5F85\u672C\u8F6E\u56DE\u590D\u5B8C\u6210", 409, "THREAD_BUSY");
}
function assertThreadWritable(thread) {
  if (thread.isArchived) throw new CopilotError("\u5386\u53F2\u5BF9\u8BDD\u53EA\u8BFB", 409, "THREAD_ARCHIVED");
}
function openThread(input2, opts = {}) {
  return db.transaction(() => {
    let scope = resolveScope(input2), current = findActiveThread(scope.scopeKey);
    if (current && !opts.fresh) return current;
    let title2 = scope.title;
    if (current) {
      if (assertThreadIdle(current), current.messageCount === 0) return current;
      db.update(schema_exports.assistantThreads).set({ isArchived: 1, updatedAt: now() }).where(eq(schema_exports.assistantThreads.id, current.id)).run();
      let total2 = db.select({ n: sql`count(*)` }).from(schema_exports.assistantThreads).where(eq(schema_exports.assistantThreads.scopeKey, scope.scopeKey)).get()?.n ?? 1;
      title2 = `${scope.title} (${total2 + 1})`;
    }
    let ts2 = now(), inserted = db.insert(schema_exports.assistantThreads).values({
      projectType: "drama",
      projectId: scope.projectId,
      episodeId: scope.episodeId,
      stageKey: scope.stageKey,
      scopeKey: scope.scopeKey,
      title: title2,
      providerSessionSeed: randomUUID8(),
      createdAt: ts2,
      updatedAt: ts2
    }).run();
    return getThread(Number(inserted.lastInsertRowid));
  });
}
function listScopeThreads(scopeKey) {
  return db.select().from(schema_exports.assistantThreads).where(eq(schema_exports.assistantThreads.scopeKey, scopeKey)).orderBy(desc(schema_exports.assistantThreads.id)).all();
}
function deleteThread(id) {
  db.transaction(() => {
    db.delete(schema_exports.assistantProposals).where(eq(schema_exports.assistantProposals.threadId, id)).run(), db.delete(schema_exports.assistantMessages).where(eq(schema_exports.assistantMessages.threadId, id)).run(), db.delete(schema_exports.copilotCompactions).where(eq(schema_exports.copilotCompactions.threadId, id)).run(), db.delete(schema_exports.assistantThreads).where(eq(schema_exports.assistantThreads.id, id)).run();
  });
}
function listMessages(threadId, afterId = 0) {
  return db.select().from(schema_exports.assistantMessages).where(and(eq(schema_exports.assistantMessages.threadId, threadId), gt(schema_exports.assistantMessages.id, afterId))).orderBy(asc(schema_exports.assistantMessages.id)).all();
}
function listProposals(threadId) {
  return db.select().from(schema_exports.assistantProposals).where(eq(schema_exports.assistantProposals.threadId, threadId)).orderBy(asc(schema_exports.assistantProposals.id)).all();
}
function getProposal(id) {
  let row = db.select().from(schema_exports.assistantProposals).where(eq(schema_exports.assistantProposals.id, id)).get();
  if (!row) throw new CopilotError("\u4FEE\u6539\u63D0\u8BAE\u4E0D\u5B58\u5728", 404, "PROPOSAL_NOT_FOUND");
  return row;
}
function refreshThreadCounts(threadId) {
  let pending = db.select({ n: sql`count(*)` }).from(schema_exports.assistantProposals).where(and(eq(schema_exports.assistantProposals.threadId, threadId), eq(schema_exports.assistantProposals.status, "pending"))).get()?.n ?? 0, chat = db.select({ n: sql`count(*)` }).from(schema_exports.assistantMessages).where(and(
    eq(schema_exports.assistantMessages.threadId, threadId),
    eq(schema_exports.assistantMessages.kind, "chat"),
    inArray(schema_exports.assistantMessages.role, ["user", "assistant"])
  )).get()?.n ?? 0;
  db.update(schema_exports.assistantThreads).set({ pendingProposalCount: pending, messageCount: chat, updatedAt: now() }).where(eq(schema_exports.assistantThreads.id, threadId)).run();
}
function addTimelineEvent(threadId, kind, content) {
  db.insert(schema_exports.assistantMessages).values({ threadId, role: "tool", kind, content, status: "done", createdAt: now() }).run();
}
var MEMO_LIMITS = {
  project: { items: 30, chars: 2e3, itemChars: 100 },
  thread: { items: 25, chars: 1500, itemChars: 120 }
}, MEMO_CATEGORIES = /* @__PURE__ */ new Set(["character", "tone", "taboo", "term"]), charCount = (text9) => [...text9].length;
function normalizeMemoItems(raw2, scope) {
  let limit = MEMO_LIMITS[scope], label = scope === "project" ? "\u9879\u76EE\u5907\u5FD8" : "\u672C\u9636\u6BB5\u8981\u6C42";
  if (!Array.isArray(raw2)) throw new CopilotError("\u5907\u5FD8\u683C\u5F0F\u65E0\u6548");
  if (raw2.length > limit.items) throw new CopilotError(`${label}\u6700\u591A ${limit.items} \u6761\uFF0C\u8BF7\u5148\u7CBE\u7B80`, 400, "MEMO_LIMIT");
  let ids2 = /* @__PURE__ */ new Set(), total2 = 0, ts2 = now(), items = raw2.map((entry2) => {
    let text9 = typeof entry2?.text == "string" ? entry2.text.trim() : "";
    if (!text9) throw new CopilotError("\u5907\u5FD8\u6761\u76EE\u4E0D\u80FD\u4E3A\u7A7A");
    if (/[\r\n]/.test(text9)) throw new CopilotError("\u6BCF\u6761\u5907\u5FD8\u53EA\u5199\u4E00\u53E5\u8BDD\uFF0C\u4E0D\u8981\u6362\u884C", 400, "MEMO_LIMIT");
    if (charCount(text9) > limit.itemChars)
      throw new CopilotError(`\u6BCF\u6761\u5907\u5FD8\u4E0D\u8D85\u8FC7 ${limit.itemChars} \u5B57\uFF0C\u8BF7\u7CBE\u7B80\u4E3A\u4E00\u53E5\u8BDD`, 400, "MEMO_LIMIT");
    let id = typeof entry2.id == "string" && entry2.id && entry2.id.length <= 64 ? entry2.id : randomUUID8().slice(0, 8);
    if (ids2.has(id)) throw new CopilotError("\u5907\u5FD8\u6761\u76EE\u7F16\u53F7\u91CD\u590D");
    ids2.add(id), total2 += charCount(text9);
    let source = entry2.source === "ai_confirmed" || entry2.source === "ai" ? entry2.source : "user", category = typeof entry2.category == "string" && MEMO_CATEGORIES.has(entry2.category) ? entry2.category : void 0;
    return { id, text: text9, ...category ? { category } : {}, source, updated_at: typeof entry2.updated_at == "string" ? entry2.updated_at : ts2 };
  });
  if (total2 > limit.chars) throw new CopilotError(`${label}\u603B\u5B57\u6570\u4E0D\u8D85\u8FC7 ${limit.chars} \u5B57\uFF0C\u8BF7\u5148\u7CBE\u7B80`, 400, "MEMO_LIMIT");
  return items;
}
function applyMemoOps(items, ops, source) {
  if (!Array.isArray(ops) || !ops.length || ops.length > 30) throw new CopilotError("\u5907\u5FD8\u64CD\u4F5C\u65E0\u6548");
  let list = items.map((item) => ({ ...item })), ts2 = now();
  for (let op2 of ops) {
    let targetId = typeof op2?.id == "string" ? op2.id : typeof op2?.memo_id == "string" ? op2.memo_id : "", pos = list.findIndex((item) => item.id === targetId), text9 = typeof op2?.text == "string" ? op2.text.trim() : "", category = typeof op2?.category == "string" ? op2.category : void 0;
    if (op2?.action === "add") {
      if (!text9) throw new CopilotError("\u65B0\u589E\u5907\u5FD8\u9700\u8981 text");
      list.push({ id: randomUUID8().slice(0, 8), text: text9, ...category ? { category } : {}, source, updated_at: ts2 });
    } else if (op2?.action === "update") {
      if (pos < 0) throw new CopilotError(`\u627E\u4E0D\u5230\u5907\u5FD8\u6761\u76EE ${targetId || "(\u7F3A\u5C11 id)"}\uFF0C\u8BF7\u6309\u5F53\u524D\u6E05\u5355\u91CC\u7684 id \u64CD\u4F5C`, 409, "MEMO_CHANGED");
      if (!text9) throw new CopilotError("\u4FEE\u6539\u5907\u5FD8\u9700\u8981 text");
      list[pos] = { ...list[pos], text: text9, ...category ? { category } : {}, source, updated_at: ts2 };
    } else if (op2?.action === "remove") {
      if (pos < 0) throw new CopilotError(`\u627E\u4E0D\u5230\u5907\u5FD8\u6761\u76EE ${targetId || "(\u7F3A\u5C11 id)"}\uFF0C\u8BF7\u6309\u5F53\u524D\u6E05\u5355\u91CC\u7684 id \u64CD\u4F5C`, 409, "MEMO_CHANGED");
      list.splice(pos, 1);
    } else
      throw new CopilotError("\u5907\u5FD8\u64CD\u4F5C\u53EA\u652F\u6301 add / update / remove");
  }
  return list;
}
function parseMemo(json3) {
  try {
    let parsed = JSON.parse(json3 || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
function getProjectMemo(projectId, projectType = "drama") {
  let row = db.select().from(schema_exports.projectMemos).where(and(eq(schema_exports.projectMemos.projectType, projectType), eq(schema_exports.projectMemos.projectId, projectId))).get();
  return { version: row?.version ?? 0, items: parseMemo(row?.itemsJson) };
}
function saveProjectMemo(projectId, rawItems, expectedVersion) {
  return db.transaction(() => {
    loadProject(projectId);
    let current = getProjectMemo(projectId);
    if (Number(expectedVersion) !== current.version)
      throw new CopilotError("\u9879\u76EE\u5907\u5FD8\u5DF2\u5728\u522B\u5904\u66F4\u65B0\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5", 409, "MEMO_CHANGED");
    let items = normalizeMemoItems(rawItems, "project"), ts2 = now();
    return current.version === 0 ? db.insert(schema_exports.projectMemos).values({ projectType: "drama", projectId, itemsJson: JSON.stringify(items), version: 1, createdAt: ts2, updatedAt: ts2 }).run() : db.update(schema_exports.projectMemos).set({ itemsJson: JSON.stringify(items), version: current.version + 1, updatedAt: ts2 }).where(and(eq(schema_exports.projectMemos.projectType, "drama"), eq(schema_exports.projectMemos.projectId, projectId))).run(), getProjectMemo(projectId);
  });
}
function getThreadMemo(thread) {
  return parseMemo(thread.threadMemoJson);
}
function saveThreadMemo(threadId, rawItems) {
  let items = normalizeMemoItems(rawItems, "thread");
  return db.update(schema_exports.assistantThreads).set({ threadMemoJson: JSON.stringify(items), updatedAt: now() }).where(eq(schema_exports.assistantThreads.id, threadId)).run(), items;
}
function threadView(thread) {
  let episodeNumber = thread.episodeId ? loadEpisode2(thread.episodeId)?.episodeNumber ?? null : null;
  return {
    id: thread.id,
    project_type: thread.projectType,
    project_id: thread.projectId,
    episode_id: thread.episodeId,
    episode_number: episodeNumber,
    stage_key: thread.stageKey,
    scope_key: thread.scopeKey,
    is_archived: thread.isArchived === 1,
    title: thread.title,
    title_customized: thread.titleCustomized === 1,
    model: thread.model,
    reasoning_effort: thread.reasoningEffort,
    auto_apply: thread.autoApply === 1,
    status: thread.status,
    unread: thread.unread === 1,
    pending_proposal_count: thread.pendingProposalCount,
    message_count: thread.messageCount,
    snapshot_version: thread.snapshotVersion,
    thread_memo: getThreadMemo(thread),
    usage_total: {
      input_tokens: thread.totalInputTokens,
      cache_read_tokens: thread.totalCacheReadTokens,
      cache_creation_tokens: thread.totalCacheWriteTokens,
      output_tokens: thread.totalOutputTokens,
      cost_cny: thread.totalCostCny
    },
    created_at: thread.createdAt,
    updated_at: thread.updatedAt
  };
}
function parseJson(raw2, fallback) {
  if (!raw2) return fallback;
  try {
    return JSON.parse(raw2);
  } catch {
    return fallback;
  }
}
function messageView(message) {
  return {
    id: message.id,
    role: message.role,
    kind: message.kind,
    content: message.content,
    quote: parseJson(message.quoteJson, null),
    status: message.status,
    model: message.model,
    usage: parseJson(message.usageJson, null),
    error: message.error,
    created_at: message.createdAt
  };
}
function proposalView(proposal) {
  let payload = parseJson(proposal.payloadJson, {});
  return {
    id: proposal.id,
    thread_id: proposal.threadId,
    message_id: proposal.messageId,
    proposal_type: proposal.proposalType,
    target: proposal.proposalType === "project_memo" ? null : { type: proposal.targetType, id: proposal.targetId, ...proposal.fieldName ? { field: proposal.fieldName } : {} },
    target_label: payload.target_label ?? "",
    summary: proposal.summary,
    edits: Array.isArray(payload.edits) ? payload.edits : [],
    memo: payload.memo ?? null,
    status: proposal.status,
    before_version_id: proposal.beforeVersionId,
    applied_version_id: proposal.appliedVersionId,
    decided_at: proposal.decidedAt,
    created_at: proposal.createdAt
  };
}
function versionView(version4, withContent = !1) {
  return {
    id: version4.id,
    version_no: version4.versionNo,
    source: version4.source,
    summary: version4.summary,
    content_hash: version4.contentHash,
    chars: [...version4.contentSnapshot].length,
    thread_id: version4.threadId,
    proposal_id: version4.proposalId,
    created_at: version4.createdAt,
    ...withContent ? { content: version4.contentSnapshot } : {}
  };
}
function threadDetail(threadId) {
  let thread = getThread(threadId);
  return {
    thread: threadView(thread),
    messages: listMessages(threadId).map(messageView),
    proposals: listProposals(threadId).map(proposalView),
    project_memo: getProjectMemo(thread.projectId)
  };
}
function sidebarSummary() {
  return db.select({ thread: schema_exports.assistantThreads, episodeNumber: schema_exports.episodes.episodeNumber }).from(schema_exports.assistantThreads).leftJoin(schema_exports.episodes, eq(schema_exports.episodes.id, schema_exports.assistantThreads.episodeId)).where(and(eq(schema_exports.assistantThreads.isArchived, 0), gt(schema_exports.assistantThreads.messageCount, 0))).orderBy(desc(schema_exports.assistantThreads.updatedAt), desc(schema_exports.assistantThreads.id)).all().map(({ thread, episodeNumber }) => ({
    id: thread.id,
    project_type: thread.projectType,
    project_id: thread.projectId,
    episode_id: thread.episodeId,
    episode_number: episodeNumber ?? null,
    stage_key: thread.stageKey,
    title: thread.title,
    title_customized: thread.titleCustomized === 1,
    status: thread.status,
    unread: thread.unread === 1,
    pending_proposal_count: thread.pendingProposalCount,
    updated_at: thread.updatedAt
  }));
}

export { CopilotError, MEMO_CATEGORIES, MEMO_LIMITS, STAGES, addTimelineEvent, applyMemoOps, assertThreadIdle, assertThreadWritable, charCount, deleteThread, findActiveThread, getProjectMemo, getProposal, getThread, getThreadMemo, isStageKey, listMessages, listProposals, listScopeThreads, loadEpisode2, loadProject, messageView, normalizeMemoItems, openThread, parseId, parseJson, parseMemo, proposalView, refreshThreadCounts, resolveScope, saveProjectMemo, saveThreadMemo, sidebarSummary, threadDetail, threadView, versionView };
