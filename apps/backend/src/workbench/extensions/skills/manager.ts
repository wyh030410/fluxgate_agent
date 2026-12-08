// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../../errors";
import { readSkillFile, scanClaudeConfigDir } from "./scanner";
import { SkillsStore } from "./store";

import fs61 from "node:fs";
import path78 from "node:path";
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
       * Import selected items from a source directory.
       * Copies files to the account's skills data directory; records the import.
       * Hooks are only enabled if their id is in confirmedHookIds.
       */
      import(accountId, req2) {
        if (this.log("skills:import", { accountId, scope: req2.scope, projectId: req2.projectId }), req2.scope === "project" && !req2.projectId)
          throw new WorkbenchError("INVALID_COMMAND", "projectId required for project scope");
        this.checkSourceDir(req2.sourceDir);
        let scan = scanClaudeConfigDir(req2.sourceDir), safeAccountId = accountId.replace(/[:<>?"|*\\/]/g, "_"), destBase = path78.join(this.dataDir, safeAccountId);
        fs61.mkdirSync(path78.join(destBase, "skills"), { recursive: !0 }), fs61.mkdirSync(path78.join(destBase, "agents"), { recursive: !0 });
        let skillFilePaths = [], agentFilePaths = [], importedSkills = [], importedAgents = [];
        if (req2.skills && req2.skills.length > 0)
          for (let name40 of req2.skills) {
            let item = scan.skills.find((s) => s.name === name40);
            if (!item) continue;
            let content = readSkillFile(req2.sourceDir, item.relPath), dest = path78.join(destBase, "skills", `${name40}.md`);
            fs61.writeFileSync(dest, content, "utf8"), skillFilePaths.push(dest), importedSkills.push(name40);
          }
        if (req2.agents && req2.agents.length > 0)
          for (let name40 of req2.agents) {
            let item = scan.agents.find((a) => a.name === name40);
            if (!item) continue;
            let content = readSkillFile(req2.sourceDir, item.relPath), dest = path78.join(destBase, "agents", `${name40}.md`);
            fs61.writeFileSync(dest, content, "utf8"), agentFilePaths.push(dest), importedAgents.push(name40);
          }
        let memoryFilePath = null;
        if (req2.includeMemory && scan.memory) {
          let content = readSkillFile(req2.sourceDir, scan.memory.relPath), dest = path78.join(destBase, "CLAUDE.md");
          fs61.writeFileSync(dest, content, "utf8"), memoryFilePath = dest;
        }
        let permissionsSnapshot = req2.includePermissions ? scan.permissions ?? null : null, confirmedIds = new Set(req2.confirmedHookIds ?? []), enabledHooks = scan.hooks.filter((h) => confirmedIds.has(h.id)), enabledHookIds = enabledHooks.map((h) => h.id), enabledHookCommands = enabledHooks.map((h) => ({ event: h.event, command: h.command }));
        return this.verifyNoLeakage({ skillFilePaths, agentFilePaths, memoryFilePath, permissionsSnapshot, enabledHookCommands }), this.store.save(accountId, {
          scope: req2.scope,
          projectId: req2.projectId ?? null,
          sourceDir: req2.sourceDir,
          skills: importedSkills,
          agents: importedAgents,
          hasMemory: memoryFilePath !== null,
          hasPermissions: permissionsSnapshot !== null,
          enabledHookIds,
          skillFilePaths,
          agentFilePaths,
          memoryFilePath,
          permissionsSnapshot,
          enabledHookCommands
        });
      }
      /** Update which hooks are enabled for an existing import record. */
      setHookEnabled(accountId, recordId, hookId2, enabled) {
        let record4 = this.store.get(accountId, recordId);
        if (!record4) throw new WorkbenchError("EXTENSION_NOT_FOUND", `skills import record ${recordId} not found`);
        let ids2 = enabled ? [.../* @__PURE__ */ new Set([...record4.enabledHookIds, hookId2])] : record4.enabledHookIds.filter((id) => id !== hookId2), commands = scanClaudeConfigDir(record4.sourceDir).hooks.filter((h) => ids2.includes(h.id)).map((h) => ({ event: h.event, command: h.command })), updated = this.store.updateHooks(accountId, recordId, ids2, commands);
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
        this.store.remove(accountId, recordId);
      }
      /**
       * Engine entries for a session: returns all skill/agent file paths for user and project scope.
       * This is the data that would be passed to RunnerSpec.skillsDir (pending R-SK2).
       */
      engineEntries(accountId, projectId) {
        let records = this.store.list(accountId, projectId), entries = [], seen = /* @__PURE__ */ new Set();
        for (let rec of records)
          if (!(rec.scope === "project" && rec.projectId !== projectId)) {
            for (let p of rec.skillFilePaths)
              seen.has(p) || (seen.add(p), entries.push({ kind: "skill", filePath: p }));
            for (let p of rec.agentFilePaths)
              seen.has(p) || (seen.add(p), entries.push({ kind: "agent", filePath: p }));
          }
        return entries;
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
          return { type: cmd.type, commandId: cmd.commandId, ok: !1, error: { code: e10.code, message: e10.message } };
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
            if (re6.test(h.command))
              throw new WorkbenchError("INVALID_COMMAND", `hook command contains sensitive value: ${h.event}`, { hint: "sensitive_hook" });
        if (data.permissionsSnapshot) {
          for (let t2 of [...data.permissionsSnapshot.allowedTools, ...data.permissionsSnapshot.blockedTools])
            for (let re6 of LEAK_PATTERNS)
              if (re6.test(t2))
                throw new WorkbenchError("INVALID_COMMAND", `permission tool name contains sensitive value: ${t2}`, { hint: "sensitive_permission" });
        }
      }
    };

export { SkillsManager };
