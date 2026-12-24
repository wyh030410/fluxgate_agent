// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../../errors";
import { newUuid } from "../../contracts/common";
import { libraryRecord } from "./library";
import { copyItem, listItems, memoryImports } from "./items";
import { readSkillFile, scanClaudeConfigDir } from "./scanner";
import { SkillsStore } from "./store";

import { createHash } from "node:crypto";
import fs61 from "node:fs";
import path78 from "node:path";
/** One hash for everything the import dialog offers of a folder. */
function configHash(source, scan) {
  let hash = createHash("sha256").update(JSON.stringify([scan.permissions, scan.hooks])), folders = new Map(listItems(source, () => {
  }).map((i) => [i.relPath, i])), add2 = (rel, full) => {
    let st2 = fs61.statSync(full);
    hash.update(`${rel}\0${st2.size}\0`).update(st2.size > 256 * 1024 ? String(st2.mtimeMs) : fs61.readFileSync(full));
  };
  for (let item of [...scan.skills, ...scan.commands, ...scan.agents, ...scan.outputStyles, ...scan.rules]) {
    let folder = folders.get(item.relPath);
    if (folder) for (let f of folder.files) add2(`${item.relPath}/${f.rel}`, f.full);
    else add2(item.relPath, path78.join(source, ...item.relPath.split("/")));
  }
  if (scan.memory) for (let rel of ["CLAUDE.md", ...memoryImports(source, readSkillFile(source, "CLAUDE.md"))]) add2(rel, path78.join(source, ...rel.split("/")));
  return hash.digest("hex");
}
function hookCommand(h) {
  return { id: h.id, event: h.event, command: h.command, matcher: h.matcher ?? null, timeoutSec: h.timeoutSec ?? null, ...h.spec ? { spec: h.spec } : {} };
}
function removeCopy(dir, root2) {
  let rel = path78.relative(root2, dir);
  rel && !rel.startsWith("..") && !path78.isAbsolute(rel) && fs61.rmSync(dir, { recursive: !0, force: !0 });
}
let SkillsManager;



    SkillsManager = class {
      store;
      dataDir;
      projectRoot;
      log;
      constructor(opts) {
        this.store = new SkillsStore(opts.db), this.dataDir = opts.dataDir, this.projectRoot = opts.projectRoot, this.log = opts.log ?? (() => {
        }), fs61.mkdirSync(this.dataDir, { recursive: !0 });
      }
      accountDir(accountId) {
        return path78.join(this.dataDir, accountId.replace(/[:<>?"|*\\/]/g, "_"));
      }
      /** Skills and sub-agents the user wrote in the app (library.ts). */
      libraryDir(accountId) {
        return path78.join(this.accountDir(accountId), "library");
      }
      /** UNC / device source paths would make the backend open SMB connections: never touched. */
      checkSourceDir(sourceDir) {
        if (typeof sourceDir != "string" || !sourceDir.trim()) throw new WorkbenchError("INVALID_COMMAND", "sourceDir is required");
        if (/^[\\/]{2}/.test(sourceDir) || /^[\\/]{2}/.test(path78.resolve(sourceDir)))
          throw new WorkbenchError("INVALID_COMMAND", "network or device paths are not allowed", { hint: "skills_source_unc" });
      }
      /** Scan a source directory and return a preview of importable items. */
      scan(sourceDir) {
        return this.log("skills:scan", { sourceDir }), this.checkSourceDir(sourceDir), scanClaudeConfigDir(sourceDir);
      }
      /** List all import records for an account (optionally scoped to a project). */
      list(accountId, projectId) {
        return this.store.list(accountId, projectId ?? void 0);
      }
      /** Get one import record. */
      get(accountId, recordId) {
        return this.store.get(accountId, recordId);
      }
      /**
       * Copies the selected parts of a config folder into a folder of its own and records the import. Hooks and
       * permission rules are taken only when the user confirmed exactly this hook / this rule.
       * `replaceRecordId`: the new copy takes the place of an older one (update).
       */
      import(accountId, req2) {
        if (this.log("skills:import", { accountId, scope: req2.scope, projectId: req2.projectId }), req2.scope === "project" && !req2.projectId)
          throw new WorkbenchError("INVALID_COMMAND", "projectId required for project scope");
        this.checkSourceDir(req2.sourceDir);
        let old = req2.replaceRecordId ? this.store.get(accountId, req2.replaceRecordId) : null;
        if (req2.replaceRecordId && !old) throw new WorkbenchError("EXTENSION_NOT_FOUND", `skills import record ${req2.replaceRecordId} not found`);
        let source = req2.sourceDir, scan = scanClaudeConfigDir(source), dir = path78.join(this.accountDir(accountId), newUuid()), chosen = (list, names3) => (list ?? []).filter((i) => !i.problem && (names3 ?? []).includes(i.name));
        let picked = { skills: chosen(scan.skills, req2.skills), commands: chosen(scan.commands, req2.commands), agents: chosen(scan.agents, req2.agents), outputStyles: chosen(scan.outputStyles, req2.outputStyles), rules: chosen(scan.rules, req2.rules) };
        fs61.mkdirSync(dir, { recursive: !0 });
        try {
          let folders = new Map(listItems(source, () => {
          }).map((i) => [i.relPath, i]));
          for (let item of Object.values(picked).flat()) {
            let folder = folders.get(item.relPath);
            if (folder) {
              copyItem(folder, dir);
              continue;
            }
            // A loose file: skills/<name>.md becomes a skill folder.
            let to2 = path78.join(dir, item.kind === "skill" ? `skills/${item.name}/SKILL.md` : item.relPath);
            fs61.mkdirSync(path78.dirname(to2), { recursive: !0 }), fs61.writeFileSync(to2, readSkillFile(source, item.relPath), "utf8");
          }
          let hasMemory = !!(req2.includeMemory && scan.memory);
          if (hasMemory) {
            let memory = readSkillFile(source, "CLAUDE.md"), at = path78.join(dir, "memory"), write2 = (rel, content) => {
              // `@~/.claude/x` meant the folder this was copied from.
              let up = path78.posix.relative(path78.posix.dirname(rel), ".") || ".", to2 = path78.join(at, ...rel.split("/"));
              fs61.mkdirSync(path78.dirname(to2), { recursive: !0 }), fs61.writeFileSync(to2, content.replace(/(^|\s)@~[\\/]\.claude[\\/]/g, `$1@${up}/`), "utf8");
            };
            for (let rel of memoryImports(source, memory)) write2(rel, readSkillFile(source, rel));
            write2("CLAUDE.md", memory);
          }
          let rules = scan.permissions && req2.permissions ? Object.fromEntries(["allow", "deny", "ask"].map((k2) => [k2, scan.permissions[k2].filter((r) => (req2.permissions[k2] ?? []).includes(r))])) : null;
          rules && !Object.values(rules).some((l2) => l2.length) && (rules = null);
          let confirmed = new Set(req2.confirmedHookIds ?? []), enabledHooks = scan.hooks.filter((h) => confirmed.has(h.id)), names2 = (list) => list.map((i) => i.name);
          this.verifyNoLeakage({ permissionsSnapshot: rules, enabledHookCommands: enabledHooks });
          let record4 = this.store.save(accountId, {
            scope: req2.scope,
            projectId: req2.projectId ?? null,
            sourceDir: source,
            dir,
            sourceHash: configHash(source, scan),
            skills: names2(picked.skills),
            commands: names2(picked.commands),
            agents: names2(picked.agents),
            outputStyles: names2(picked.outputStyles),
            rules: names2(picked.rules),
            hasMemory,
            hasPermissions: rules !== null,
            enabledHookIds: enabledHooks.map((h) => h.id),
            skillFilePaths: [],
            agentFilePaths: [],
            memoryFilePath: null,
            permissionsSnapshot: rules,
            hooks: scan.hooks,
            skippedHooks: scan.skippedHooks,
            enabledHookCommands: enabledHooks.map(hookCommand)
          });
          return old && this.remove(accountId, old.id), record4;
        } catch (err) {
          throw removeCopy(dir, this.dataDir), err;
        }
      }
      /** Did the folder change since it was copied? */
      sourceState(accountId, recordId) {
        let record4 = this.store.get(accountId, recordId);
        if (!record4) throw new WorkbenchError("EXTENSION_NOT_FOUND", `skills import record ${recordId} not found`);
        this.checkSourceDir(record4.sourceDir);
        if (!fs61.existsSync(record4.sourceDir)) return { available: !1, changed: !1 };
        return { available: !0, changed: !record4.sourceHash || configHash(record4.sourceDir, scanClaudeConfigDir(record4.sourceDir)) !== record4.sourceHash };
      }
      /** Update which hooks are enabled for an existing import record. */
      setHookEnabled(accountId, recordId, hookId2, enabled) {
        let record4 = this.store.get(accountId, recordId);
        if (!record4) throw new WorkbenchError("EXTENSION_NOT_FOUND", `skills import record ${recordId} not found`);
        let known = record4.hooks ?? scanClaudeConfigDir(record4.sourceDir).hooks;
        if (enabled && !known.some((h) => h.id === hookId2)) throw new WorkbenchError("EXTENSION_NOT_FOUND", `hook ${hookId2} not found in the import`);
        let ids2 = enabled ? [.../* @__PURE__ */ new Set([...record4.enabledHookIds, hookId2])] : record4.enabledHookIds.filter((id) => id !== hookId2), commands = known.filter((h) => ids2.includes(h.id)).map(hookCommand);
        this.verifyNoLeakage({ permissionsSnapshot: null, enabledHookCommands: commands });
        let updated = this.store.updateHooks(accountId, recordId, ids2, commands);
        if (!updated) throw new WorkbenchError("EXTENSION_NOT_FOUND", `skills import record ${recordId} not found`);
        return updated;
      }
      /** Remove an import record (and its copied files). */
      remove(accountId, recordId) {
        let record4 = this.store.get(accountId, recordId);
        if (!record4) throw new WorkbenchError("EXTENSION_NOT_FOUND", `skills import record ${recordId} not found`);
        for (let p of [...record4.skillFilePaths, ...record4.agentFilePaths])
          try {
            fs61.unlinkSync(p);
          } catch {
          }
        if (record4.memoryFilePath)
          try {
            fs61.unlinkSync(record4.memoryFilePath);
          } catch {
          }
        record4.dir && removeCopy(record4.dir, this.dataDir), this.store.remove(accountId, recordId);
      }
      recordsFor(accountId, projectId) {
        return this.store.list(accountId, projectId ?? "").filter((r) => r.scope !== "project" || r.projectId === projectId);
      }
      /** Imported rules that restrict (approvals/restrictions.ts). */
      restrictions(accountId, projectId) {
        let records = this.recordsFor(accountId, projectId), rules = (kind) => [...new Set(records.flatMap((r) => r.permissionsSnapshot?.[kind] ?? []))];
        return { askRules: rules("ask"), denyRules: rules("deny") };
      }
      /** What a session gets: account-wide imports, imports of its project, and the allow rules and hooks of both. */
      forSession(accountId, projectId) {
        let records = this.recordsFor(accountId, projectId), own = libraryRecord(this.libraryDir(accountId)), rules = (kind) => [...new Set(records.flatMap((r) => r.permissionsSnapshot?.[kind] ?? []))];
        return {
          // What the user wrote comes before what was imported under the same name.
          account: [...own ? [own] : [], ...records.filter((r) => r.scope !== "project")],
          project: records.filter((r) => r.scope === "project"),
          allow: rules("allow"),
          hooks: records.flatMap((r) => r.enabledHookCommands ?? [])
        };
      }
      /** Dispatch a skills command (C4 placeholder). */
      dispatch(accountId, cmd) {
        try {
          if (cmd.type === "skill.import") {
            let record4 = this.import(accountId, cmd.request);
            return { type: cmd.type, commandId: cmd.commandId, ok: !0, record: record4 };
          }
          if (cmd.type === "skill.remove")
            return this.remove(accountId, cmd.recordId), { type: cmd.type, commandId: cmd.commandId, ok: !0 };
          if (cmd.type === "skill.hook_toggle") {
            let record4 = this.setHookEnabled(accountId, cmd.recordId, cmd.hookId, cmd.enabled);
            return { type: cmd.type, commandId: cmd.commandId, ok: !0, record: record4 };
          }
          throw new WorkbenchError("INVALID_COMMAND", "unknown skills command type");
        } catch (err) {
          let e10 = err instanceof WorkbenchError ? err : new WorkbenchError("INTERNAL", String(err));
          return { type: cmd.type, commandId: cmd.commandId, ok: !1, error: { code: e10.code, message: e10.message, hint: e10.hint } };
        }
      }
      /**
       * Security verification: ensure no ANTHROPIC_* / relay URL / API key leaked into the imported data.
       * This runs before saving to the database (EXT-17 / PIT-06).
       */
      verifyNoLeakage(data) {
        let LEAK_PATTERNS = [
          /ANTHROPIC_BASE_URL/i,
          /ANTHROPIC_API_KEY/i,
          /CLAUDE_CONFIG_DIR/i,
          /sk-ant-/,
          /sk-[A-Za-z0-9]{16,}/,
          /https?:\/\/api\.anthropic\.com/i,
          /fluxgate\.com/i
        ];
        for (let h of data.enabledHookCommands)
          for (let re6 of LEAK_PATTERNS)
            if (re6.test(h.command) || h.spec && re6.test(JSON.stringify(h.spec)))
              throw new WorkbenchError("INVALID_COMMAND", `hook command contains sensitive value: ${h.event}`, { hint: "sensitive_hook" });
        if (data.permissionsSnapshot) {
          for (let t2 of [...data.permissionsSnapshot.allow, ...data.permissionsSnapshot.deny, ...data.permissionsSnapshot.ask])
            for (let re6 of LEAK_PATTERNS)
              if (re6.test(t2))
                throw new WorkbenchError("INVALID_COMMAND", `permission tool name contains sensitive value: ${t2}`, { hint: "sensitive_permission" });
        }
      }
    };

export { SkillsManager };
