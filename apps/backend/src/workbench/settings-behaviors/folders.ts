// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { nowIso } from "../contracts/common";
import { childProcessEnv } from "../env";

import { spawn as spawn15 } from "node:child_process";
import fs72 from "node:fs";
import path87 from "node:path";
function folderKey2(p, platform2 = process.platform) {
  let k2 = path87.resolve(p);
  for (platform2 === "win32" && (k2 = k2.replace(/\//g, "\\").toLowerCase()); k2.length > 1 && /[\\/]$/.test(k2) && !/^[a-z]:\\$/i.test(k2); ) k2 = k2.slice(0, -1);
  return k2;
}
let FREQUENT_FOLDERS_MAX, HALF_LIFE_DAYS, systemFolderOpener, FrequentFolders;


    FREQUENT_FOLDERS_MAX = 50, HALF_LIFE_DAYS = 14;
    systemFolderOpener = (folderPath) => {
      let cmd = process.platform === "win32" ? "explorer.exe" : process.platform === "darwin" ? "open" : "xdg-open", child = spawn15(cmd, [folderPath], { detached: !0, stdio: "ignore", windowsHide: !1, env: childProcessEnv() });
      child.on("error", () => {
      }), child.unref();
    }, FrequentFolders = class {
      opts;
      now;
      exists;
      platform;
      constructor(opts) {
        this.opts = opts, this.now = opts.now ?? Date.now, this.exists = opts.exists ?? ((p) => {
          try {
            return fs72.statSync(p).isDirectory();
          } catch {
            return !1;
          }
        }), this.platform = opts.platform ?? process.platform;
      }
      key(p) {
        return folderKey2(p, this.platform);
      }
      list(accountId, opts = {}) {
        let now5 = this.now(), prefs = new Map(this.opts.store.folderPrefs(accountId).map((p) => [p.pathKey, p])), byKey = /* @__PURE__ */ new Map(), projects = this.opts.directory.listProjects(accountId), projectKey = /* @__PURE__ */ new Map();
        for (let p of projects) {
          if (p.noFolder) continue;
          let k2 = this.key(p.rootPath);
          projectKey.set(p.id, k2);
          let e10 = byKey.get(k2);
          if (e10) {
            e10.projectIds.push(p.id), e10.archived &&= !!p.archivedAt;
            continue;
          }
          byKey.set(k2, {
            path: p.rootPath,
            projectIds: [p.id],
            title: p.title || path87.basename(p.rootPath),
            sessions: 0,
            lastUsedAt: p.createdAt,
            score: 0,
            pinned: !1,
            exists: !0,
            archived: !!p.archivedAt
          });
        }
        for (let s of this.opts.directory.listSessions(accountId, { includeArchived: !0 })) {
          let k2 = projectKey.get(s.projectId), e10 = k2 ? byKey.get(k2) : void 0;
          if (!e10) continue;
          let used = [s.updatedAt, s.lastOpenedAt, s.createdAt].filter((t2) => !!t2).map((t2) => Date.parse(t2)).filter(Number.isFinite), last2 = used.length > 0 ? Math.max(...used) : now5;
          e10.sessions++, e10.score += Math.pow(0.5, Math.max(0, now5 - last2) / 864e5 / HALF_LIFE_DAYS), last2 > Date.parse(e10.lastUsedAt) && (e10.lastUsedAt = new Date(last2).toISOString());
        }
        let out2 = [];
        for (let [k2, e10] of byKey) {
          let pref = prefs.get(k2), pinned = !!pref?.pinnedAt, hidden = !!pref?.hiddenAt && Date.parse(e10.lastUsedAt) <= Date.parse(pref.hiddenAt);
          !pinned && !opts.includeHidden && (hidden || e10.archived) || out2.push({ ...e10, score: Math.round(e10.score * 1e3) / 1e3, pinned, pinnedAt: pref?.pinnedAt ?? null, exists: this.exists(e10.path) });
        }
        return out2.sort((a, b) => a.pinned !== b.pinned ? a.pinned ? -1 : 1 : a.pinned && b.pinned ? String(a.pinnedAt).localeCompare(String(b.pinnedAt)) : b.score !== a.score ? b.score - a.score : b.lastUsedAt.localeCompare(a.lastUsedAt)), out2.slice(0, FREQUENT_FOLDERS_MAX).map(({ archived: _a40, pinnedAt: _p2, ...f }) => f);
      }
      known(accountId, folderPath) {
        let k2 = this.key(folderPath);
        return this.list(accountId, { includeHidden: !0 }).find((f) => this.key(f.path) === k2) ?? null;
      }
      /** Pin / unpin a folder of this account's projects. Returns false for an unknown folder. */
      pin(accountId, folderPath, pinned) {
        let f = this.known(accountId, folderPath);
        return f ? (this.opts.store.setFolderPref(accountId, this.key(f.path), f.path, { pinnedAt: pinned ? nowIso() : null, ...pinned ? { hiddenAt: null } : {} }), !0) : !1;
      }
      /** Remove from the list (also unpins). It comes back when a session is used there again. */
      remove(accountId, folderPath) {
        let f = this.known(accountId, folderPath);
        return f ? (this.opts.store.setFolderPref(accountId, this.key(f.path), f.path, { pinnedAt: null, hiddenAt: new Date(Math.max(this.now(), Date.parse(f.lastUsedAt))).toISOString() }), !0) : !1;
      }
      /** "Show folder": only a listed, existing folder; nothing from the request reaches a shell. */
      async reveal(accountId, folderPath) {
        let k2 = this.key(folderPath), f = this.list(accountId).find((x2) => this.key(x2.path) === k2);
        return f ? this.exists(f.path) ? (await (this.opts.opener ?? systemFolderOpener)(f.path), "opened") : "missing" : "unknown";
      }
    };

export { FREQUENT_FOLDERS_MAX, FrequentFolders, HALF_LIFE_DAYS, folderKey2, systemFolderOpener };
