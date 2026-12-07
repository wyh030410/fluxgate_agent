// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isPortableSegment, normalizeWorkspacePath } from "../contracts/workspace";
import { WorkbenchError } from "../errors";

import { createHash as createHash23, randomUUID as randomUUID18 } from "node:crypto";
import { promises as fs44, realpathSync as realpathSync3, watch as fsWatch } from "node:fs";
import path59 from "node:path";
function within(root2, target) {
  let relative4 = path59.relative(root2, target);
  return relative4 === "" || !relative4.startsWith(`..${path59.sep}`) && relative4 !== ".." && !path59.isAbsolute(relative4);
}
function ioError(err) {
  return err instanceof WorkbenchError ? err : new WorkbenchError("WORKSPACE_IO_ERROR", "workspace operation failed", { detail: err instanceof Error ? err.message : String(err) });
}
let sha2563, LocalWorkspace;


    sha2563 = (data) => createHash23("sha256").update(data).digest("hex"), LocalWorkspace = class _LocalWorkspace {
      kind = "local";
      root;
      realRoot;
      watchers = /* @__PURE__ */ new Set();
      suppressedFsEvents = /* @__PURE__ */ new Set();
      constructor(root2, realRoot) {
        this.root = root2, this.realRoot = realRoot;
      }
      static async open(root2) {
        let absolute = path59.resolve(root2), realRoot = await fs44.realpath(absolute);
        if (!(await fs44.stat(realRoot)).isDirectory()) throw new WorkbenchError("PROJECT_DIR_INVALID", "workspace root is not a directory");
        return new _LocalWorkspace(absolute, realRoot);
      }
      async resolve(rel, allowMissing = !1) {
        let normalized = normalizeWorkspacePath(rel), absolute = path59.resolve(this.root, ...normalized.split("/").filter(Boolean));
        if (!within(this.root, absolute)) throw new WorkbenchError("WORKSPACE_PATH_OUTSIDE", "path is outside the workspace");
        let cursor2 = absolute, missing = [];
        if (allowMissing)
          for (; ; )
            try {
              await fs44.lstat(cursor2);
              break;
            } catch (err) {
              if (err.code !== "ENOENT") throw ioError(err);
              let parent = path59.dirname(cursor2);
              if (parent === cursor2) throw ioError(err);
              missing.unshift(path59.basename(cursor2)), cursor2 = parent;
            }
        let real2;
        try {
          real2 = await fs44.realpath(cursor2);
        } catch (err) {
          throw ioError(err);
        }
        if (!within(this.realRoot, real2)) throw new WorkbenchError("WORKSPACE_PATH_OUTSIDE", "path resolves outside the workspace");
        let finalPath = allowMissing ? path59.join(real2, ...missing) : real2;
        if (!within(this.realRoot, finalPath)) throw new WorkbenchError("WORKSPACE_PATH_OUTSIDE", "path resolves outside the workspace");
        return { rel: normalized, absolute: finalPath };
      }
      async list(dir, opts = {}) {
        let { rel, absolute } = await this.resolve(dir), limit = typeof opts.limit == "number" && Number.isFinite(opts.limit) ? Math.max(1, Math.min(Math.floor(opts.limit), 1e4)) : 1e3, out2 = [], visit4 = async (folder, relative4) => {
          if (!(out2.length >= limit))
            for (let item of await fs44.readdir(folder, { withFileTypes: !0 })) {
              if (out2.length >= limit) break;
              let itemRel = relative4 ? `${relative4}/${item.name}` : item.name, itemAbs = path59.join(folder, item.name), stat3 = await fs44.lstat(itemAbs), type = item.isSymbolicLink() ? "symlink" : item.isDirectory() ? "dir" : item.isFile() ? "file" : "other";
              if (type !== "symlink")
                try {
                  await this.resolve(itemRel);
                } catch (err) {
                  if (err instanceof WorkbenchError && err.code === "WORKSPACE_PATH_OUTSIDE" && !isPortableSegment(item.name)) continue;
                  throw err;
                }
              out2.push({ path: itemRel, name: item.name, type, size: stat3.size, mtimeMs: stat3.mtimeMs }), opts.recursive && type === "dir" && await visit4(itemAbs, itemRel);
            }
        };
        return await visit4(absolute, rel), out2;
      }
      async read(rel, opts = {}) {
        let target = await this.resolve(rel), encoding = opts.encoding ?? "utf8", max3 = opts.maxBytes !== void 0 && Number.isFinite(opts.maxBytes) ? Math.max(0, Math.floor(opts.maxBytes)) : null, handle = await fs44.open(target.absolute, "r");
        try {
          let st2 = await handle.stat();
          if (max3 === null) {
            let data = await handle.readFile();
            return { content: data.toString(encoding), encoding, size: data.length, mtimeMs: st2.mtimeMs, truncated: !1, sha256: sha2563(data) };
          }
          let head2 = Buffer.alloc(Math.min(max3, st2.size)), hash2 = createHash23("sha256"), size2 = 0, copied = 0;
          for await (let chunk2 of handle.createReadStream({ start: 0, autoClose: !1 })) {
            let bytes = chunk2;
            hash2.update(bytes), copied < head2.length && (copied += bytes.copy(head2, copied, 0, head2.length - copied)), size2 += bytes.length;
          }
          return { content: head2.subarray(0, copied).toString(encoding), encoding, size: size2, mtimeMs: st2.mtimeMs, truncated: size2 > copied, sha256: hash2.digest("hex") };
        } finally {
          await handle.close();
        }
      }
      async write(rel, content, opts = {}) {
        let target = await this.resolve(rel, !0);
        opts.createDirs && await fs44.mkdir(path59.dirname(target.absolute), { recursive: !0 });
        let current = await fs44.readFile(target.absolute).catch((err) => err.code === "ENOENT" ? null : Promise.reject(err));
        if (opts.expectedSha256 !== void 0 && (current ? sha2563(current) : null) !== opts.expectedSha256)
          throw new WorkbenchError("WORKSPACE_IO_ERROR", "workspace file changed since it was read", { hint: "conflict" });
        let data = Buffer.from(content, opts.encoding ?? "utf8"), temp = path59.join(path59.dirname(target.absolute), `.${path59.basename(target.absolute)}.${randomUUID18()}.tmp`);
        try {
          await fs44.writeFile(temp, data, { flag: "wx" }), await fs44.rename(temp, target.absolute);
        } catch (err) {
          throw await fs44.rm(temp, { force: !0 }).catch(() => {
          }), ioError(err);
        }
        let stat3 = await fs44.stat(target.absolute);
        return this.emit({ path: target.rel, type: current ? "modified" : "created" }), this.suppressFsEvent(target.rel), { size: data.length, mtimeMs: stat3.mtimeMs, sha256: sha2563(data) };
      }
      async stat(rel) {
        try {
          let normalized = normalizeWorkspacePath(rel), absolute = path59.resolve(this.root, ...normalized.split("/").filter(Boolean)), parent = path59.posix.dirname(normalized);
          parent !== "." && await this.resolve(parent);
          let st2 = await fs44.lstat(absolute), type = st2.isSymbolicLink() ? "symlink" : st2.isDirectory() ? "dir" : st2.isFile() ? "file" : "other";
          return type !== "symlink" && await this.resolve(normalized), { path: normalized, name: path59.posix.basename(normalized), type, size: st2.size, mtimeMs: st2.mtimeMs };
        } catch (err) {
          if (err.code === "ENOENT") return null;
          throw err;
        }
      }
      async delete(rel, opts = {}) {
        if (!rel) throw new WorkbenchError("WORKSPACE_PATH_OUTSIDE", "workspace root cannot be deleted");
        let normalized = normalizeWorkspacePath(rel), parentRel = path59.posix.dirname(normalized);
        parentRel !== "." && await this.resolve(parentRel);
        let lexical = path59.resolve(this.root, ...normalized.split("/"));
        try {
          (await fs44.lstat(lexical)).isSymbolicLink() || await this.resolve(normalized), await fs44.rm(lexical, { recursive: opts.recursive ?? !1, force: !1 }), this.emit({ path: normalized, type: "deleted" }), this.suppressFsEvent(normalized);
        } catch (err) {
          throw ioError(err);
        }
      }
      watch(dir, onChange, opts = {}) {
        let normalized = normalizeWorkspacePath(dir), absolute = path59.resolve(this.root, ...normalized.split("/").filter(Boolean));
        if (!within(this.root, absolute)) throw new WorkbenchError("WORKSPACE_PATH_OUTSIDE", "path is outside the workspace");
        let real2 = realpathSync3(absolute);
        if (!within(this.realRoot, real2)) throw new WorkbenchError("WORKSPACE_PATH_OUTSIDE", "path resolves outside the workspace");
        let recursive = opts.recursive ?? !1, watcher = fsWatch(absolute, { recursive }, async (event, filename) => {
          if (!filename) return;
          let rel = path59.posix.join(normalized, filename.toString().replace(/\\/g, "/"));
          try {
            if (normalizeWorkspacePath(rel), this.suppressedFsEvents.delete(rel)) return;
            let type = "modified";
            if (event === "rename")
              try {
                await fs44.lstat(path59.resolve(this.root, ...rel.split("/"))), type = "created";
              } catch {
                type = "deleted";
              }
            onChange([{ path: rel, type }]);
          } catch {
          }
        }), entry2 = { dir: normalized, recursive, onChange, fsWatcher: watcher };
        return this.watchers.add(entry2), { close: () => {
          watcher.close(), this.watchers.delete(entry2);
        } };
      }
      emit(change) {
        for (let watcher of this.watchers) {
          let inDir = change.path === watcher.dir || change.path.startsWith(watcher.dir ? `${watcher.dir}/` : ""), direct = watcher.dir ? !change.path.slice(watcher.dir.length + 1).includes("/") : !change.path.includes("/");
          inDir && (watcher.recursive || direct) && watcher.onChange([change]);
        }
      }
      suppressFsEvent(rel) {
        this.suppressedFsEvents.add(rel), setTimeout(() => this.suppressedFsEvents.delete(rel), 1e3).unref();
      }
    };

export { LocalWorkspace, ioError, sha2563, within };
