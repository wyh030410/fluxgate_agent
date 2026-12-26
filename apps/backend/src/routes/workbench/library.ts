// Skills and sub-agents: what a session has, where each comes from, and those the user writes in the app.
import { errorResponse } from "./deps";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Hono } from "hono";
import { c3, runCheck } from "../../workbench/contracts/common";
import { SKILL_VISIBILITIES } from "../../workbench/contracts/settings";
import { WorkbenchError } from "../../workbench/errors";
import { MAX_BODY, projectRoot, readLibraryItem, removeLibraryItem, saveLibraryItem } from "../../workbench/extensions/skills/library";
import { parseItem } from "../../workbench/folder-setup/scan";

const text = (max: any) => c3.string({ min: 1, max }), kind = c3.oneOf(["skill", "agent"]), scope = c3.oneOf(["personal", "project"]);
const WHERE = { sessionId: c3.optional(text(100)), projectId: c3.optional(text(100)) }, ITEM = { ...WHERE, kind, scope, id: text(64) };
/** Only files directly in the project's own .claude folder are edited here. */
const OWN: Record<string, RegExp> = { skill: /^\.claude\/skills\/([^/]+)\/SKILL\.md$/i, agent: /^\.claude\/agents\/([^/]+)\.md$/i };
async function read(ctx: any, shape: any) {
  const result = runCheck(c3.object(shape), await ctx.req.json().catch(() => ({})), "$");
  if (!result.ok) throw new WorkbenchError("INVALID_COMMAND", "invalid request body", { detail: result.error });
  return result.value;
}
const describe = (file: any) => { try { return parseItem(fs.readFileSync(file, "utf8")).description; } catch { return null; } };

