// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isAccountId, newUuid } from "../contracts/common";
import { derivePurposeKey, envSecretKeyProvider, openSecret, sealSecret } from "../credentials/crypto";
import { WorkbenchError } from "../errors";
import { validateConnectionForm, validateRemoteFolder } from "./connection-form";
import { initSshSchema } from "./schema";

function toConnection(r) {
  return {
    id: r.id,
    accountId: r.account_id,
    name: r.name,
    sshHost: r.ssh_host,
    port: r.port,
    identityFile: r.identity_file,
    worktreeFolder: r.worktree_folder,
    maxSessionsOne: r.max_sessions_one === 1,
    createdAt: r.created_at,
    updatedAt: r.updated_at
  };
}
function toEnvironment(r) {
  return {
    id: r.id,
    accountId: r.account_id,
    connectionId: r.connection_id,
    name: r.name,
    remoteFolder: r.remote_folder,
    folderTrusted: r.folder_trusted === 1,
    createdAt: r.created_at,
    updatedAt: r.updated_at
  };
}
function assertAccount2(accountId) {
  if (!isAccountId(accountId)) throw new WorkbenchError("INVALID_COMMAND", "invalid account id");
}
let SshFormInvalid, SECRET_PURPOSE, SshStore;





    SshFormInvalid = class extends WorkbenchError {
      constructor(errors) {
        super("INVALID_COMMAND", "invalid ssh connection form", { hint: "ssh_form_invalid", detail: errors.map((e10) => `${e10.field}:${e10.code}`).join(",") });
        this.errors = errors;
      }
      errors;
    };
    SECRET_PURPOSE = "ssh-password", SshStore = class {
      constructor(db3, opts = {}) {
        this.db = db3;
        initSshSchema(db3), this.secretKey = opts.secretKey ?? envSecretKeyProvider(), this.now = opts.now ?? (() => /* @__PURE__ */ new Date()), this.savedPasswordsAllowed = opts.savedPasswordsAllowed ?? (() => !0);
      }
      db;
      secretKey;
      now;
      savedPasswordsAllowed;
      // ── connections ──────────────────────────────────────────────────────────
      listConnections(accountId) {
        return assertAccount2(accountId), this.db.prepare("SELECT * FROM workbench_ssh_connections WHERE account_id = ? ORDER BY created_at, id").all(accountId).map(toConnection);
      }
      getConnection(accountId, id) {
        assertAccount2(accountId);
        let row = this.db.prepare("SELECT * FROM workbench_ssh_connections WHERE account_id = ? AND id = ?").get(accountId, id);
        return row ? toConnection(row) : null;
      }
      /** SSH-01: validate the form and save; an empty name becomes the SSH host value. */
      addConnection(accountId, input2) {
        assertAccount2(accountId);
        let v10 = validateConnectionForm(input2);
        if (!v10.ok) throw new SshFormInvalid(v10.errors);
        let ts2 = this.now().toISOString(), id = newUuid();
        return this.db.prepare(`INSERT INTO workbench_ssh_connections (id, account_id, name, ssh_host, port, identity_file, worktree_folder, max_sessions_one, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`).run(id, accountId, v10.value.name, v10.value.sshHost, v10.value.port, v10.value.identityFile, v10.value.worktreeFolder, ts2, ts2), this.getConnection(accountId, id);
      }
      updateConnection(accountId, id, input2) {
        let current = this.getConnection(accountId, id);
        if (!current) throw new WorkbenchError("INVALID_COMMAND", "unknown ssh connection", { hint: "ssh_connection_not_found" });
        let merged = {
          name: input2.name !== void 0 ? input2.name : current.name,
          sshHost: input2.sshHost !== void 0 ? input2.sshHost : current.sshHost,
          port: input2.port !== void 0 ? input2.port : current.port,
          identityFile: input2.identityFile !== void 0 ? input2.identityFile : current.identityFile,
          worktreeFolder: input2.worktreeFolder !== void 0 ? input2.worktreeFolder : current.worktreeFolder
        }, v10 = validateConnectionForm(merged);
        if (!v10.ok) throw new SshFormInvalid(v10.errors);
        let hostChanged = v10.value.sshHost !== current.sshHost || v10.value.port !== current.port;
        return this.db.prepare(`UPDATE workbench_ssh_connections SET name = ?, ssh_host = ?, port = ?, identity_file = ?, worktree_folder = ?,
      max_sessions_one = CASE WHEN ? THEN 0 ELSE max_sessions_one END, updated_at = ? WHERE account_id = ? AND id = ?`).run(v10.value.name, v10.value.sshHost, v10.value.port, v10.value.identityFile, v10.value.worktreeFolder, hostChanged ? 1 : 0, this.now().toISOString(), accountId, id), hostChanged && this.forgetPasswords(accountId, id), this.getConnection(accountId, id);
      }
      /** Learned from SESSION_LIMIT (SSH-04 / SSH-17: one-session servers get the single 30 s attempt). */
      markMaxSessionsOne(accountId, id, value) {
        assertAccount2(accountId), this.db.prepare("UPDATE workbench_ssh_connections SET max_sessions_one = ?, updated_at = ? WHERE account_id = ? AND id = ?").run(value ? 1 : 0, this.now().toISOString(), accountId, id);
      }
      /**
       * SSH-57: fingerprint of the target key the user trusted for this connection. A later first-time
       * question with a different fingerprint means the name may now point at another machine.
       */
      setTrustedHostKey(accountId, id, fingerprint3) {
        assertAccount2(accountId), this.db.prepare("UPDATE workbench_ssh_connections SET trusted_host_key = ?, updated_at = ? WHERE account_id = ? AND id = ?").run(fingerprint3, this.now().toISOString(), accountId, id);
      }
      trustedHostKey(accountId, id) {
        return assertAccount2(accountId), this.db.prepare("SELECT trusted_host_key FROM workbench_ssh_connections WHERE account_id = ? AND id = ?").get(accountId, id)?.trusted_host_key ?? null;
      }
      /** Removes the connection, its environments and remembered passwords. Sessions keep their history. */
      deleteConnection(accountId, id) {
        return assertAccount2(accountId), this.db.transaction(() => (this.db.prepare("DELETE FROM workbench_ssh_environments WHERE account_id = ? AND connection_id = ?").run(accountId, id), this.db.prepare("DELETE FROM workbench_ssh_secrets WHERE account_id = ? AND connection_id = ?").run(accountId, id), this.db.prepare("DELETE FROM workbench_ssh_connections WHERE account_id = ? AND id = ?").run(accountId, id).changes > 0))();
      }
      // ── environments ─────────────────────────────────────────────────────────
      listEnvironments(accountId, connectionId) {
        return assertAccount2(accountId), (connectionId ? this.db.prepare("SELECT * FROM workbench_ssh_environments WHERE account_id = ? AND connection_id = ? ORDER BY created_at, id").all(accountId, connectionId) : this.db.prepare("SELECT * FROM workbench_ssh_environments WHERE account_id = ? ORDER BY created_at, id").all(accountId)).map(toEnvironment);
      }
      getEnvironment(accountId, id) {
        assertAccount2(accountId);
        let row = this.db.prepare("SELECT * FROM workbench_ssh_environments WHERE account_id = ? AND id = ?").get(accountId, id);
        return row ? toEnvironment(row) : null;
      }
      /**
       * SSH-01 / SSH-57: machine + folder become a saved environment once the folder exists remotely
       * (checked by the caller) and the user confirmed they trust it.
       */
      addEnvironment(accountId, input2) {
        let conn = this.getConnection(accountId, input2.connectionId);
        if (!conn) throw new WorkbenchError("INVALID_COMMAND", "unknown ssh connection", { hint: "ssh_connection_not_found" });
        let folder = input2.remoteFolder.trim();
        if (!validateRemoteFolder(folder)) throw new WorkbenchError("INVALID_COMMAND", "invalid remote folder", { hint: "ssh_folder_invalid" });
        if (!input2.folderTrusted) throw new WorkbenchError("INVALID_COMMAND", "the folder must be trusted first", { hint: "ssh_folder_not_trusted" });
        let name40 = (input2.name ?? "").trim() || `${conn.name}: ${folder}`;
        if (name40.length > 200 || /[\u0000-\u001f]/.test(name40)) throw new WorkbenchError("INVALID_COMMAND", "invalid environment name", { hint: "ssh_name_invalid" });
        let ts2 = this.now().toISOString(), id = newUuid();
        return this.db.prepare(`INSERT INTO workbench_ssh_environments (id, account_id, connection_id, name, remote_folder, folder_trusted, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 1, ?, ?)`).run(id, accountId, conn.id, name40, folder, ts2, ts2), this.getEnvironment(accountId, id);
      }
      deleteEnvironment(accountId, id) {
        return assertAccount2(accountId), this.db.prepare("DELETE FROM workbench_ssh_environments WHERE account_id = ? AND id = ?").run(accountId, id).changes > 0;
      }
      // ── remembered passwords (SSH-68) ───────────────────────────────────────────
      aad(accountId, connectionId, login) {
        return `${accountId}|ssh-password|${connectionId}|${login}`;
      }
      /** Save a password the user chose to remember. `login` = `user@host` exactly as ssh asked for it. */
      rememberPassword(accountId, connectionId, login, password, opts) {
        if (assertAccount2(accountId), !opts.userOptedIn) return "not_opted_in";
        if (!opts.policyAllows || !this.savedPasswordsAllowed(accountId)) return "policy_denied";
        let master = this.secretKey();
        if (!master) return "secret_store_unavailable";
        if (!this.getConnection(accountId, connectionId)) return "not_opted_in";
        let sealed = sealSecret(password, derivePurposeKey(master, SECRET_PURPOSE), this.aad(accountId, connectionId, login)), ts2 = this.now().toISOString();
        return this.db.prepare(`INSERT INTO workbench_ssh_secrets (id, account_id, connection_id, kind, login, sealed, needs_reconsent, created_at, updated_at)
      VALUES (?, ?, ?, 'password', ?, ?, 0, ?, ?)
      ON CONFLICT (account_id, connection_id, login) DO UPDATE SET sealed = excluded.sealed, needs_reconsent = 0, updated_at = excluded.updated_at`).run(newUuid(), accountId, connectionId, login, sealed, ts2, ts2), "saved";
      }
      /**
       * The remembered password for exactly this `user@host`, or null.
       * POLICY-04 (S-29): null while policy forbids remembered passwords, and every saved password of
       * the account is marked so that, after the policy is lifted, it is used again only once the user
       * typed it and ticked "remember" again (the encrypted rows themselves are kept).
       */
      recallPassword(accountId, connectionId, login) {
        if (assertAccount2(accountId), !this.savedPasswordsAllowed(accountId))
          return this.requireReconsent(accountId), null;
        let master = this.secretKey();
        if (!master) return null;
        let row = this.db.prepare("SELECT sealed, needs_reconsent FROM workbench_ssh_secrets WHERE account_id = ? AND connection_id = ? AND login = ? AND kind = 'password'").get(accountId, connectionId, login);
        return !row || row.needs_reconsent === 1 ? null : openSecret(row.sealed, derivePurposeKey(master, SECRET_PURPOSE), this.aad(accountId, connectionId, login));
      }
      /**
       * POLICY-04: saved passwords of the account need the user's consent again before use. Called by
       * recallPassword() / the service while the policy is on, and by INTEG when the policy changes.
       */
      requireReconsent(accountId) {
        return assertAccount2(accountId), this.db.prepare("UPDATE workbench_ssh_secrets SET needs_reconsent = 1 WHERE account_id = ? AND needs_reconsent = 0").run(accountId).changes;
      }
      forgetPasswords(accountId, connectionId) {
        return assertAccount2(accountId), this.db.prepare("DELETE FROM workbench_ssh_secrets WHERE account_id = ? AND connection_id = ?").run(accountId, connectionId).changes;
      }
      hasRememberedPassword(accountId, connectionId) {
        return assertAccount2(accountId), !!this.db.prepare("SELECT 1 FROM workbench_ssh_secrets WHERE account_id = ? AND connection_id = ?").get(accountId, connectionId);
      }
    };

export { SECRET_PURPOSE, SshFormInvalid, SshStore, assertAccount2, toConnection, toEnvironment };
