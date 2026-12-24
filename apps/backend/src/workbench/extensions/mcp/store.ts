// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid, nowIso } from "../../contracts/common";
import { derivePurposeKey, envSecretKeyProvider, openSecret, sealSecret } from "../../credentials/crypto";
import { WorkbenchError } from "../../errors";
import { initMcpSchema } from "./schema";

function parseJson7(raw2, fallback) {
  if (typeof raw2 != "string" || !raw2) return fallback;
  try {
    return JSON.parse(raw2);
  } catch {
    return fallback;
  }
}
let SECRET_PURPOSE2, McpStore;




    SECRET_PURPOSE2 = "mcp-server-secret";
    McpStore = class {
      db;
      secretKey;
      constructor(db3, opts = {}) {
        this.db = db3, this.secretKey = opts.secretKey ?? envSecretKeyProvider(), opts.ensureSchema !== !1 && initMcpSchema(db3);
      }
      /** Whether secret values can be saved (desktop master key present). */
      canSeal() {
        return this.secretKey() !== null;
      }
      key() {
        let master = this.secretKey();
        return master ? derivePurposeKey(master, SECRET_PURPOSE2) : null;
      }
      seal(serverId, values2, keep) {
        let out2 = { ...keep };
        if (values2.size === 0) return out2;
        let key = this.key();
        if (!key) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "secret store unavailable (no master key)", { hint: "secret_store_unavailable" });
        for (let [slot, value] of values2) out2[slot] = sealSecret(value, key, `mcp|${serverId}|${slot}`);
        return out2;
      }
      fromRow(row) {
        let sealedValues = parseJson7(row.secrets_json, {});
        return {
          id: String(row.id),
          accountId: String(row.account_id),
          scope: row.scope === "project" ? "project" : "user",
          projectId: row.project_id == null ? null : String(row.project_id),
          name: String(row.name),
          transport: String(row.transport),
          config: parseJson7(row.config_json, { command: null, args: [], url: null, env: [], headers: [], toolTimeoutMs: null }),
          sealedSlots: Object.keys(sealedValues),
          sealedValues,
          enabled: Number(row.enabled) === 1,
          source: String(row.source),
          sourceRef: row.source_ref == null ? null : String(row.source_ref),
          install: parseJson7(row.install_json, null),
          lastTest: parseJson7(row.last_test_json, null),
          createdAt: String(row.created_at),
          updatedAt: String(row.updated_at)
        };
      }
      /** Name already used in this scope (same project for project scope). */
      nameTaken(accountId, scope, projectId, name40, exceptId) {
        let row = this.db.prepare("SELECT id FROM workbench_mcp_servers WHERE account_id = ? AND scope = ? AND IFNULL(project_id, '') = ? AND name = ? COLLATE NOCASE").get(accountId, scope, projectId ?? "", name40);
        return !!(row && String(row.id) !== exceptId);
      }
      insert(input2, secrets = /* @__PURE__ */ new Map()) {
        let id = newUuid(), ts2 = nowIso(), sealed = this.seal(id, secrets, {});
        try {
          this.db.prepare(`INSERT INTO workbench_mcp_servers (id, account_id, scope, project_id, name, transport, config_json, secrets_json, enabled, source, source_ref, install_json, last_test_json, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?)`).run(
            id,
            input2.accountId,
            input2.scope,
            input2.projectId,
            input2.name,
            input2.transport,
            JSON.stringify(input2.config),
            JSON.stringify(sealed),
            input2.enabled ? 1 : 0,
            input2.source,
            input2.sourceRef ?? null,
            ts2,
            ts2
          );
        } catch (err) {
          throw /UNIQUE/i.test(String(err?.message)) ? new WorkbenchError("INVALID_COMMAND", "server name already used", { hint: "mcp_name_taken", detail: JSON.stringify([{ field: "name", reason: "duplicate" }]) }) : err;
        }
        return this.get(input2.accountId, id);
      }
      /** Replace the definition; secret slots not in `keep` and not re-set are dropped. Install / test results are cleared when the definition changes. */
      replace(accountId, id, patch, secrets, keep) {
        let current = this.get(accountId, id);
        if (!current) throw new WorkbenchError("INVALID_COMMAND", "MCP server not found", { hint: "mcp_server_not_found" });
        let kept = {};
        for (let slot of keep) current.sealedValues[slot] && (kept[slot] = current.sealedValues[slot]);
        let sealed = this.seal(id, secrets, kept);
        try {
          this.db.prepare(`UPDATE workbench_mcp_servers SET name = ?, transport = ?, scope = ?, project_id = ?, config_json = ?, secrets_json = ?, enabled = ?,
          install_json = CASE WHEN ? THEN NULL ELSE install_json END, last_test_json = NULL, updated_at = ? WHERE account_id = ? AND id = ?`).run(
            patch.name,
            patch.transport,
            patch.scope,
            patch.projectId,
            JSON.stringify(patch.config),
            JSON.stringify(sealed),
            patch.enabled ? 1 : 0,
            patch.clearInstall ? 1 : 0,
            nowIso(),
            accountId,
            id
          );
        } catch (err) {
          throw /UNIQUE/i.test(String(err?.message)) ? new WorkbenchError("INVALID_COMMAND", "server name already used", { hint: "mcp_name_taken", detail: JSON.stringify([{ field: "name", reason: "duplicate" }]) }) : err;
        }
        return this.get(accountId, id);
      }
      get(accountId, id) {
        let row = this.db.prepare("SELECT * FROM workbench_mcp_servers WHERE account_id = ? AND id = ?").get(accountId, id);
        return row ? this.fromRow(row) : null;
      }
      /**
       * Servers of an account. `projectId` undefined = all; null = user scope only; a string = user
       * scope + that project's servers.
       */
      list(accountId, projectId) {
        return (projectId === void 0 ? this.db.prepare("SELECT * FROM workbench_mcp_servers WHERE account_id = ? ORDER BY scope, name COLLATE NOCASE").all(accountId) : projectId === null ? this.db.prepare("SELECT * FROM workbench_mcp_servers WHERE account_id = ? AND scope = 'user' ORDER BY name COLLATE NOCASE").all(accountId) : this.db.prepare("SELECT * FROM workbench_mcp_servers WHERE account_id = ? AND (scope = 'user' OR (scope = 'project' AND project_id = ?)) ORDER BY scope, name COLLATE NOCASE").all(accountId, projectId)).map((r) => this.fromRow(r));
      }
      remove(accountId, id) {
        return this.db.prepare("DELETE FROM workbench_mcp_servers WHERE account_id = ? AND id = ?").run(accountId, id).changes > 0;
      }
      setEnabled(accountId, id, enabled) {
        this.db.prepare("UPDATE workbench_mcp_servers SET enabled = ?, updated_at = ? WHERE account_id = ? AND id = ?").run(enabled ? 1 : 0, nowIso(), accountId, id);
      }
      setLastTest(accountId, id, result2) {
        this.db.prepare("UPDATE workbench_mcp_servers SET last_test_json = ? WHERE account_id = ? AND id = ?").run(result2 ? JSON.stringify(result2) : null, accountId, id);
      }
      setInstall(accountId, id, install) {
        this.db.prepare("UPDATE workbench_mcp_servers SET install_json = ?, last_test_json = NULL, updated_at = ? WHERE account_id = ? AND id = ?").run(install ? JSON.stringify(install) : null, nowIso(), accountId, id);
      }
      setSourceRef(accountId, id, ref) {
        this.db.prepare("UPDATE workbench_mcp_servers SET source_ref = ? WHERE account_id = ? AND id = ?").run(ref, accountId, id);
      }
      /**
       * Decrypted secrets of ONE server (only for starting / testing that server). `missing` lists
       * slots that cannot be opened (no master key, other machine, tampered row).
       */
      secrets(server2) {
        let values2 = /* @__PURE__ */ new Map(), missing = [], key = server2.sealedSlots.length > 0 ? this.key() : null;
        for (let slot of server2.sealedSlots) {
          let v10 = key ? openSecret(server2.sealedValues[slot], key, `mcp|${server2.id}|${slot}`) : null;
          v10 === null ? missing.push(slot) : values2.set(slot, v10);
        }
        for (let kind of ["env", "headers"])
          for (let p of server2.config[kind]) p.secret && !server2.sealedValues[`${kind}:${p.key}`] && missing.push(`${kind}:${p.key}`);
        return { values: values2, missing };
      }
      // --------------------------------------------------------------------------------- project decisions
      decision(accountId, projectId, name40) {
        let row = this.db.prepare("SELECT fingerprint, decision, decided_at, allowed_variables, parts_json FROM workbench_mcp_project_decisions WHERE account_id = ? AND project_id = ? AND name = ?").get(accountId, projectId, name40);
        if (!row) return null;
        let allowed = parseJson7(row.allowed_variables, []);
        return {
          fingerprint: String(row.fingerprint),
          decision: row.decision === "approve" ? "approve" : "reject",
          decidedAt: String(row.decided_at),
          parts: parseJson7(row.parts_json, null),
          allowedVariables: Array.isArray(allowed) ? allowed.filter((v10) => typeof v10 == "string") : []
        };
      }
      /** `allowedVariables`: the `${VAR}` names the user allowed for this entry (S-59), [] on reject. */
      setDecision(accountId, projectId, name40, fingerprint3, decision, allowedVariables = [], parts = null) {
        this.db.prepare(`INSERT INTO workbench_mcp_project_decisions (id, account_id, project_id, name, fingerprint, decision, decided_at, allowed_variables, parts_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (account_id, project_id, name) DO UPDATE SET fingerprint = excluded.fingerprint, decision = excluded.decision, decided_at = excluded.decided_at, allowed_variables = excluded.allowed_variables, parts_json = excluded.parts_json`).run(newUuid(), accountId, projectId, name40, fingerprint3, decision, nowIso(), JSON.stringify(decision === "approve" ? [...allowedVariables] : []), parts && JSON.stringify(parts));
      }
      /** When the user allowed this very .mcp.json entry; null = never. */
      approvedAt(accountId, projectId, fingerprint3) {
        return this.db.prepare("SELECT MAX(decided_at) AS at FROM workbench_mcp_project_decisions WHERE account_id = ? AND project_id = ? AND fingerprint = ? AND decision = 'approve'").get(accountId, projectId, fingerprint3)?.at ?? null;
      }
    };

export { McpStore, SECRET_PURPOSE2, parseJson7 };
