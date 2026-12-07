// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../../db/index";
import { ADDITIONAL_DIRECTORIES_MAX } from "../contracts/commands";
import { UUID_RE } from "../contracts/common";
import { engineDirectories } from "../contracts/runner";
import { CredentialStore } from "../credentials/store";
import { initEnvironmentSchema } from "./schema";
import { invalid2, parseVariables, resolveVariables } from "./variables";
import { WorkbenchError } from "../errors";

import { randomUUID as randomUUID19 } from "node:crypto";
function createEnvironmentService(opts) {
  let { db: db3 } = opts;
  initEnvironmentSchema(db3);
  let secrets = new CredentialStore(db3, { secretKey: opts.secretKey }), slot = (id) => "environment:" + id;
  function variables(owner, id) {
    if (!secrets.secretMeta(owner, slot(id))) return {};
    let text9 = secrets.getSecret(owner, slot(id));
    if (text9 === null) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "Cannot unlock environment", { hint: "secret_store_unavailable" });
    return parseVariables(text9);
  }
  function writeVariables(owner, id, text9) {
    Object.keys(parseVariables(text9)).length ? secrets.setSecret(owner, slot(id), text9) : secrets.deleteSecret(owner, slot(id));
  }
  let system = { ...opts.system ?? process.env }, devServer = resolveVariables(system, variables("machine", "local")).env, localRevision = () => secrets.getState("machine", "environment:revision") ?? 0;
  function row(owner, id) {
    let r = db3.prepare("SELECT * FROM workbench_environments_saved WHERE account_id=? AND id=?").get(owner, id);
    return r || invalid2("environment_missing"), r;
  }
  function summary(owner, r) {
    let projectIds = JSON.parse(r.projects);
    return {
      id: r.id,
      name: r.name,
      projectIds,
      worktree: !!r.worktree,
      revision: r.revision,
      directories: projectIds.map((id) => opts.project(owner, id).rootPath),
      keys: Object.keys(variables(owner, r.id))
    };
  }
  function session(owner, id) {
    let saved = id ? summary(owner, row(owner, id)) : null, directories = saved?.directories ?? [];
    return directories.forEach(opts.verifyDirectory), {
      projectId: saved?.projectIds[0],
      cwd: directories[0],
      additionalDirectories: directories.slice(1),
      worktree: saved?.worktree,
      ...resolveVariables(system, variables("machine", "local"), id ? variables(owner, id) : {}, opts.approvedSettings?.())
    };
  }
  let save = db3.transaction((owner, body6, id) => {
    let result2 = input.safeParse(body6);
    result2.success || invalid2("invalid_environment");
    let data = result2.data;
    id && row(owner, id).revision !== data.revision && invalid2("environment_changed");
    let roots = data.projectIds.map((p) => opts.project(owner, p).rootPath);
    engineDirectories(roots[0], roots.slice(1)).length !== roots.length && invalid2("duplicate_folder");
    let nextId = id ?? data.creationId ?? randomUUID19();
    return data.variables !== void 0 && writeVariables(owner, nextId, data.variables), id ? db3.prepare("UPDATE workbench_environments_saved SET name=?,projects=?,worktree=?,revision=revision+1 WHERE account_id=? AND id=?").run(data.name, JSON.stringify(data.projectIds), Number(data.worktree), owner, id) : db3.prepare("INSERT INTO workbench_environments_saved (id,account_id,name,projects,worktree,revision) VALUES (?,?,?,?,?,1)").run(nextId, owner, data.name, JSON.stringify(data.projectIds), Number(data.worktree)), summary(owner, row(owner, nextId));
  }), remove = db3.transaction((owner, id) => {
    row(owner, id), secrets.deleteSecret(owner, slot(id)), db3.prepare("DELETE FROM workbench_environments_saved WHERE account_id=? AND id=?").run(owner, id);
  });
  return {
    list(owner) {
      return { saved: db3.prepare("SELECT * FROM workbench_environments_saved WHERE account_id=? ORDER BY rowid").all(owner).map((r) => summary(owner, r)), localKeys: Object.keys(variables("machine", "local")), localRevision: localRevision() };
    },
    save: (owner, body6, id) => save(owner, body6, id),
    async saveFromPicker(owner, body6, id) {
      let result2 = pickerInput.safeParse(body6);
      result2.success || invalid2("invalid_environment");
      let { folders, ...data } = result2.data, replay = () => !id && data.creationId ? db3.prepare("SELECT * FROM workbench_environments_saved WHERE account_id=? AND id=?").get(owner, data.creationId) : void 0, previous = replay();
      if (previous) return summary(owner, previous);
      data.variables !== void 0 && parseVariables(data.variables);
      let resolved = await Promise.all(folders.map(async (folder) => {
        if ("projectId" in folder) return { projectId: folder.projectId };
        if (!opts.pickedFolders) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "Folder picker unavailable");
        return { root: await opts.pickedFolders.resolveHandle(owner, folder.folderHandle) };
      }));
      return db3.transaction(() => {
        let concurrent = replay();
        if (concurrent) return summary(owner, concurrent);
        let projectIds = resolved.map((folder) => folder.projectId ?? opts.pickedFolders.register(owner, folder.root));
        return save(owner, { ...data, projectIds }, id);
      })();
    },
    remove: (owner, id) => remove(owner, id),
    setLocal(text9, revision) {
      db3.transaction(() => {
        revision !== localRevision() && invalid2("environment_changed"), writeVariables("machine", "local", text9), secrets.setState("machine", "environment:revision", revision + 1);
      })();
    },
    session,
    /**
     * Pin the snapshot of a new session (called by the session service right before the record is
     * stored; W4-INTEG). Stores, encrypted: the editor / saved / settings overrides (values) plus the
     * value-free source map, the environment id and its revision (review E-03). Nothing is stored when
     * there is nothing beyond the host environment and no saved environment (the session then runs on
     * the host start environment, as before C4).
     */
    pinSession(owner, sessionId2, snapshot, environmentId = null) {
      let overrides = Object.fromEntries(Object.entries(snapshot.env).filter(([key]) => snapshot.sources[key] !== "system")), kind = "environment-session:" + sessionId2;
      if (secrets.secretMeta(owner, kind) && invalid2("environment_changed"), !Object.keys(overrides).length && !environmentId) return;
      let revision = environmentId ? row(owner, environmentId).revision : null;
      secrets.setSecret(owner, kind, JSON.stringify({ v: 2, env: overrides, sources: { ...snapshot.sources }, environmentId, revision, pinnedAt: (/* @__PURE__ */ new Date()).toISOString() }));
    },
    /** Base environment of a session for buildEngineEnv: host start environment + the pinned overrides. */
    sessionBase(owner, sessionId2) {
      let kind = "environment-session:" + sessionId2, raw2 = secrets.getSecret(owner, kind);
      if (raw2 === null && secrets.secretMeta(owner, kind)) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "Cannot unlock session variables", { hint: "secret_store_unavailable" });
      let parsed = raw2 === null ? {} : JSON.parse(raw2), overrides = parsed.v === 2 ? parsed.env : parsed;
      return resolveVariables(system, overrides).env;
    },
    /** E-03: what the session was pinned with (names and sources only, never values). */
    sessionSources(owner, sessionId2) {
      let kind = "environment-session:" + sessionId2, raw2 = secrets.getSecret(owner, kind), parsed = raw2 === null ? null : JSON.parse(raw2);
      if (!parsed || parsed.v !== 2) {
        let keys2 = parsed ? Object.keys(parsed) : [];
        return { sessionId: sessionId2, environmentId: null, environmentRevision: null, pinnedAt: null, sources: Object.fromEntries(keys2.map((k2) => [k2, "local"])) };
      }
      return {
        sessionId: sessionId2,
        environmentId: parsed.environmentId ?? null,
        environmentRevision: parsed.revision ?? null,
        pinnedAt: parsed.pinnedAt ?? null,
        sources: { ...parsed.sources }
      };
    },
    forgetSession(owner, sessionId2) {
      secrets.deleteSecret(owner, "environment-session:" + sessionId2);
    },
    devServerEnv: () => ({ ...devServer })
  };
}
let input, pickerInput;








    input = external_exports.object({
      name: external_exports.string().trim().min(1).max(120),
      projectIds: external_exports.array(external_exports.string().regex(UUID_RE)).min(1).max(ADDITIONAL_DIRECTORIES_MAX + 1),
      worktree: external_exports.boolean(),
      variables: external_exports.string().max(65536).optional(),
      revision: external_exports.number().int().positive().optional(),
      creationId: external_exports.string().regex(UUID_RE).optional()
    }).strict(), pickerInput = input.omit({ projectIds: !0 }).extend({
      folders: external_exports.array(external_exports.union([
        external_exports.object({ projectId: external_exports.string().regex(UUID_RE) }).strict(),
        external_exports.object({ folderHandle: external_exports.string().min(1).max(49152) }).strict()
      ])).min(1).max(ADDITIONAL_DIRECTORIES_MAX + 1)
    });

export { createEnvironmentService, input, pickerInput };
