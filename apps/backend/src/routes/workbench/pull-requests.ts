// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { UUID_RE, c3, runCheck } from "../../workbench/contracts/common";
import { WorkbenchError } from "../../workbench/errors";
import { GithubIssuesService } from "../../workbench/pull-requests/issues";
import { PrError } from "../../workbench/pull-requests/service";
import { Hono } from "hono";

function uuidParam(value, name40) {
  if (!value || !UUID_RE.test(value)) throw new WorkbenchError("INVALID_COMMAND", `${name40} must be a UUID`);
  return value;
}
async function jsonBody4(ctx, shape) {
  let body6;
  try {
    body6 = await ctx.req.json();
  } catch {
    throw new WorkbenchError("INVALID_COMMAND", "request body must be JSON");
  }
  let result2 = runCheck(c3.object(shape), body6, "$");
  if (!result2.ok) throw new WorkbenchError("INVALID_COMMAND", "invalid request body", { detail: result2.error });
  return result2.value;
}
function prErrorResponse(ctx, err) {
  if (err instanceof PrError) {
    let code = err.reason === "pr_not_found" ? "SESSION_NOT_FOUND" : err.reason === "gh_unavailable" || err.reason === "gh_remote_unavailable" ? "CAPABILITY_UNAVAILABLE" : err.reason === "gh_not_authenticated" ? "AUTH_REQUIRED" : err.reason === "gh_network_error" ? "NETWORK_ERROR" : err.reason === "gh_automerge_unsupported" || err.reason === "gh_ssh_unsupported" || err.reason === "git_unavailable" ? "CAPABILITY_UNAVAILABLE" : ["invalid_input", "gh_no_commits", "gh_no_work_branch"].includes(err.reason) ? "INVALID_COMMAND" : "INTERNAL", e10 = new WorkbenchError(code, err.message, { hint: err.reason, detail: err.detail });
    return ctx.json({ ok: !1, error: e10.toBody() }, e10.http);
  }
  return errorResponse(ctx, err);
}
function githubIssuesRoutes(deps) {
  let app36 = new Hono(), fallbackIssues = null, issuesService = () => deps.githubIssues?.() ?? (fallbackIssues ??= new GithubIssuesService());
  async function resolveAuthorizedIssuesCwd(ctx) {
    let accountId = deps.accountId(), sessionId2 = ctx.req.query("sessionId");
    if (sessionId2) {
      let sid4 = uuidParam(sessionId2, "sessionId"), session = deps.service().getSession(accountId, sid4);
      return session.runnerKind === "ssh" ? null : session.worktreePath ?? session.cwd;
    }
    let rawProjectId = ctx.req.query("projectId"), projectId = rawProjectId ? uuidParam(rawProjectId, "projectId") : void 0, folderHandle2 = ctx.req.query("folderHandle") || void 0, rootPath = ctx.req.query("rootPath") || void 0;
    return !projectId && !folderHandle2 && !rootPath ? null : deps.service().authorizeFolder(accountId, { projectId, folderHandle: folderHandle2, rootPath });
  }
  return app36.get("/github/issues/status", async (ctx) => {
    try {
      let cwd = await resolveAuthorizedIssuesCwd(ctx);
      return cwd ? ctx.json({ ok: !0, data: await issuesService().status(cwd) }) : ctx.json({ ok: !0, data: { available: !1, reason: "no_folder", remoteUrl: null } });
    } catch (err) {
      return prErrorResponse(ctx, err);
    }
  }), app36.get("/github/issues", async (ctx) => {
    try {
      let cwd = await resolveAuthorizedIssuesCwd(ctx);
      if (!cwd)
        return ctx.json({ ok: !0, data: { status: { available: !1, reason: "no_folder", remoteUrl: null }, issues: [] } });
      let query = ctx.req.query("q") ?? void 0;
      return ctx.json({ ok: !0, data: await issuesService().listOpenIssues(cwd, query) });
    } catch (err) {
      return prErrorResponse(ctx, err);
    }
  }), app36;
}
function pullRequestRoutes(deps) {
  let app36 = new Hono();
  return app36.get("/pull-requests", (ctx) => {
    try {
      return ctx.json({ ok: !0, data: { sessions: deps.sessionPrs().list(deps.accountId()) } });
    } catch (err) {
      return prErrorResponse(ctx, err);
    }
  }), app36.get("/pull-requests/:sessionId", async (ctx) => {
    try {
      let accountId = deps.accountId(), sessionId2 = uuidParam(ctx.req.param("sessionId"), "sessionId"), record4 = deps.prService().getPr(accountId, sessionId2);
      return ctx.json({ ok: !0, data: record4 });
    } catch (err) {
      return prErrorResponse(ctx, err);
    }
  }), app36.get("/pull-requests/:sessionId/ci-status", async (ctx) => {
    try {
      let accountId = deps.accountId(), sessionId2 = uuidParam(ctx.req.param("sessionId"), "sessionId"), status2 = await deps.prService().getCiStatus(accountId, sessionId2);
      return ctx.json({ ok: !0, data: status2 });
    } catch (err) {
      return prErrorResponse(ctx, err);
    }
  }), app36.post("/pull-requests/:sessionId/create", async (ctx) => {
    try {
      let accountId = deps.accountId(), sessionId2 = uuidParam(ctx.req.param("sessionId"), "sessionId"), body6 = await jsonBody4(ctx, {
        title: c3.string({ min: 1, max: 500 }),
        body: c3.optional(c3.string({ max: 65535 })),
        draft: c3.optional(c3.boolean()),
        base: c3.optional(c3.string({ max: 200 }))
        // S-62: no runnerKind here; the service takes it from the session record. Old
        // clients that still send it are ignored (unknown keys are accepted).
      }), record4 = await deps.prService().createPr(accountId, sessionId2, {
        title: body6.title,
        body: body6.body,
        draft: body6.draft,
        base: body6.base
      });
      return ctx.json({ ok: !0, data: record4 }, 201);
    } catch (err) {
      return prErrorResponse(ctx, err);
    }
  }), app36.post("/pull-requests/:sessionId/auto-fix", async (ctx) => {
    try {
      let accountId = deps.accountId(), sessionId2 = uuidParam(ctx.req.param("sessionId"), "sessionId"), body6 = await jsonBody4(ctx, {
        enabled: c3.boolean(),
        // S-25: GitHub logins whose review comments may start a fix turn (omitted = unchanged).
        allowedReviewers: c3.optional(c3.array(c3.string({ min: 1, max: 39 }), { max: 20 }))
      }), record4 = deps.prService().setAutoFix(
        accountId,
        sessionId2,
        body6.enabled,
        body6.allowedReviewers
      );
      return ctx.json({ ok: !0, data: record4 });
    } catch (err) {
      return prErrorResponse(ctx, err);
    }
  }), app36.post("/pull-requests/:sessionId/merge-when-ready", async (ctx) => {
    try {
      let accountId = deps.accountId(), sessionId2 = uuidParam(ctx.req.param("sessionId"), "sessionId"), body6 = await jsonBody4(ctx, {
        enabled: c3.optional(c3.boolean()),
        strategy: c3.optional(c3.oneOf(["squash", "merge", "rebase"]))
      }), record4 = body6.enabled === !1 ? await deps.prService().disableMergeWhenReady(accountId, sessionId2) : await deps.prService().enableMergeWhenReady(
        accountId,
        sessionId2,
        body6.strategy
      );
      return ctx.json({ ok: !0, data: record4 });
    } catch (err) {
      return prErrorResponse(ctx, err);
    }
  }), app36.post("/pull-requests/:sessionId/auto-archive", async (ctx) => {
    try {
      let accountId = deps.accountId(), sessionId2 = uuidParam(ctx.req.param("sessionId"), "sessionId"), body6 = await jsonBody4(ctx, { enabled: c3.boolean() }), record4 = deps.prService().setAutoArchive(accountId, sessionId2, body6.enabled);
      return ctx.json({ ok: !0, data: record4 });
    } catch (err) {
      return prErrorResponse(ctx, err);
    }
  }), app36;
}

export { githubIssuesRoutes, jsonBody4, prErrorResponse, pullRequestRoutes, uuidParam };
