// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { normalizeWorkspacePath } from "../../contracts/workspace";
import { WorkbenchError } from "../../errors";

let REMOTE_READ_ONLY_HINT, RemoteWorkspace;


    REMOTE_READ_ONLY_HINT = "ssh_remote_read_only", RemoteWorkspace = class {
      /**
       * `allowedFolders`: the managed `sshFolderAllowlist` (W6-FOLLOWUPS), sent with every operation so the
       * helper checks the root's real path as well; null / absent = unrestricted.
       */
      constructor(o) {
        this.o = o;
        this.root = `ssh://${o.host}${o.folder.startsWith("/") ? "" : "/"}${o.folder}`;
      }
      o;
      kind = "remote";
      root;
      readOnly = !0;
      get policy() {
        return this.o.allowedFolders ? { allowedFolders: this.o.allowedFolders } : {};
      }
      async list(dir, opts = {}) {
        return await this.o.call("fs.list", [this.o.folder, normalizeWorkspacePath(dir), { recursive: opts.recursive, limit: opts.limit, ...this.policy }]);
      }
      async read(path107, opts = {}) {
        return await this.o.call("fs.read", [this.o.folder, normalizeWorkspacePath(path107), { ...opts, ...this.policy }]);
      }
      async stat(path107) {
        let policy = this.policy;
        return await this.o.call("fs.stat", policy.allowedFolders ? [this.o.folder, normalizeWorkspacePath(path107), policy] : [this.o.folder, normalizeWorkspacePath(path107)]);
      }
      async write() {
        throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "files of an SSH session are view-only; ask Claude to edit them", { hint: REMOTE_READ_ONLY_HINT });
      }
      async delete() {
        throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "files of an SSH session are view-only; ask Claude to edit them", { hint: REMOTE_READ_ONLY_HINT });
      }
      /** No live watch over SSH: the file pane refreshes on `workspace.changed` from tool results or on demand. */
      watch(_dir, _onChange) {
        return { close: () => {
        } };
      }
    };

export { REMOTE_READ_ONLY_HINT, RemoteWorkspace };
