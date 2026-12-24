// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { DATA_ROOT } from "../../utils/paths";
import { accountDirName } from "../auth";
import { AUTH_MODES } from "../contracts/auth";
import { title } from "../contracts/commands";
import { WorkbenchError } from "../errors";
import { ProjectDefaultsStore } from "./defaults";
import { mergeChatMemory } from "./chat-memory";
import { MEMORY_LIMIT, ProjectFiles } from "./files";
import { buildPromptAppend } from "../prompt-additions";
import { SqliteWorkbenchStore } from "../store";

import fs24 from "node:fs";
import path27 from "node:path";
import { randomUUID as randomUUID13 } from "node:crypto";
import { z } from "zod";
let ids, projectFields, PROJECT_SETTINGS, ProjectSettingsStore;









    ids = z.array(z.string().min(1).max(200)).max(64), projectFields = z.object({
      title: z.string().trim().min(1).max(200).optional(),
      icon: z.enum(["folder", "book", "code", "layers", "star"]).optional(),
      goal: z.string().max(8e3).optional(),
      instructions: z.string().max(16e3).optional(),
      lifecycleDays: z.union([z.literal(0), z.literal(3), z.literal(7), z.literal(14)]).optional(),
      autoContinue: z.boolean().optional(),
      environmentId: z.string().min(1).max(200).nullable().optional(),
      useWorktree: z.boolean().nullable().optional(),
      pluginIds: ids.optional()
    }).strict(), PROJECT_SETTINGS = {
      icon: "folder",
      goal: "",
      instructions: "",
      lifecycleDays: 7,
      autoContinue: !0,
      environmentId: null,
      useWorktree: null,
      pluginIds: [],
      additionalDirectories: [],
      paused: !1
    }, ProjectSettingsStore = class extends SqliteWorkbenchStore {
      constructor(connection, providers = {}) {
        super(connection);
        this.connection = connection;
        this.providers = providers;
        this.defaults = new ProjectDefaultsStore(connection), this.files = new ProjectFiles(providers.dataRoot ?? DATA_ROOT), connection.exec(`CREATE TABLE IF NOT EXISTS workbench_project_session_options (
      session_id TEXT PRIMARY KEY, account_id TEXT NOT NULL, project_id TEXT NOT NULL, options_json TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS workbench_project_continuations (
      session_id TEXT PRIMARY KEY, account_id TEXT NOT NULL, project_id TEXT NOT NULL, event_id TEXT NOT NULL, due INTEGER NOT NULL);`);
      }
      connection;
      providers;
      files;
      defaults;
      project(account2, id) {
        let p = this.getProject(account2, id);
        if (!p) throw new WorkbenchError("PROJECT_NOT_FOUND", "Project not found");
        return p;
      }
      settings(account2, id) {
        let p = this.project(account2, id);
        return { ...PROJECT_SETTINGS, ...p.settings, title: p.title, rootPath: p.rootPath, archived: !!p.archivedAt };
      }
      catalogs(account2) {
        return { environments: this.providers.environments?.(account2) ?? [], plugins: this.providers.plugins?.(account2) ?? [] };
      }
      update(account2, id, raw2) {
        let result2 = projectFields.safeParse(raw2);
        if (!result2.success) throw new WorkbenchError("INVALID_COMMAND", "Invalid project settings");
        let { title: title2, ...patch } = result2.data, catalog = this.catalogs(account2);
        if (patch.environmentId && !catalog.environments.some((e10) => e10.id === patch.environmentId) || patch.pluginIds?.some((key) => !catalog.plugins.some((p) => p.id === key)))
          throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "Project option is no longer installed");
        this.patch(account2, id, patch, title2);
      }
      patch(account2, id, patch, title2) {
        let p = this.project(account2, id);
        this.updateProject(account2, id, { title: title2, settings: { ...p.settings, ...patch } });
      }
      async folder(account2, id, handle, remove) {
        this.project(account2, id);
        let added;
        if (handle) {
          if (!this.providers.resolveHandle) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "Desktop folder authorization unavailable");
          added = await this.providers.resolveHandle(account2, handle);
        }
        let dirs = this.settings(account2, id).additionalDirectories.filter((d) => d !== remove);
        if (added && !dirs.includes(added) && dirs.push(added), dirs.length > 62) throw new WorkbenchError("INVALID_COMMAND", "Too many project folders");
        this.patch(account2, id, { additionalDirectories: dirs });
      }
      canRunScheduledTask(account2, id) {
        let project2 = this.getProject(account2, id);
        return !!project2 && !project2.archivedAt && project2.settings.paused !== !0;
      }
      assertActive(account2, id) {
        let p = this.settings(account2, id);
        if (p.paused || p.archived) throw new WorkbenchError("SESSION_BUSY", "Project is suspended", { hint: p.archived ? "project_archived" : "project_paused" });
        return p;
      }
      instructions(account2, id) {
        let p = this.settings(account2, id), memory = this.resolveProjectMemoryDir(account2, id);
        return [p.goal ? "Project goal: " + p.goal : "", p.instructions, "\u9879\u76EE\u8BB0\u5FC6\u5728 " + memory + "\uFF0C\u7528\u6237\u8BA9\u4F60\u8BB0\u4F4F / \u5FD8\u8BB0\u65F6\u6539\u8FD9\u91CC\u3002"].filter(Boolean).join(`

`);
      }
      /**
       * OB-C1: server-computed unified memory directory for `(account, id)`, running one-time migration
       * from any legacy `<CLAUDE_CONFIG_DIR>/projects/<encoded>/memory` directories first.
       */
      resolveProjectMemoryDir(account2, id, extraConfigDir) {
        return this.project(account2, id), this.ensureEngineMemoryMigrated(account2, id, extraConfigDir), this.files.folder(id, "memory");
      }
      /** The memory folder the engine of this session works with; undefined where it runs elsewhere (SSH, WSL, remote). */
      sessionMemoryDir(account2, sessionId2, runnerKind, configDir) {
        let row = this.getSession(account2, sessionId2), elsewhere = (kind) => kind === "ssh" || kind === "wsl";
        if (!row || elsewhere(runnerKind) || elsewhere(row.runnerKind) || this.project(account2, row.projectId).workspaceKind !== "local") return;
        return this.resolveProjectMemoryDir(account2, row.projectId, configDir);
      }
      /**
       * OB-C1: copy `*.md` files once from legacy engine auto-memory directories into the project's
       * unified workbench memory folder. Existing same-named files are never overwritten (conflicts get
       * a `-migrated` suffix, except an untouched 0-byte `MEMORY.md` placeholder created by `folder()`).
       * Source files are kept intact, migrated config roots are recorded in `.memory-migrated.json`, and
       * any I/O error is swallowed so session / UI startup is never blocked.
       */
      ensureEngineMemoryMigrated(account2, id, extraConfigDir) {
        let proj = this.project(account2, id);
        if (proj.workspaceKind === "local")
          try {
            let dataRoot = this.providers.dataRoot ?? DATA_ROOT, win = process.platform === "win32", normKey = (p) => {
              let resolved = path27.resolve(p);
              return win ? resolved.toLowerCase() : resolved;
            }, configDirs = [], seenCfg = /* @__PURE__ */ new Set(), pushCfg = (dir) => {
              if (!dir || typeof dir != "string" || !dir.trim()) return;
              let resolved = path27.resolve(dir), k2 = normKey(resolved);
              seenCfg.has(k2) || (seenCfg.add(k2), configDirs.push(resolved));
            };
            for (let mode of AUTH_MODES)
              pushCfg(path27.join(dataRoot, "workbench", "engine", accountDirName(account2), mode, "claude-config"));
            pushCfg(extraConfigDir);
            let projectRoot2 = this.files.projectRoot(id), markerPath = path27.join(projectRoot2, ".memory-migrated.json"), recordedSources = [];
            if (fs24.existsSync(markerPath))
              try {
                let parsed = JSON.parse(fs24.readFileSync(markerPath, "utf8"));
                Array.isArray(parsed?.sources) && (recordedSources = parsed.sources.filter((s) => typeof s == "string" && s.length > 0));
              } catch {
              }
            let done = new Set(recordedSources.map(normKey)), pending = configDirs.filter((d) => !done.has(normKey(d)));
            if (pending.length === 0) return;
            let pathCandidates = /* @__PURE__ */ new Set(), addPathCandidate = (raw2) => {
              if (!raw2) return;
              pathCandidates.add(raw2);
              let resolved = path27.resolve(raw2);
              pathCandidates.add(resolved);
              try {
                fs24.existsSync(resolved) && pathCandidates.add(fs24.realpathSync.native(resolved));
              } catch {
              }
            };
            addPathCandidate(proj.rootPath);
            let wtRows = this.connection.prepare(
              "SELECT DISTINCT worktree_path FROM workbench_sessions WHERE account_id=? AND project_id=? AND worktree_path IS NOT NULL"
            ).all(account2, id);
            for (let r of wtRows) addPathCandidate(r.worktree_path);
            // Chats without a folder: each one ran in a folder of its own, so that is where the engine kept its memory.
            let noFolder = proj.settings?.noFolder === !0;
            if (noFolder)
              for (let r of this.connection.prepare("SELECT cwd FROM workbench_sessions WHERE account_id=? AND project_id=? ORDER BY created_at").all(account2, id)) addPathCandidate(r.cwd);
            let sanitizedKeys = [...new Set([...pathCandidates].map((p) => p.replace(/[^a-zA-Z0-9]/g, "-")).filter(Boolean))], matchesProjectDir = (entryName) => {
              for (let key of sanitizedKeys)
                if (key.length <= 200) {
                  if (win ? entryName.toLowerCase() === key.toLowerCase() : entryName === key) return !0;
                } else {
                  let prefix = `${key.slice(0, 200)}-`;
                  if (win ? entryName.toLowerCase().startsWith(prefix.toLowerCase()) : entryName.startsWith(prefix)) return !0;
                }
              return !1;
            };
            for (let cfg of pending) {
              let projectsDir = path27.join(cfg, "projects");
              if (!fs24.existsSync(projectsDir)) continue;
              let pStat = fs24.lstatSync(projectsDir);
              if (pStat.isSymbolicLink() || !pStat.isDirectory()) continue;
              let entries = fs24.readdirSync(projectsDir, { withFileTypes: !0 }).sort((a, b) => a.name.localeCompare(b.name));
              for (let ent2 of entries) {
                if (!ent2.isDirectory() || ent2.isSymbolicLink() || !matchesProjectDir(ent2.name)) continue;
                let legacyMemDir = path27.join(projectsDir, ent2.name, "memory");
                if (!fs24.existsSync(legacyMemDir)) continue;
                let mStat = fs24.lstatSync(legacyMemDir);
                if (mStat.isSymbolicLink() || !mStat.isDirectory()) continue;
                if (!noFolder) this.copyLegacyMemoryFolder(id, legacyMemDir);
                else
                  try {
                    mergeChatMemory(this.files.folder(id, "memory"), legacyMemDir);
                  } catch {
                    // One chat whose folder cannot be read must not hold back the others, nor the marker below.
                  }
              }
            }
            let mergedSources = [...recordedSources], mergedKeys = new Set(recordedSources.map(normKey));
            for (let cfg of pending) {
              let k2 = normKey(cfg);
              mergedKeys.has(k2) || (mergedKeys.add(k2), mergedSources.push(cfg));
            }
            let tmpMarker = path27.join(projectRoot2, `.memory-migrated.${randomUUID13()}.tmp`);
            fs24.writeFileSync(tmpMarker, JSON.stringify({ v: 1, migratedAt: (/* @__PURE__ */ new Date()).toISOString(), sources: mergedSources }), { flag: "wx" });
            try {
              fs24.renameSync(tmpMarker, markerPath);
            } finally {
              fs24.rmSync(tmpMarker, { force: !0 });
            }
          } catch {
          }
      }
      copyLegacyMemoryFolder(projectId, legacyMemDir) {
        let files = fs24.readdirSync(legacyMemDir, { withFileTypes: !0 }).filter((f) => f.isFile() && !f.isSymbolicLink() && !f.name.startsWith(".") && /\.md$/i.test(f.name)).sort((a, b) => a.name.localeCompare(b.name));
        if (files.length === 0) return;
        let targetDir = this.files.folder(projectId, "memory");
        for (let f of files)
          try {
            let name40 = f.name;
            if (!name40 || name40.length > 200 || /[<>:"/\\|?*\x00-\x1f]/.test(name40) || /[. ]$/.test(name40) || /^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i.test(name40)) continue;
            let srcPath = path27.join(legacyMemDir, name40), stat3 = fs24.lstatSync(srcPath);
            if (!stat3.isFile() || stat3.isSymbolicLink() || stat3.nlink !== 1 || stat3.size > MEMORY_LIMIT) continue;
            let fd2 = fs24.openSync(srcPath, fs24.constants.O_RDONLY | (fs24.constants.O_NOFOLLOW ?? 0)), bytes;
            try {
              let opened = fs24.fstatSync(fd2);
              if (opened.ino !== stat3.ino || opened.dev !== stat3.dev || opened.nlink !== 1 || opened.size > MEMORY_LIMIT) continue;
              bytes = fs24.readFileSync(fd2);
            } finally {
              fs24.closeSync(fd2);
            }
            let directTarget = path27.join(targetDir, name40);
            if (!fs24.existsSync(directTarget)) {
              fs24.writeFileSync(directTarget, bytes, { flag: "wx" });
              continue;
            }
            let destStat = fs24.lstatSync(directTarget);
            if (destStat.isFile() && !destStat.isSymbolicLink()) {
              let existing = fs24.readFileSync(directTarget);
              if (Buffer.compare(existing, bytes) === 0) continue;
              if (name40 === "MEMORY.md" && existing.length === 0 && bytes.length > 0) {
                this.files.write(projectId, "memory", "MEMORY.md", bytes);
                continue;
              }
            }
            let ext = path27.extname(name40) || ".md", stem = name40.slice(0, name40.length - ext.length) || "MEMORY";
            for (let k2 = 1; k2 <= 999; k2++) {
              let suffix = k2 === 1 ? "-migrated" : `-migrated-${k2}`, candidateName = `${stem.slice(0, Math.max(1, 200 - suffix.length - ext.length))}${suffix}${ext}`, candidatePath = path27.join(targetDir, candidateName);
              if (fs24.existsSync(candidatePath)) {
                let cStat = fs24.lstatSync(candidatePath);
                if (cStat.isFile() && !cStat.isSymbolicLink() && Buffer.compare(fs24.readFileSync(candidatePath), bytes) === 0) break;
                continue;
              }
              fs24.writeFileSync(candidatePath, bytes, { flag: "wx" });
              break;
            }
          } catch {
          }
      }
      createSession(input2) {
        let { accountId, projectId } = input2, p = this.assertActive(accountId, projectId), proj = this.project(accountId, projectId);
        if (proj.noFolder || proj.workspaceKind !== "local" || input2.runnerKind === "ssh" || input2.runnerKind === "wsl") return super.createSession(input2);
        let memoryDir = this.resolveProjectMemoryDir(accountId, projectId), additionalDirectories = [.../* @__PURE__ */ new Set([
          ...input2.additionalDirectories ?? [],
          ...p.additionalDirectories,
          memoryDir,
          this.files.folder(projectId, "library")
        ])].filter((d) => path27.resolve(d) !== path27.resolve(input2.cwd));
        if (additionalDirectories.length > 64) throw new WorkbenchError("INVALID_COMMAND", "Too many session folders");
        let ownInstructions = this.instructions(accountId, projectId), section = buildPromptAppend({ enabled: !1, platform: process.platform, model: input2.model, customInstructions: ownInstructions }).text, alreadyHasOwn = !!(ownInstructions && input2.promptAppend?.includes(ownInstructions)), promptAppend = input2.parentSessionId || alreadyHasOwn ? input2.promptAppend : [
          input2.promptAppend,
          input2.promptAppend?.includes(`# Custom instructions from the user
`) ? ownInstructions : section
        ].filter(Boolean).join(`

`);
        return this.connection.transaction(() => {
          let session = super.createSession({ ...input2, additionalDirectories, promptAppend });
          return this.connection.prepare("INSERT INTO workbench_project_session_options VALUES (?, ?, ?, ?)").run(
            input2.id,
            accountId,
            projectId,
            JSON.stringify({
              environmentId: p.environmentId,
              pluginIds: p.pluginIds,
              autoContinue: p.autoContinue,
              reportToLead: this.defaults.get(accountId, projectId).reportToLead
            })
          ), session;
        })();
      }
      sessionOptions(account2, sessionId2) {
        let row = this.connection.prepare("SELECT options_json FROM workbench_project_session_options WHERE account_id=? AND session_id=?").get(account2, sessionId2);
        return row ? JSON.parse(row.options_json) : null;
      }
    };

export { PROJECT_SETTINGS, ProjectSettingsStore, ids, projectFields };