export function libraryRoutes(deps: any) {
  const app = new Hono(), route = (name: any, run: any) => app.post(`/library/${name}`, async (ctx) => {
    try {
      return ctx.json({ ok: true, data: await run(deps.accountId(), ctx) ?? {} });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  });
  /** The folder on this computer that a session or project works in, with its Claude setup. */
  const folder = async (accountId: any, ref: any) => {
    let at = null;
    if (ref.sessionId) {
      const s = deps.service().getSession(accountId, ref.sessionId);
      if (s.cwd && !["ssh", "wsl"].includes(s.runnerKind)) at = { cwd: s.cwd, additionalDirectories: s.additionalDirectories ?? [], projectId: s.projectId ?? null };
    } else if (ref.projectId) {
      const p = deps.service().getProject(accountId, ref.projectId);
      if (p.rootPath && !p.sshEnvironmentId) at = { cwd: p.rootPath, additionalDirectories: [], projectId: p.id };
    }
    if (!at || !fs.statSync(at.cwd, { throwIfNoEntry: false })?.isDirectory()) return null;
    const setup = await deps.folderSetup().view(accountId, at);
    return setup ? { ...at, setup } : null;
  };
  const rootOf = async (accountId: any, ref: any) => {
    if (ref.scope === "personal") return { base: deps.library.base(accountId), root: deps.library.root(accountId) };
    const at = await folder(accountId, ref);
    if (!at) throw new WorkbenchError("INVALID_COMMAND", "there is no project folder", { hint: "library_no_project" });
    return projectRoot(at.cwd);
  };

  route("list", async (accountId: any, ctx: any) => {
    const ref = await read(ctx, WHERE), at = await folder(accountId, ref), items: any[] = [], projectId = at?.projectId ?? ref.projectId ?? null;
    const add = (item: any) => items.push({ description: null, from: null, id: null, editable: false, switchable: false, ...item });
    if (at) for (const i of at.setup.items) {
      const id = OWN[i.kind]?.exec(i.source)?.[1] ?? null;
      add({ kind: i.kind, name: i.name, description: i.description, source: "project", from: i.source, id, editable: !!id, switchable: i.kind !== "agent" });
    }
    const imports = deps.skills().forSession(accountId, projectId), bundled = deps.library.restricted(accountId) ? null : deps.library.bundled();
    for (const [records, prefix] of [[bundled ? [...imports.account, bundled] : imports.account, ""], [imports.project, "fluxgate-skills:"]]) for (const r of records) {
      const own = r.id === "library", dir = (k: any, n: any) => r.dir && path.join(r.dir, `${k}s`, ...(k === "skill" ? [n, "SKILL.md"] : [`${n.split(":").join("/")}.md`]));
      for (const k of ["skill", "command", "agent"]) for (const n of r[`${k}s`] ?? []) {
        // The first record that has an item is the one that counts (deliver.ts).
        if (items.some((x) => x.source !== "project" && x.kind === k && x.name === prefix + n)) continue;
        add({ kind: k, name: prefix + n, description: describe(dir(k, n)), source: own ? "personal" : r === bundled ? "bundled" : "import", from: own || r === bundled ? null : r.sourceDir, id: own ? n : null, editable: own, switchable: k !== "agent" && !prefix });
      }
    }
    for (const p of deps.plugins().list(accountId, projectId)) if (p.enabled) for (const c of p.components) if (c.supported && ["skill", "command", "agent"].includes(c.kind)) add({ kind: c.kind, name: `${p.name}:${c.name}`, description: c.description ?? null, source: "plugin", from: p.name });
    for (const b of deps.library.builtin.list().items) if (!items.some((x) => x.kind !== "agent" && x.name === b.name)) add({ kind: "skill", name: b.name, description: b.description, source: "builtin", switchable: true });
    const overrides = deps.library.overrides(accountId);
    // Switched off, but of another project: still listed, or it could not be switched on again from here.
    for (const name of Object.keys(overrides)) if (!items.some((x) => x.kind !== "agent" && x.name === name)) add({ kind: "skill", name, source: "other", switchable: true });
    return {
      items: items.map((i) => (i.kind === "agent" ? i : { ...i, visibility: i.switchable ? overrides[i.name] ?? "on" : "on" })),
      project: at ? { cwd: at.cwd, trusted: at.setup.trusted } : null, restricted: deps.library.restricted(accountId)
    };
  });
  route("read", async (accountId: any, ctx: any) => {
    const ref = await read(ctx, ITEM);
    return { item: readLibraryItem(await rootOf(accountId, ref), ref.kind, ref.id) };
  });
  route("save", async (accountId: any, ctx: any) => {
    const ref = await read(ctx, { ...WHERE, kind, scope, editing: c3.boolean(), name: text(64), description: c3.string({ max: 1024 }), body: c3.string({ max: MAX_BODY }), tools: c3.optional(c3.nullable(c3.string({ max: 4000 }))), model: c3.optional(c3.nullable(c3.string({ max: 200 }))) });
    if (ref.scope === "personal" && deps.library.restricted(accountId)) throw new WorkbenchError("FORBIDDEN", "customization is restricted by managed policy", { hint: "policy_disabled" });
    const file = saveLibraryItem(await rootOf(accountId, ref), ref.kind, ref, ref.editing);
    await deps.library.changed(accountId, ref.kind);
    return { file };
  });
  route("remove", async (accountId: any, ctx: any) => {
    const ref = await read(ctx, ITEM);
    removeLibraryItem(await rootOf(accountId, ref), ref.kind, ref.id);
    await deps.library.changed(accountId, ref.kind);
  });
  route("visibility", async (accountId: any, ctx: any) => {
    const { name, visibility } = await read(ctx, { name: text(200), visibility: c3.oneOf(SKILL_VISIBILITIES) });
    const { [name]: _old, ...value } = deps.library.overrides(accountId);
    // The setting reaches running sessions through the settingChanged hook.
    const result = await deps.service().dispatch(accountId, { v: 1, clientId: "workbench-library", clientKind: "system", type: "settings.set", commandId: randomUUID(), scope: "account", key: "skills.overrides", value: visibility === "on" ? value : { ...value, [name]: visibility } });
    if (!result.ok) throw new WorkbenchError(result.error?.code ?? "INTERNAL", result.error?.message ?? "setting not saved");
  });
  return app;
}
