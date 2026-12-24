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
  /** What a new session will offer after "/", before its engine runs. */
  const names = (accountId, projectId, setup) => {
    const out = { commands: [], skills: [], agents: [] }, imports = deps.skills().forSession(accountId, projectId);
    for (const [records, prefix] of [[imports.account, ""], [imports.project, "fluxgate-skills:"]]) for (const r of records) for (const kind of ["commands", "skills", "agents"]) out[kind].push(...(r[kind] ?? []).map((n) => prefix + n));
    for (const p of deps.plugins().list(accountId, projectId)) if (p.enabled) for (const c of p.components) if (c.supported && out[`${c.kind}s`]) out[`${c.kind}s`].push(`${p.name}:${c.name}`);
    if (setup?.trusted) for (const i of setup.items) out[`${i.kind}s`].push(i.name);
    return out;
  };
  app.post("/folder-setup/view", async (ctx) => {
    try {
      const accountId = deps.accountId(), ref = await read(ctx, REF), at = Object.keys(ref).length ? await locate(accountId, ref) : null, setup = at ? await deps.folderSetup().view(accountId, at) : null;
      return ctx.json({ ok: true, data: { setup, names: names(accountId, at?.projectId ?? null, setup) } });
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
  app.post("/folder-setup/forget", async (ctx) => {
    try {
      const accountId = deps.accountId(), { id } = await read(ctx, { id: c3.uuid() });
      deps.folderSetup().forget(accountId, id);
      await deps.service().refreshApprovalRules({ accountId, projectId: null });
      return ctx.json({ ok: true, data: { folders: deps.folderSetup().trustedFolders(accountId) } });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  });
  app.get("/hooks", (ctx) => {
    try {
      const accountId = deps.accountId(), out = [], folders = deps.folderSetup().trustedFolders(accountId), file = (p) => p.split(/[\\/]/).filter(Boolean).pop();
      for (const r of deps.skills().list(accountId, null)) for (const h of r.enabledHookCommands ?? []) out.push({ source: "import", name: file(r.sourceDir), event: h.event, matcher: h.matcher ?? null, command: h.command });
      for (const p of deps.plugins().list(accountId, null)) if (p.enabled) for (const c of p.components) if (c.kind === "hook" && p.enabledHookIds.includes(c.id)) out.push({ source: "plugin", name: p.name, event: c.event, matcher: c.matcher ?? null, command: c.command });
      for (const f of folders) for (const h of f.hooks) out.push({ source: "project", name: file(f.cwd), event: h.event, matcher: h.matcher, command: h.command });
      return ctx.json({ ok: true, data: { ...deps.hooksPolicy(accountId), hooks: out, folders: folders.map(({ hooks: _hooks, ...f }) => f) } });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  });
  return app;
}
