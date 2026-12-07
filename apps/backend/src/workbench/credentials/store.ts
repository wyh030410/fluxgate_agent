// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid, nowIso } from "../contracts/common";
import { derivePurposeKey, envSecretKeyProvider, openSecret, sealSecret } from "./crypto";
import { initCredentialsSchema } from "./schema";
import { WorkbenchError } from "../errors";

let CredentialStore;




    CredentialStore = class {
      db;
      secretKey;
      constructor(db3, opts = {}) {
        this.db = db3, this.secretKey = opts.secretKey ?? envSecretKeyProvider(), opts.ensureSchema !== !1 && initCredentialsSchema(db3);
      }
      /** Whether secrets can be saved at all (master key present). */
      canSeal() {
        return this.secretKey() !== null;
      }
      keyFor(kind) {
        let master = this.secretKey();
        return master ? derivePurposeKey(master, `secret:${kind}`) : null;
      }
      setSecret(owner, kind, value, meta3 = {}) {
        let key = this.keyFor(kind);
        if (!key) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "secret store unavailable (no master key)", { hint: "secret_store_unavailable" });
        let sealed = sealSecret(value, key, `${owner}|${kind}`), ts2 = nowIso();
        return this.db.prepare(`INSERT INTO workbench_credentials_secrets (id, account_id, kind, sealed, label, verified_at, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (account_id, kind) DO UPDATE SET sealed = excluded.sealed, label = excluded.label,
        verified_at = excluded.verified_at, updated_at = excluded.updated_at`).run(newUuid(), owner, kind, sealed, meta3.label ?? null, meta3.verifiedAt ?? null, ts2, ts2), this.secretMeta(owner, kind);
      }
      /** Plaintext secret, or null when absent / undecryptable (wrong master key, tampered row). */
      getSecret(owner, kind) {
        let row = this.db.prepare("SELECT sealed FROM workbench_credentials_secrets WHERE account_id = ? AND kind = ?").get(owner, kind);
        if (!row) return null;
        let key = this.keyFor(kind);
        return key ? openSecret(String(row.sealed), key, `${owner}|${kind}`) : null;
      }
      secretMeta(owner, kind) {
        let row = this.db.prepare("SELECT account_id, kind, label, verified_at, updated_at FROM workbench_credentials_secrets WHERE account_id = ? AND kind = ?").get(owner, kind);
        return row ? {
          owner: String(row.account_id),
          kind: String(row.kind),
          label: row.label == null ? null : String(row.label),
          verifiedAt: row.verified_at == null ? null : String(row.verified_at),
          updatedAt: String(row.updated_at)
        } : null;
      }
      deleteSecret(owner, kind) {
        return this.db.prepare("DELETE FROM workbench_credentials_secrets WHERE account_id = ? AND kind = ?").run(owner, kind).changes > 0;
      }
      getState(owner, key) {
        let row = this.db.prepare("SELECT value_json FROM workbench_credentials_state WHERE account_id = ? AND key = ?").get(owner, key);
        if (!row) return null;
        try {
          return JSON.parse(String(row.value_json));
        } catch {
          return null;
        }
      }
      setState(owner, key, value) {
        this.db.prepare(`INSERT INTO workbench_credentials_state (id, account_id, key, value_json, updated_at) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT (account_id, key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`).run(newUuid(), owner, key, JSON.stringify(value), nowIso());
      }
      deleteState(owner, key) {
        this.db.prepare("DELETE FROM workbench_credentials_state WHERE account_id = ? AND key = ?").run(owner, key);
      }
    };

export { CredentialStore };
