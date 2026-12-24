// @ts-nocheck
// Trust in a folder's own Claude setup, and the read-only list of the hooks that are active.
import { errorResponse } from "./deps";
import { UUID_RE, c3, runCheck } from "../../workbench/contracts/common";
import { WorkbenchError } from "../../workbench/errors";
import { Hono } from "hono";

const text = c3.optional(c3.string({ min: 1, max: 49152 })), REF = { sessionId: text, projectId: text, folderHandle: text, rootPath: text };
async function read(ctx, shape) {
  const result = runCheck(c3.object(shape), await ctx.req.json().catch(() => ({})), "$");
  if (!result.ok) throw new WorkbenchError("INVALID_COMMAND", "invalid request body", { detail: result.error });
  return result.value;
}
export function folderSetupRoutes(deps) {
  const app = new Hono();
  /** Only a session's own folder, or one the user may open. Other machines (WSL, SSH) do not use the folder's setup. */
  const locate = async (accountId, ref) => {
    if (ref.sessionId) {
      if (!UUID_RE.test(ref.sessionId)) throw new WorkbenchError("INVALID_COMMAND", "sessionId must be a uuid");
      const record = deps.service().getSession(accountId, ref.sessionId);
      return !record.cwd || ["ssh", "wsl"].includes(record.runnerKind) ? null : { cwd: record.cwd, additionalDirectories: record.additionalDirectories ?? [], projectId: record.projectId ?? null };
    }
    if (!ref.projectId && !ref.folderHandle && !ref.rootPath) throw new WorkbenchError("INVALID_COMMAND", "a session or a folder is required");
    const cwd = await deps.service().authorizeFolder(accountId, { projectId: ref.projectId, folderHandle: ref.folderHandle, rootPath: ref.rootPath });
    return { cwd, additionalDirectories: [], projectId: ref.projectId ?? null };
  };
  app.post("/folder-setup/view", async (ctx) => {
    try {
      const accountId = deps.accountId(), at = await locate(accountId, await read(ctx, REF));
      return ctx.json({ ok: true, data: { setup: at ? await deps.folderSetup().view(accountId, at) : null } });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  });
  app.post("/folder-setup/decide", async (ctx) => {
    try {
      const accountId = deps.accountId(), { fingerprint, trust, ...ref } = await read(ctx, { ...REF, fingerprint: c3.string({ min: 1, max: 100 }), trust: c3.boolean() }), at = await locate(accountId, ref);
      if (!at) throw new WorkbenchError("INVALID_COMMAND", "this folder has no setup of its own", { hint: "folder_setup_none" });
      const setup = await deps.folderSetup().decide(accountId, at, { fingerprint, trust });
      // Running engines were started with the old answer: idle ones restart with the next message, busy ones after the turn.
      await deps.service().refreshApprovalRules({ accountId, projectId: null });
      return ctx.json({ ok: true, data: { setup } });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  });
  app.get("/hooks", async (ctx) => {
    try {
      const accountId = deps.accountId(), projectId = ctx.req.query("projectId") || null, out = [];
      for (const r of deps.skills().list(accountId, projectId)) for (const h of r.enabledHookCommands ?? []) out.push({ source: "import", name: r.sourceDir.split(/[\\/]/).pop(), event: h.event, matcher: h.matcher ?? null, command: h.command });
      for (const p of deps.plugins().list(accountId, projectId)) if (p.enabled) for (const c of p.components) if (c.kind === "hook" && p.enabledHookIds.includes(c.id)) out.push({ source: "plugin", name: p.name, event: c.event, matcher: c.matcher ?? null, command: c.command });
      let setup = null;
      if (projectId) try {
        const at = await locate(accountId, { projectId });
        setup = at ? await deps.folderSetup().view(accountId, at) : null;
      } catch { /* The folder is gone or on another machine. */ }
      if (setup?.trusted) for (const h of setup.hooks) out.push({ source: "project", name: h.source, event: h.event, matcher: h.matcher, command: h.command });
      return ctx.json({ ok: true, data: { ...deps.hooksPolicy(accountId), hooks: out, setup } });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  });
  return app;
}
