// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid } from "../contracts/common";
import { normalizeWorkspacePath } from "../contracts/workspace";
import { buildFileDiffFromContents, computeDiffVersion, findDiffLine, reconcileCommentWithFile } from "./parser";
import { WorkbenchError } from "../errors";
import { LocalWorkspace } from "../workspace/local";
import { GIT_NO_EXTERNAL_DIFF, GitClient } from "../worktree/git";

import { constants as fsConstants, promises as fs45 } from "node:fs";
import path60 from "node:path";
async function readBoundedDiffBuffer(size2, budget, read) {
  let limit = Math.min(MAX_DIFF_FILE_BYTES, budget.remaining);
  if (!Number.isSafeInteger(size2) || size2 < 0 || size2 > limit) return;
  let buffer = await read(limit);
  if (!(buffer.length !== size2 || buffer.length > limit))
    return budget.remaining -= buffer.length, buffer;
}
function renderCommentsPreview(comments) {
  return `Comments on the diff:
${comments.map((x2, i) => `${i + 1}. ${x2.path} line ${x2.line} (${x2.side === "old" ? "old version" : "new version"}): ${x2.text}`).join(`
`)}`;
}
function parsePorcelainZ(output) {
  if (!output) return [];
  let tokens = output.split("\0"), entries = [];
  for (let i = 0; i < tokens.length; i++) {
    let token = tokens[i];
    if (token.length < 4) continue;
    let x2 = token[0], y2 = token[1], filePath = token.slice(3).replace(/\\/g, "/");
    if (!filePath) continue;
    if (x2 === "?" && y2 === "?") {
      entries.push({ path: filePath, oldPath: null, status: "untracked" });
      continue;
    }
    if (x2 === "R" || y2 === "R" || x2 === "C" || y2 === "C") {
      let oldPath = (tokens[i + 1] ?? "").replace(/\\/g, "/") || null;
      i += 1, entries.push({
        path: filePath,
        oldPath,
        status: x2 === "C" || y2 === "C" ? "copied" : "renamed"
      });
      continue;
    }
    let status2 = "modified";
    x2 === "D" || y2 === "D" ? status2 = "deleted" : (x2 === "A" || y2 === "A") && (status2 = "added"), entries.push({ path: filePath, oldPath: null, status: status2 });
  }
  return entries;
}
function parseNameStatusZ(output) {
  if (!output) return [];
  let tokens = output.split("\0"), entries = [];
  for (let i = 0; i < tokens.length; ) {
    let code = tokens[i++];
    if (!code) continue;
    let letter = code[0];
    if (letter === "R" || letter === "C") {
      let oldPath = (tokens[i++] ?? "").replace(/\\/g, "/"), newPath = (tokens[i++] ?? "").replace(/\\/g, "/");
      if (!oldPath || !newPath) break;
      entries.push({ path: newPath, oldPath, status: letter === "R" ? "renamed" : "copied" });
      continue;
    }
    let filePath = (tokens[i++] ?? "").replace(/\\/g, "/");
    if (!filePath) break;
    entries.push({ path: filePath, oldPath: null, status: letter === "A" ? "added" : letter === "D" ? "deleted" : "modified" });
  }
  return entries;
}
async function readSafeWorkspaceFile(cwd, relPath, budget) {
  try {
    let normalized = normalizeWorkspacePath(relPath), realRoot = await fs45.realpath(cwd), target = path60.resolve(realRoot, ...normalized.split("/")), realTarget = await fs45.realpath(target), rel = path60.relative(realRoot, realTarget);
    if (rel.startsWith(`..${path60.sep}`) || rel === ".." || path60.isAbsolute(rel))
      return;
    let handle = await fs45.open(realTarget, fsConstants.O_RDONLY | (fsConstants.O_NONBLOCK ?? 0));
    try {
      let stat3 = await handle.stat();
      return stat3.isFile() ? await readBoundedDiffBuffer(stat3.size, budget, async () => {
        let buffer = Buffer.alloc(stat3.size + 1), offset = 0;
        for (; offset < buffer.length; ) {
          let { bytesRead } = await handle.read(buffer, offset, buffer.length - offset, null);
          if (bytesRead === 0) break;
          offset += bytesRead;
        }
        if ((await handle.stat()).size !== stat3.size) throw new Error("Diff file changed size during read");
        return buffer.subarray(0, offset);
      }) : void 0;
    } finally {
      await handle.close();
    }
  } catch (error48) {
    let code = error48.code;
    return code === "ENOENT" || code === "ENOTDIR" ? null : void 0;
  }
}
async function isMissingWorkspaceFile(cwd, relPath) {
  try {
    let normalized = normalizeWorkspacePath(relPath);
    return await fs45.lstat(path60.resolve(cwd, ...normalized.split("/"))), !1;
  } catch (error48) {
    let code = error48.code;
    return code === "ENOENT" || code === "ENOTDIR";
  }
}
let MAX_DIFF_FILE_BYTES, BASELINE_MAX_BYTES, BASELINE_SESSIONS_MAX, COMMIT_ID, WorkbenchDiffService;






    MAX_DIFF_FILE_BYTES = 2 * 1024 * 1024, BASELINE_MAX_BYTES = 64 * 1024 * 1024, BASELINE_SESSIONS_MAX = 8;
    COMMIT_ID = /^[0-9a-f]{7,64}$/i, WorkbenchDiffService = class {
      getService;
      commentStore;
      workspaceForSession;
      repoTrusted;
      git;
      statsListeners = /* @__PURE__ */ new Set();
      /** Non-git baseline snapshots: sessionId -> Map<relPath, Buffer>. */
      baselines = /* @__PURE__ */ new Map();
      /** Files left out of a baseline by the byte budget (S-54). */
      baselineSkipped = /* @__PURE__ */ new Map();
      /** Previously seen changed files per session, to surface external deletions cleanly (DIFF-02). */
      previousChanged = /* @__PURE__ */ new Map();
      constructor(opts) {
        this.getService = opts.service, this.commentStore = opts.commentStore, this.workspaceForSession = opts.workspaceForSession, this.repoTrusted = opts.repoTrusted, this.git = opts.git instanceof GitClient ? opts.git : new GitClient(opts.git ?? {});
      }
      /** Subscribe to `diff.stats` notifications whenever a session's diff stats are computed/refreshed. */
      onDiffStats(listener) {
        return this.statsListeners.add(listener), () => {
          this.statsListeners.delete(listener);
        };
      }
      resolveSessionCwd(accountId, sessionId2) {
        let session = this.getService().getSession(accountId, sessionId2), cwd = session.worktreePath || session.cwd;
        if (!cwd) throw new WorkbenchError("SESSION_LOAD_FAILED", "session has no working folder", { hint: "cwd_missing" });
        let baseRef = session.worktreePath && typeof session.baseRef == "string" && COMMIT_ID.test(session.baseRef) ? session.baseRef : null;
        return { cwd, archived: session.live.state === "archived" || session.archivedAt !== null, baseRef };
      }
      async openWorkspace(accountId, sessionId2, cwd) {
        return this.workspaceForSession ? await this.workspaceForSession(accountId, sessionId2, cwd) : await LocalWorkspace.open(cwd);
      }
      /**
       * Capture or replace a baseline snapshot for non-Git workspaces (or tests using MemoryWorkspace).
       */
      async captureBaseline(accountId, sessionId2, files) {
        let { cwd, archived } = this.resolveSessionCwd(accountId, sessionId2);
        if (archived) {
          this.dropBaseline(sessionId2);
          return;
        }
        let snap = /* @__PURE__ */ new Map();
        if (files) {
          let skipped2 = /* @__PURE__ */ new Set(), total3 = 0;
          for (let [rel, content] of Object.entries(files)) {
            let norm3 = normalizeWorkspacePath(rel), size2 = Buffer.isBuffer(content) ? content.length : Buffer.byteLength(content);
            if (size2 > MAX_DIFF_FILE_BYTES || total3 + size2 > BASELINE_MAX_BYTES) {
              skipped2.add(norm3);
              continue;
            }
            let buf = Buffer.from(content);
            total3 += buf.length, snap.set(norm3, buf);
          }
          this.keepBaseline(sessionId2, snap, skipped2);
          return;
        }
        let ws2 = await this.openWorkspace(accountId, sessionId2, cwd), entries = await ws2.list("", { recursive: !0, limit: 5e3 }), skipped = /* @__PURE__ */ new Set(), total2 = 0;
        for (let entry2 of entries) {
          if (entry2.type !== "file" || entry2.path.startsWith(".git/") || entry2.size > MAX_DIFF_FILE_BYTES) continue;
          if (total2 + entry2.size > BASELINE_MAX_BYTES) {
            skipped.add(entry2.path);
            continue;
          }
          let read = await ws2.read(entry2.path, { encoding: "base64", maxBytes: MAX_DIFF_FILE_BYTES }), buf = Buffer.from(read.content, "base64");
          if (read.truncated || total2 + buf.length > BASELINE_MAX_BYTES) {
            skipped.add(entry2.path);
            continue;
          }
          total2 += buf.length, snap.set(entry2.path, buf);
        }
        this.keepBaseline(sessionId2, snap, skipped);
      }
      /** S-54: at most BASELINE_SESSIONS_MAX resident baselines (least recently captured dropped). */
      keepBaseline(sessionId2, snap, skipped) {
        for (this.baselines.delete(sessionId2), this.baselines.set(sessionId2, snap), skipped.size > 0 ? this.baselineSkipped.set(sessionId2, skipped) : this.baselineSkipped.delete(sessionId2); this.baselines.size > BASELINE_SESSIONS_MAX; ) {
          let oldest = this.baselines.keys().next().value;
          this.dropBaseline(oldest);
        }
      }
      /** Forget a session's baseline (archived sessions, eviction). */
      dropBaseline(sessionId2) {
        this.baselines.delete(sessionId2), this.baselineSkipped.delete(sessionId2), this.previousChanged.delete(sessionId2);
      }
      /**
       * Compute the full diff snapshot, per-file +/- stats, and reconciled draft line comments for a session.
       */
      async getSessionDiff(accountId, sessionId2, opts) {
        let target = this.resolveSessionCwd(accountId, sessionId2), { cwd } = target, contextLines = opts?.contextLines ?? 3, isGit = !this.baselines.has(sessionId2) && await this.isGitWorktree(cwd) && await this.trustedRepo(accountId, sessionId2, cwd), mergeBase = isGit && target.baseRef ? await this.mergeBase(cwd, target.baseRef) : null, files = isGit ? await this.collectGitDiffs(sessionId2, cwd, contextLines, mergeBase) : await this.collectBaselineDiffs(accountId, sessionId2, cwd, contextLines), totalAdditions = 0, totalDeletions = 0, fileStats = [];
        for (let f of files)
          totalAdditions += f.additions, totalDeletions += f.deletions, fileStats.push({
            path: f.path,
            oldPath: f.oldPath !== "/dev/null" && f.oldPath !== f.path ? f.oldPath : null,
            status: f.status,
            additions: f.additions,
            deletions: f.deletions,
            isBinary: f.isBinary,
            diffVersion: f.diffVersion
          });
        let diffVersion = files.length === 0 ? computeDiffVersion(["empty", sessionId2]) : computeDiffVersion(files.map((f) => `${f.path}:${f.diffVersion}`)), stats = {
          diffVersion,
          totalAdditions,
          totalDeletions,
          files: fileStats
        }, comments = this.reconcileSessionComments(accountId, sessionId2, files);
        for (let listener of this.statsListeners)
          try {
            listener({ accountId, sessionId: sessionId2, payload: stats });
          } catch {
          }
        return {
          sessionId: sessionId2,
          cwd,
          branch: isGit ? await this.branchOf(cwd) : null,
          baseRef: isGit ? mergeBase ?? "HEAD" : null,
          diffVersion,
          isEmpty: files.length === 0,
          totalAdditions,
          totalDeletions,
          files,
          stats,
          comments
        };
      }
      /** Checked out branch; null without one. */
      async branchOf(cwd) {
        try {
          return (await this.git.run(["symbolic-ref", "--quiet", "--short", "HEAD"], { cwd, okCodes: [1, 128] })).stdout.toString().trim().slice(0, 300) || null;
        } catch {
          return null;
        }
      }
      /** Return just the `diff.stats` summary for the details card / toolbar +/- badge (DIFF-01). */
      async getDiffStats(accountId, sessionId2) {
        return (await this.getSessionDiff(accountId, sessionId2)).stats;
      }
      /**
       * Return the diff for a single file. If the file was externally deleted after being added/untracked,
       * returns a structured deleted `ParsedDiffFile` instead of crashing (DIFF-02).
       */
      async getFileDiff(accountId, sessionId2, filePath, opts) {
        let normalized = normalizeWorkspacePath(filePath);
        if (!normalized) throw new WorkbenchError("INVALID_COMMAND", "filePath is required");
        let found = (await this.getSessionDiff(accountId, sessionId2, opts)).files.find((f) => f.path === normalized || f.oldPath === normalized || f.newPath === normalized);
        if (found) return found;
        let { cwd } = this.resolveSessionCwd(accountId, sessionId2);
        return await (await this.openWorkspace(accountId, sessionId2, cwd)).stat(normalized) ? buildFileDiffFromContents({
          path: normalized,
          status: "modified",
          originalBuffer: Buffer.alloc(0),
          modifiedBuffer: Buffer.alloc(0),
          contextLines: opts?.contextLines
        }) : buildFileDiffFromContents({
          path: normalized,
          status: "deleted",
          originalBuffer: Buffer.alloc(0),
          modifiedBuffer: null,
          contextLines: opts?.contextLines,
          externallyDeleted: !0
        });
      }
      /** List all active (draft + stale) line comments for a session, reconciled with the current diff. */
      async listComments(accountId, sessionId2) {
        return (await this.getSessionDiff(accountId, sessionId2)).comments;
      }
      /**
       * Save a draft line comment bound to (filePath, side, lineNumber, diffVersion).
       * Does NOT execute or send anything to the model (DIFF-03).
       */
      async addComment(accountId, sessionId2, input2) {
        let { archived } = this.resolveSessionCwd(accountId, sessionId2);
        if (archived) throw new WorkbenchError("SESSION_ARCHIVED", "cannot comment on an archived session");
        let normalizedPath = normalizeWorkspacePath(input2.filePath);
        if (!normalizedPath) throw new WorkbenchError("INVALID_COMMAND", "filePath is required");
        let text9 = (input2.text ?? "").trim();
        if (!text9) throw new WorkbenchError("INVALID_COMMAND", "comment text cannot be empty");
        if (!Number.isInteger(input2.lineNumber) || input2.lineNumber < 1)
          throw new WorkbenchError("INVALID_COMMAND", "lineNumber must be a positive integer");
        let side2 = input2.side === "old" ? "old" : "new", snap = await this.getSessionDiff(accountId, sessionId2), file4 = snap.files.find((f) => f.path === normalizedPath) ?? null, diffVersion = input2.diffVersion?.trim() || file4?.diffVersion || snap.diffVersion, lineContent = input2.lineContent ?? "", hunkHeader = input2.hunkHeader ?? null;
        if (file4) {
          let found = findDiffLine(file4.hunks, side2, input2.lineNumber);
          found && (lineContent || (lineContent = found.line.content), hunkHeader || (hunkHeader = found.hunkHeader)), input2.diffVersion || (diffVersion = file4.diffVersion);
        }
        let created3 = this.commentStore.create({
          accountId,
          sessionId: sessionId2,
          filePath: normalizedPath,
          side: side2,
          lineNumber: input2.lineNumber,
          diffVersion,
          lineContent,
          hunkHeader,
          text: text9,
          status: "draft"
        });
        return file4 ? reconcileCommentWithFile(created3, file4) : created3;
      }
      /** Update the text of a draft comment. */
      async updateComment(accountId, sessionId2, commentId, input2) {
        let { archived } = this.resolveSessionCwd(accountId, sessionId2);
        if (archived) throw new WorkbenchError("SESSION_ARCHIVED", "cannot edit comments in an archived session");
        let text9 = (input2.text ?? "").trim();
        if (!text9) throw new WorkbenchError("INVALID_COMMAND", "comment text cannot be empty");
        let updated = this.commentStore.update(accountId, sessionId2, commentId, { text: text9 });
        if (!updated) throw new WorkbenchError("INVALID_COMMAND", "comment not found", { hint: "comment_not_found" });
        let file4 = (await this.getSessionDiff(accountId, sessionId2)).files.find((f) => f.path === updated.filePath) ?? null;
        return reconcileCommentWithFile(updated, file4);
      }
      /**
       * Relocate a stale comment to a valid line in the latest diff version (DIFF-04).
       */
      async relocateComment(accountId, sessionId2, commentId, input2) {
        let { archived } = this.resolveSessionCwd(accountId, sessionId2);
        if (archived) throw new WorkbenchError("SESSION_ARCHIVED", "cannot relocate comments in an archived session");
        let current = this.commentStore.get(accountId, sessionId2, commentId);
        if (!current) throw new WorkbenchError("INVALID_COMMAND", "comment not found", { hint: "comment_not_found" });
        if (!Number.isInteger(input2.lineNumber) || input2.lineNumber < 1)
          throw new WorkbenchError("INVALID_COMMAND", "lineNumber must be a positive integer");
        let snap = await this.getSessionDiff(accountId, sessionId2), file4 = snap.files.find((f) => f.path === current.filePath) ?? null, side2 = input2.side ?? current.side, found = file4 ? findDiffLine(file4.hunks, side2, input2.lineNumber) : null, diffVersion = input2.diffVersion?.trim() || file4?.diffVersion || snap.diffVersion, lineContent = input2.lineContent !== void 0 ? input2.lineContent : found?.line.content ?? current.lineContent, hunkHeader = found?.hunkHeader ?? current.hunkHeader, updated = this.commentStore.update(accountId, sessionId2, commentId, {
          side: side2,
          lineNumber: input2.lineNumber,
          diffVersion,
          lineContent,
          hunkHeader,
          text: input2.text !== void 0 ? input2.text.trim() : current.text,
          status: "draft"
        });
        if (!updated) throw new WorkbenchError("INVALID_COMMAND", "comment not found", { hint: "comment_not_found" });
        return file4 ? reconcileCommentWithFile(updated, file4) : updated;
      }
      /** Delete a draft or stale comment. */
      async deleteComment(accountId, sessionId2, commentId) {
        this.resolveSessionCwd(accountId, sessionId2), this.commentStore.delete(accountId, sessionId2, commentId);
      }
      /**
       * Batch-submit draft comments as a single user message (`DIFF-04`, `KEY-23`). W2-INTEG: goes
       * through the shared command `diff.comments.submit` (SessionService: one `message.user` with
       * `diffComments`, commandId idempotency) with the saved drafts' ids; inline `comments` are sent
       * as they are. Refuses with INVALID_COMMAND hint `empty_comments` when there is nothing to send
       * and hint `diff_comment_stale` when a saved draft needs relocation (resolveForSubmit).
       */
      async submitComments(accountId, input2) {
        let { archived } = this.resolveSessionCwd(accountId, input2.sessionId);
        if (archived) throw new WorkbenchError("SESSION_ARCHIVED", "cannot submit comments in an archived session");
        let snap = await this.getSessionDiff(accountId, input2.sessionId), inline = null, ids2 = [];
        if (input2.comments && input2.comments.length > 0 ? (inline = input2.comments.filter((item) => (item.text ?? "").trim()).map((item) => ({
          path: normalizeWorkspacePath(item.filePath),
          line: item.lineNumber,
          endLine: null,
          side: item.side,
          text: item.text.trim(),
          version: item.diffVersion || null
        })), inline.length === 0 && (inline = null)) : input2.commentIds && input2.commentIds.length > 0 ? ids2 = [...new Set(input2.commentIds)] : ids2 = snap.comments.filter((c10) => c10.status !== "submitted").map((c10) => c10.id), !inline && ids2.length === 0)
          throw new WorkbenchError("INVALID_COMMAND", "no diff comments to submit", { hint: "empty_comments" });
        let comments = inline ?? await this.resolveForSubmit(accountId, input2.sessionId, ids2), promptText = renderCommentsPreview(comments), result2 = await this.getService().dispatch(accountId, {
          v: 1,
          commandId: input2.commandId ?? newUuid(),
          clientId: input2.clientId ?? "workbench-diff-client",
          clientKind: input2.clientKind ?? "desktop",
          type: "diff.comments.submit",
          sessionId: input2.sessionId,
          ...inline ? { comments: inline } : { commentIds: ids2 }
        });
        if (!result2.ok)
          throw new WorkbenchError(result2.error.code, result2.error.message, { detail: result2.error.detail, hint: result2.error.hint });
        let idSet = new Set(ids2), submittedComments = snap.comments.filter((c10) => idSet.has(c10.id)).map((c10) => ({ ...c10, status: "submitted" }));
        return {
          result: result2,
          data: {
            messageId: result2.data.messageId,
            delivery: result2.data.delivery,
            submittedCount: inline ? inline.length : ids2.length,
            diffVersion: snap.diffVersion
          },
          submittedComments,
          promptText
        };
      }
      /**
       * W2-INTEG (SessionService hook `diffComments.resolve`): saved draft comments as contract
       * `DiffComment`s, in the given order. Unknown / already submitted ids -> INVALID_COMMAND hint
       * `diff_comment_not_found`; drafts whose line moved -> hint `diff_comment_stale` (relocate first).
       * `version` = the file's diffVersion the comment was made on.
       */
      async resolveForSubmit(accountId, sessionId2, commentIds) {
        let snap = await this.getSessionDiff(accountId, sessionId2), byId = new Map(snap.comments.map((c10) => [c10.id, c10])), picked = [];
        for (let id of [...new Set(commentIds)]) {
          let found = byId.get(id);
          if (!found || found.status === "submitted")
            throw new WorkbenchError("INVALID_COMMAND", "diff comment not found", { hint: "diff_comment_not_found", detail: id });
          picked.push(found);
        }
        let stale = picked.filter((c10) => c10.status === "stale");
        if (stale.length > 0)
          throw new WorkbenchError(
            "INVALID_COMMAND",
            "one or more diff comments refer to outdated lines and must be relocated before submitting",
            { detail: stale.map((c10) => `${c10.filePath}:${c10.lineNumber}`).join(", "), hint: "diff_comment_stale" }
          );
        return picked.map((c10) => ({ path: c10.filePath, line: c10.lineNumber, endLine: null, side: c10.side, text: c10.text, version: c10.diffVersion }));
      }
      /** W2-INTEG (SessionService hook `diffComments.submitted`): the drafts went out as a message. */
      markSubmitted(accountId, sessionId2, commentIds) {
        this.commentStore.markSubmitted(accountId, sessionId2, [...new Set(commentIds)]);
      }
      /**
       * W2-INTEG: whether `diff.stats` can be refreshed automatically for this session: a git folder
       * (diff against HEAD / the worktree merge base) or a baseline captured earlier. Non-git folders
       * without a baseline are not snapshotted behind the user's back (that would read the whole
       * folder into memory, and after the first change the baseline would be wrong).
       */
      async autoStatsAvailable(accountId, sessionId2) {
        let { cwd, archived } = this.resolveSessionCwd(accountId, sessionId2);
        return archived ? (this.dropBaseline(sessionId2), !1) : this.baselines.has(sessionId2) || await this.isGitWorktree(cwd) && await this.trustedRepo(accountId, sessionId2, cwd);
      }
      /** S-02 ③: an untrusted repository is never asked for `git status` / `git diff` (fails closed). */
      async trustedRepo(accountId, sessionId2, cwd) {
        if (!this.repoTrusted) return !0;
        try {
          return await this.repoTrusted(accountId, sessionId2, cwd);
        } catch {
          return !1;
        }
      }
      reconcileSessionComments(accountId, sessionId2, files) {
        let stored = this.commentStore.list(accountId, sessionId2, { includeSubmitted: !1 }), byPath = new Map(files.map((f) => [f.path, f]));
        return stored.map((comment) => {
          let file4 = byPath.get(comment.filePath) ?? null, reconciled = reconcileCommentWithFile(comment, file4);
          return reconciled.status !== comment.status && this.commentStore.update(accountId, sessionId2, comment.id, { status: reconciled.status }), reconciled;
        });
      }
      /**
       * Changed files of a git folder. `base` null: `git status` against HEAD (staged, unstaged,
       * untracked). `base` = a commit (worktree merge base): tracked changes from that commit to the
       * working tree (`git diff <base>`, so the session's commits count) plus untracked files.
       */
      async collectGitDiffs(sessionId2, cwd, contextLines, base7) {
        let entries, originRef;
        if (base7)
          entries = await this.changesSince(cwd, base7), originRef = base7;
        else {
          let statusOut = (await this.git.run(["status", "--porcelain=v1", "-z", "-uall"], { cwd, timeoutMs: 12e4 })).stdout;
          entries = parsePorcelainZ(statusOut), originRef = await this.gitHasHead(cwd) ? "HEAD" : null;
        }
        let prevMap = this.previousChanged.get(sessionId2) ?? /* @__PURE__ */ new Map(), nextMap = /* @__PURE__ */ new Map(), currentPaths = /* @__PURE__ */ new Set(), out2 = [], budget = { remaining: BASELINE_MAX_BYTES };
        for (let entry2 of entries) {
          currentPaths.add(entry2.path);
          let originalPath = entry2.oldPath ?? entry2.path, originalBuffer = originRef && entry2.status !== "untracked" && entry2.status !== "added" ? await this.gitShowBuffer(cwd, `${originRef}:${originalPath}`, budget) : null;
          if (originalBuffer === void 0) continue;
          let modifiedBuffer = entry2.status === "deleted" ? null : await readSafeWorkspaceFile(cwd, entry2.path, budget);
          if (modifiedBuffer === void 0) continue;
          let externallyDeleted = entry2.status === "deleted" || modifiedBuffer === null, effectiveStatus = externallyDeleted ? "deleted" : entry2.status;
          nextMap.set(entry2.path, {
            path: entry2.path,
            oldPath: entry2.oldPath,
            status: effectiveStatus,
            originalBuffer,
            lastKnownBuffer: modifiedBuffer
          }), out2.push(buildFileDiffFromContents({
            path: entry2.path,
            oldPath: entry2.oldPath,
            status: effectiveStatus,
            originalBuffer,
            modifiedBuffer,
            contextLines,
            externallyDeleted
          }));
        }
        for (let [prevPath, prevInfo] of prevMap.entries())
          if (!currentPaths.has(prevPath) && await isMissingWorkspaceFile(cwd, prevPath)) {
            let originalBuffer = prevInfo.lastKnownBuffer ?? prevInfo.originalBuffer ?? Buffer.alloc(0);
            if (originalBuffer.length > MAX_DIFF_FILE_BYTES || originalBuffer.length > budget.remaining) continue;
            budget.remaining -= originalBuffer.length, out2.push(buildFileDiffFromContents({
              path: prevPath,
              oldPath: prevInfo.oldPath,
              status: "deleted",
              originalBuffer,
              modifiedBuffer: null,
              contextLines,
              externallyDeleted: !0
            }));
          }
        return this.previousChanged.set(sessionId2, nextMap), out2.sort((a, b) => a.path.localeCompare(b.path)), out2;
      }
      /** Tracked changes from `base` to the working tree plus untracked files (worktree sessions). */
      async changesSince(cwd, base7) {
        let tracked = parseNameStatusZ((await this.git.run(
          ["diff", ...GIT_NO_EXTERNAL_DIFF, "--name-status", "-z", "-M", base7, "--"],
          { cwd, timeoutMs: 12e4 }
        )).stdout), untracked = (await this.git.run(["ls-files", "-z", "--others", "--exclude-standard"], { cwd, timeoutMs: 12e4 })).stdout.split("\0").filter((p) => p && !p.endsWith("/")).map((p) => p.replace(/\\/g, "/")), byPath = new Map(tracked.map((e10) => [e10.path, e10]));
        for (let p of untracked) {
          let known = byPath.get(p);
          if (known) {
            known.status === "deleted" && (known.status = "modified");
            continue;
          }
          let entry2 = { path: p, oldPath: null, status: "untracked" };
          tracked.push(entry2), byPath.set(p, entry2);
        }
        return tracked;
      }
      async isGitWorktree(cwd) {
        try {
          return (await this.git.run(["rev-parse", "--is-inside-work-tree"], { cwd, timeoutMs: 2e4 })).stdout.trim() === "true";
        } catch {
          return !1;
        }
      }
      async gitHasHead(cwd) {
        try {
          return await this.git.run(["rev-parse", "--verify", "HEAD"], { cwd, timeoutMs: 2e4 }), !0;
        } catch {
          return !1;
        }
      }
      /** `merge-base(baseRef, HEAD)`, or null (unknown base, unrelated history, no HEAD). */
      async mergeBase(cwd, baseRef) {
        try {
          let out2 = (await this.git.run(["merge-base", baseRef, "HEAD"], { cwd, timeoutMs: 2e4 })).stdout.trim();
          return COMMIT_ID.test(out2) ? out2 : null;
        } catch {
          return null;
        }
      }
      async gitShowBuffer(cwd, spec, budget) {
        try {
          let sizeText = (await this.git.run(["cat-file", "-s", spec], { cwd, maxBuffer: 1024 })).stdout.trim();
          return /^\d+$/.test(sizeText) ? await readBoundedDiffBuffer(Number(sizeText), budget, async (maxBytes) => (await this.git.runBuffer(["show", ...GIT_NO_EXTERNAL_DIFF, spec], { cwd, maxBuffer: maxBytes })).stdout) : void 0;
        } catch {
          return;
        }
      }
      async collectBaselineDiffs(accountId, sessionId2, cwd, contextLines) {
        this.baselines.has(sessionId2) || await this.captureBaseline(accountId, sessionId2);
        let baseline = this.baselines.get(sessionId2) ?? /* @__PURE__ */ new Map(), ws2 = await this.openWorkspace(accountId, sessionId2, cwd), entries = await ws2.list("", { recursive: !0, limit: 5e3 }), currentFiles = /* @__PURE__ */ new Map(), skipped = new Set(this.baselineSkipped.get(sessionId2)), currentBytes = 0;
        for (let entry2 of entries) {
          if (entry2.type !== "file" || entry2.path.startsWith(".git/")) continue;
          if (entry2.size > MAX_DIFF_FILE_BYTES) {
            skipped.add(entry2.path);
            continue;
          }
          if (skipped.has(entry2.path)) continue;
          if (currentBytes + entry2.size > BASELINE_MAX_BYTES) {
            skipped.add(entry2.path);
            continue;
          }
          let read = await ws2.read(entry2.path, { encoding: "base64", maxBytes: MAX_DIFF_FILE_BYTES }), buf = Buffer.from(read.content, "base64");
          if (read.truncated || currentBytes + buf.length > BASELINE_MAX_BYTES) {
            skipped.add(entry2.path);
            continue;
          }
          currentBytes += buf.length, currentFiles.set(entry2.path, buf);
        }
        let prevMap = this.previousChanged.get(sessionId2) ?? /* @__PURE__ */ new Map(), nextMap = /* @__PURE__ */ new Map(), allPaths = /* @__PURE__ */ new Set([...baseline.keys(), ...currentFiles.keys(), ...prevMap.keys()]), out2 = [];
        for (let relPath of allPaths) {
          if (skipped.has(relPath)) continue;
          let orig = baseline.get(relPath) ?? null, curr = currentFiles.get(relPath) ?? null, prev = prevMap.get(relPath) ?? null;
          orig && curr && orig.equals(curr) || (!orig && curr ? (nextMap.set(relPath, { path: relPath, oldPath: null, status: "added", originalBuffer: null, lastKnownBuffer: curr }), out2.push(buildFileDiffFromContents({
            path: relPath,
            status: "added",
            originalBuffer: null,
            modifiedBuffer: curr,
            contextLines
          }))) : orig && !curr ? (nextMap.set(relPath, { path: relPath, oldPath: null, status: "deleted", originalBuffer: orig, lastKnownBuffer: null }), out2.push(buildFileDiffFromContents({
            path: relPath,
            status: "deleted",
            originalBuffer: orig,
            modifiedBuffer: null,
            contextLines,
            externallyDeleted: !0
          }))) : !orig && !curr && prev ? out2.push(buildFileDiffFromContents({
            path: relPath,
            status: "deleted",
            originalBuffer: prev.lastKnownBuffer ?? Buffer.alloc(0),
            modifiedBuffer: null,
            contextLines,
            externallyDeleted: !0
          })) : orig && curr && (nextMap.set(relPath, { path: relPath, oldPath: null, status: "modified", originalBuffer: orig, lastKnownBuffer: curr }), out2.push(buildFileDiffFromContents({
            path: relPath,
            status: "modified",
            originalBuffer: orig,
            modifiedBuffer: curr,
            contextLines
          }))));
        }
        return this.previousChanged.set(sessionId2, nextMap), out2.sort((a, b) => a.path.localeCompare(b.path)), out2;
      }
    };

export { BASELINE_MAX_BYTES, BASELINE_SESSIONS_MAX, COMMIT_ID, MAX_DIFF_FILE_BYTES, WorkbenchDiffService, isMissingWorkspaceFile, parseNameStatusZ, parsePorcelainZ, readBoundedDiffBuffer, readSafeWorkspaceFile, renderCommentsPreview };
