// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid } from "../../contracts/common";
import { WorkbenchError } from "../../errors";
import { buildComponents, duplicateHookIds, isValidComponentName, markdownProblem, previewFromSnapshot, readPluginManifest } from "./installer";
import { pluginMcpCandidateInput, pluginMcpCandidates } from "./mcp-handoff";
import { DEFAULT_SNAPSHOT_LIMITS, buildEngineDir, engineSafeName, isInside2, isUncOrDevicePath2, removeManagedDir, snapshotTree } from "./snapshot";
import { PluginsStore } from "./store";

import crypto13 from "node:crypto";
import fs64 from "node:fs";
import path81 from "node:path";
function lstatOrNull3(p) {
  try {
    return fs64.lstatSync(p);
  } catch {
    return null;
  }
}
function managedFile(p, root2) {
  let st2 = lstatOrNull3(p);
  if (!st2 || !st2.isFile() || st2.isSymbolicLink()) return !1;
  try {
    return isInside2(fs64.realpathSync(p), fs64.realpathSync(root2));
  } catch {
    return !1;
  }
}
/** What a marketplace entry adds to a plugin is part of what the user confirmed. */
function hashWithEntry(contentHash, entry2) {
  if (!entry2) return contentHash;
  let { description: _d2, author: _a2, license: _l2, ...parts } = entry2;
  return crypto13.createHash("sha256").update(`${contentHash}\n${JSON.stringify(parts)}`).digest("hex");
}
/** The name its commands are called by: /<name>:command. Compared without case, like the folders of Windows. */
const callName = (name40) => engineSafeName(String(name40)).toLowerCase();
/** The plugin folder of a project's imported configuration (skills/deliver.ts). */
const OWN_NAMES = ["fluxgate-skills"];
let PluginsManager: any;






    PluginsManager = class {
      store;
      dataDir;
      projectRoot;
      log;
      limits;
      constructor(opts) {
        this.store = new PluginsStore(opts.db), this.dataDir = path81.resolve(opts.dataDir), this.projectRoot = opts.projectRoot, this.log = opts.log ?? (() => {
        }), this.limits = { ...DEFAULT_SNAPSHOT_LIMITS, ...opts.limits ?? {} }, fs64.mkdirSync(this.dataDir, { recursive: !0 }), this.removeRetired(), this.recheck();
      }
      /** Skills, agents and commands that were copied when their head was read less strictly: what is refused now is taken out. */
      recheck() {
        for (let { id, installDir, manifest } of this.store.manifests())
          try {
            let engineDir = path81.join(installDir, "engine"), found = !1;
            if (!isInside2(installDir, this.dataDir)) continue;
            for (let [kind, at] of [["skills", (n) => ["skills", n, "SKILL.md"]], ["agents", (n) => ["agents", `${n}.md`]], ["commands", (n) => ["commands", ...`${n}.md`.split(":")]]])
              for (let item of manifest.components?.[kind] ?? []) {
                let file = item.problem || typeof item.path != "string" ? null : path81.join(engineDir, ...at(item.name));
                if (!file || !isInside2(file, engineDir) || !fs64.existsSync(file) || markdownProblem(file).problem !== "frontmatter_hooks") continue;
                fs64.rmSync(kind === "skills" ? path81.dirname(file) : file, { recursive: !0, force: !0 }), item.path = null, item.problem = "frontmatter_hooks", found = !0;
              }
            found && (this.store.setManifest(id, manifest), this.log("plugins:hooks-in-frontmatter-removed", { pluginId: id }));
          } catch (err) {
            this.log("plugins:recheck-failed", { pluginId: id, error: String(err?.message ?? err) });
          }
      }
      /**
       * Two plugins of one name would answer to the same commands. The same plugin may be there for the user and for a
       * project; plugins of different projects never meet.
       */
      checkName(accountId, name40, { scope, projectId, source }) {
        let taken = OWN_NAMES.includes(callName(name40)) || this.store.list(accountId).some((p) => p.source !== source && callName(p.name) === callName(name40) && !(scope === "project" && p.scope === "project" && p.projectId !== projectId));
        if (taken) throw new WorkbenchError("INVALID_COMMAND", `another plugin is already called ${name40}`, { hint: "plugin_name_taken" });
      }
      /** Versions that an update left for engines that were still running, from an earlier start of the app. */
      removeRetired() {
        try {
          let used = new Set(this.store.installDirs().map((d) => path81.resolve(d)));
          for (let account2 of fs64.readdirSync(this.dataDir, { withFileTypes: !0 })) {
            if (!account2.isDirectory() || !/-[0-9a-f]{8}$/.test(account2.name)) continue;
            for (let plugin of fs64.readdirSync(path81.join(this.dataDir, account2.name), { withFileTypes: !0 }))
              if (plugin.isDirectory() && /^[0-9a-f-]{36}$/.test(plugin.name)) for (let v10 of fs64.readdirSync(path81.join(this.dataDir, account2.name, plugin.name))) {
                let dir = path81.join(this.dataDir, account2.name, plugin.name, v10);
                used.has(path81.resolve(dir)) || removeManagedDir(dir, this.dataDir);
              }
          }
        } catch (err) {
          this.log("plugins:remove-retired-failed", { error: String(err?.message ?? err) });
        }
      }
      /** Per-account managed directory (sanitized id + short hash so distinct ids never share it). */
      accountDir(accountId) {
        let safe2 = accountId.replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 48), tag = crypto13.createHash("sha256").update(accountId).digest("hex").slice(0, 8);
        return path81.join(this.dataDir, `${safe2}-${tag}`);
      }
      /** Resolve a client-supplied source path without touching the file system. */
      resolveSource(source) {
        if (typeof source != "string" || !source.trim()) throw new WorkbenchError("INVALID_COMMAND", "source is required");
        if (isUncOrDevicePath2(source)) throw new WorkbenchError("INVALID_COMMAND", "network or device paths are not allowed", { hint: "plugin_source_unc" });
        let abs = path81.resolve(source);
        if (isUncOrDevicePath2(abs)) throw new WorkbenchError("INVALID_COMMAND", "network or device paths are not allowed", { hint: "plugin_source_unc" });
        return abs;
      }
      checkSourceDir(abs, source) {
        let st2 = lstatOrNull3(abs);
        if (!st2 || !st2.isDirectory() && !st2.isSymbolicLink())
          throw new WorkbenchError("EXTENSION_NOT_FOUND", `plugin source not found: ${source}`, { hint: "plugin_source_not_found" });
        if (st2.isSymbolicLink()) throw new WorkbenchError("INVALID_COMMAND", "plugin source is a link; choose the real directory", { hint: "plugin_contains_link" });
      }
      /**
       * Preview a plugin from a local directory before installing. Reads a temporary snapshot (the
       * same copy rules as install) and returns its contentHash for install's expectedContentHash.
       */
      /** `from` (host only): the folder of a marketplace plugin, `{ dir, key, commit, entry }`; `source` is then only shown. */
      preview(source, from = null) {
        this.log("plugins:preview", { source });
        let abs = from?.dir ?? this.resolveSource(source);
        this.checkSourceDir(abs, source);
        let stageDir = path81.join(this.dataDir, ".staging", `preview-${newUuid()}`);
        try {
          let filesDir = path81.join(stageDir, "files"), snap = snapshotTree(abs, filesDir, this.limits);
          return previewFromSnapshot(filesDir, source, hashWithEntry(snap.contentHash, from?.entry), from?.entry);
        } finally {
          removeManagedDir(stageDir, this.dataDir);
        }
      }
      /** List all installed plugins for an account (optionally scoped to a project). */
      list(accountId, projectId) {
        return this.store.list(accountId, projectId ?? void 0);
      }
      /** Get one plugin by ID. */
      get(accountId, pluginId) {
        return this.store.get(accountId, pluginId);
      }
      /**
       * Install a plugin from a local directory (EXT-10).
       * @param source               Local directory path (tests) or npm package name (production).
       * @param scope                user / project / machine (EXT-12).
       * @param expectedContentHash  contentHash of the approved preview; a different snapshot is refused.
       */
      install(accountId, source, version4, scope, projectId, expectedContentHash, from = null) {
        if (this.log("plugins:install", { accountId, source, scope, projectId }), scope === "project" && !projectId)
          throw new WorkbenchError("INVALID_COMMAND", "projectId required for project scope");
        let abs = from?.key ?? this.resolveSource(source);
        if (this.store.findBySource(accountId, scope, projectId, abs))
          throw new WorkbenchError("INVALID_COMMAND", `plugin ${source} is already installed at this scope`, { hint: "plugin_already_installed" });
        let id = newUuid();
        return this.copyIn(accountId, id, from?.dir ?? abs, source, expectedContentHash, from?.entry, (installDir, contentHash, manifest) => {
          this.checkName(accountId, manifest.name, { scope, projectId: projectId ?? null, source: abs });
          return this.store.save(accountId, { id, scope, projectId, source: abs, version: manifest.version, installDir, contentHash, manifest, commit: from?.commit });
        });
      }
      /**
       * Replace an installed plugin by what its source holds now, after the user saw that preview. The old copy stays for
       * engines that are still running; the caller removes it (`retiredDir`).
       */
      update(accountId, pluginId, expectedContentHash, from = null) {
        this.log("plugins:update", { accountId, pluginId });
        let plugin = this.store.get(accountId, pluginId);
        if (!plugin) throw new WorkbenchError("EXTENSION_NOT_FOUND", `plugin ${pluginId} not found`);
        if (plugin.contentHash === expectedContentHash) throw new WorkbenchError("INVALID_COMMAND", "this version is already installed", { hint: "plugin_up_to_date" });
        let next = this.copyIn(accountId, plugin.id, from?.dir ?? this.resolveSource(plugin.source), plugin.source, expectedContentHash, from?.entry, (installDir, contentHash, manifest) => {
          callName(manifest.name) !== callName(plugin.name) && this.checkName(accountId, manifest.name, plugin);
          return this.store.replace(accountId, plugin.id, { version: manifest.version, installDir, contentHash, manifest, commit: from?.commit });
        });
        return { plugin: next, retiredDir: plugin.installDir };
      }
      removeVersion(dir) {
        this.store.installDirs().some((d) => path81.resolve(d) === path81.resolve(dir)) || removeManagedDir(dir, this.dataDir);
      }
      /** Copy a plugin folder into the managed place and record it, or leave nothing behind. */
      copyIn(accountId, id, dir, source, expectedContentHash, entry2, save) {
        this.checkSourceDir(dir, source);
        let accountDir = this.accountDir(accountId), stageDir = path81.join(accountDir, `.staging-${newUuid()}`);
        try {
          let filesDir = path81.join(stageDir, "files"), snap = snapshotTree(dir, filesDir, this.limits);
          snap.contentHash = hashWithEntry(snap.contentHash, entry2);
          if (expectedContentHash != null && expectedContentHash !== snap.contentHash)
            throw new WorkbenchError("INVALID_COMMAND", "plugin source changed since the preview; preview it again", { hint: "plugin_source_changed" });
          let manifest = readPluginManifest(filesDir, entry2), components = buildComponents(manifest);
          if (duplicateHookIds(components).length > 0)
            throw new WorkbenchError("INVALID_COMMAND", "plugin declares the same hook more than once", { hint: "plugin_duplicate_hook" });
          let loadable = (list) => (list ?? []).filter((x2) => !x2.problem && typeof x2.path == "string" && isValidComponentName(x2.name));
          buildEngineDir(filesDir, path81.join(stageDir, "engine"), {
            name: manifest.name,
            version: manifest.version,
            description: manifest.description,
            skills: loadable(manifest.components.skills),
            agents: loadable(manifest.components.agents),
            commands: (manifest.components.commands ?? []).filter((c10) => !c10.problem && typeof c10.path == "string")
          }, this.limits);
          let pluginDir = path81.join(accountDir, id), installDir = path81.join(pluginDir, snap.contentHash.slice(0, 16));
          fs64.existsSync(installDir) && (installDir += `-${newUuid().slice(0, 8)}`), fs64.mkdirSync(pluginDir, { recursive: !0 }), fs64.renameSync(stageDir, installDir);
          try {
            return save(installDir, snap.contentHash, manifest);
          } catch (err) {
            throw removeManagedDir(installDir, this.dataDir), err;
          }
        } finally {
          removeManagedDir(stageDir, this.dataDir);
        }
      }
      /** Enable or disable an installed plugin (EXT-11). */
      setEnabled(accountId, pluginId, enabled) {
        this.log("plugins:setEnabled", { accountId, pluginId, enabled });
        let result2 = this.store.setEnabled(accountId, pluginId, enabled);
        if (!result2) throw new WorkbenchError("EXTENSION_NOT_FOUND", `plugin ${pluginId} not found`);
        return result2;
      }
      /** Enable or disable a specific hook for a plugin (EXT-13). The id names exactly one hook (S-26). */
      setHookEnabled(accountId, pluginId, hookId2, enabled) {
        this.log("plugins:setHookEnabled", { accountId, pluginId, hookId: hookId2, enabled });
        let plugin = this.store.get(accountId, pluginId);
        if (!plugin) throw new WorkbenchError("EXTENSION_NOT_FOUND", `plugin ${pluginId} not found`);
        if (!plugin.components.find((c10) => c10.kind === "hook" && c10.id === hookId2 && c10.supported)) throw new WorkbenchError("EXTENSION_NOT_FOUND", `hook ${hookId2} not found in plugin ${pluginId}`);
        let result2 = this.store.setHookEnabled(accountId, pluginId, hookId2, enabled);
        if (!result2) throw new WorkbenchError("EXTENSION_NOT_FOUND", `plugin ${pluginId} not found`);
        return result2;
      }
      /** Uninstall a plugin (EXT-11): removes the record and the managed copy, never the source. */
      uninstall(accountId, pluginId) {
        this.log("plugins:uninstall", { accountId, pluginId });
        let plugin = this.store.get(accountId, pluginId);
        if (!this.store.remove(accountId, pluginId) || !plugin) throw new WorkbenchError("EXTENSION_NOT_FOUND", `plugin ${pluginId} not found`);
        let pluginDir = path81.dirname(plugin.installDir);
        removeManagedDir(path81.basename(pluginDir) === plugin.id ? pluginDir : plugin.installDir, this.dataDir);
      }
      /** The managed copy of a plugin, or null when the record does not point into the data dir. */
      managedDirs(plugin) {
        return isInside2(plugin.installDir, this.dataDir) ? { filesDir: path81.join(plugin.installDir, "files"), engineDir: path81.join(plugin.installDir, "engine") } : null;
      }
      /**
       * Engine entries for a session: skill / agent files and enabled hooks of enabled plugins in user,
       * project and machine scope. Paths always point into the managed copy; plugin MCP servers are
       * not included (see mcpCandidates). This is the data for RunnerSpec.plugins (pending R-PL2).
       */
      engineEntries(accountId, projectId) {
        let out2 = [];
        for (let plugin of this.store.list(accountId, projectId)) {
          if (!plugin.enabled) continue;
          let dirs = this.managedDirs(plugin);
          if (!dirs) {
            this.log("plugins:skip-unmanaged", { pluginId: plugin.id });
            continue;
          }
          let skillFilePaths = [], agentFilePaths = [], hookCommands = [], skillsRoot = path81.join(dirs.engineDir, "skills"), agentsRoot = path81.join(dirs.engineDir, "agents");
          for (let c10 of plugin.components)
            if (c10.supported)
              if (c10.kind === "skill" && isValidComponentName(c10.name)) {
                let fp2 = path81.join(skillsRoot, c10.name, "SKILL.md");
                managedFile(fp2, skillsRoot) && skillFilePaths.push(fp2);
              } else if (c10.kind === "agent" && isValidComponentName(c10.name)) {
                let fp2 = path81.join(agentsRoot, `${c10.name}.md`);
                managedFile(fp2, agentsRoot) && agentFilePaths.push(fp2);
              } else c10.kind === "hook" && plugin.enabledHookIds.includes(c10.id) && hookCommands.push({
                id: c10.id,
                event: c10.event,
                ...c10.matcher ? { matcher: c10.matcher } : {},
                command: c10.command,
                ...c10.timeoutSec ? { timeoutSec: c10.timeoutSec } : {},
                pluginRoot: dirs.filesDir
              });
          out2.push({
            pluginId: plugin.id,
            name: plugin.name,
            version: plugin.version,
            contentHash: plugin.contentHash,
            sdkPluginDir: dirs.engineDir,
            skillFilePaths,
            agentFilePaths,
            hookCommands
          });
        }
        return out2;
      }
      /** MCP servers a plugin declares, as masked candidates for the W4-MCP approval card. */
      mcpCandidates(accountId, pluginId) {
        let plugin = this.store.get(accountId, pluginId);
        if (!plugin) throw new WorkbenchError("EXTENSION_NOT_FOUND", `plugin ${pluginId} not found`);
        let dirs = this.managedDirs(plugin);
        return dirs ? pluginMcpCandidates(plugin, this.store.manifest(accountId, pluginId)?.mcpServers, dirs.filesDir) : [];
      }
      /**
       * Server-side W4-MCP input for one approved candidate (disabled; pass to McpManager.add).
       * Never send this object to a client: it carries plain env / header values.
       */
      mcpCandidateInput(accountId, pluginId, serverName, name40) {
        let plugin = this.store.get(accountId, pluginId);
        if (!plugin) throw new WorkbenchError("EXTENSION_NOT_FOUND", `plugin ${pluginId} not found`);
        let dirs = this.managedDirs(plugin), input2 = dirs ? pluginMcpCandidateInput(plugin, this.store.manifest(accountId, pluginId)?.mcpServers, dirs.filesDir, serverName, name40) : null;
        if (!input2) throw new WorkbenchError("EXTENSION_NOT_FOUND", `MCP server ${serverName} not importable from plugin ${pluginId}`, { hint: "plugin_mcp_not_importable" });
        return input2;
      }
      /** Dispatch a plugin command (C4 placeholder). */
      dispatch(accountId, cmd) {
        try {
          if (cmd.type === "plugin.install") {
            if (typeof cmd.expectedContentHash != "string" || !/^[0-9a-f]{64}$/.test(cmd.expectedContentHash))
              throw new WorkbenchError("INVALID_COMMAND", "expectedContentHash from the preview is required", { hint: "plugin_preview_required" });
            let plugin = this.install(accountId, cmd.source, cmd.version, cmd.scope, cmd.projectId ?? null, cmd.expectedContentHash);
            return { type: cmd.type, commandId: cmd.commandId, ok: !0, plugin };
          }
          if (cmd.type === "plugin.set_enabled") {
            let plugin = this.setEnabled(accountId, cmd.pluginId, cmd.enabled);
            return { type: cmd.type, commandId: cmd.commandId, ok: !0, plugin };
          }
          if (cmd.type === "plugin.uninstall")
            return this.uninstall(accountId, cmd.pluginId), { type: cmd.type, commandId: cmd.commandId, ok: !0 };
          if (cmd.type === "plugin.set_hook_enabled") {
            let plugin = this.setHookEnabled(accountId, cmd.pluginId, cmd.hookId, cmd.enabled);
            return { type: cmd.type, commandId: cmd.commandId, ok: !0, plugin };
          }
          throw new WorkbenchError("INVALID_COMMAND", "unknown plugin command type");
        } catch (err) {
          let e10 = err instanceof WorkbenchError ? err : new WorkbenchError("INTERNAL", String(err));
          return { type: cmd.type, commandId: cmd.commandId, ok: !1, error: { code: e10.code, message: e10.message, hint: e10.hint } };
        }
      }
    };

export { PluginsManager, lstatOrNull3, managedFile };
