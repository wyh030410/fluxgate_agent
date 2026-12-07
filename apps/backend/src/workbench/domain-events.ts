// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isAccountId, newUuid, nowIso } from "./contracts/common";
import { C5_EVENT_CHECKS, parseDomainEvent } from "./contracts/wave5";
import { redactSecrets } from "./errors";

let DomainEventJournal;



    DomainEventJournal = class {
      constructor(db3) {
        this.db = db3;
        db3.exec(`CREATE TABLE IF NOT EXISTS workbench_domain_events (cursor INTEGER PRIMARY KEY AUTOINCREMENT,
      id TEXT NOT NULL, account_id TEXT NOT NULL, ts TEXT NOT NULL, kind TEXT NOT NULL, payload_json TEXT NOT NULL);
      CREATE INDEX IF NOT EXISTS workbench_domain_events_account ON workbench_domain_events(account_id, cursor)`);
      }
      db;
      append(accountId, kind, payload) {
        if (!isAccountId(accountId)) throw new Error("invalid account");
        let problem = C5_EVENT_CHECKS[kind](payload, "$");
        if (problem) throw new Error(`invalid C5 event: ${problem}`);
        let id = newUuid(), ts2 = nowIso(), validated = parseDomainEvent({ v: 1, cursor: 1, id, accountId, ts: ts2, kind, payload });
        if (!validated.ok) throw new Error(validated.error);
        if (kind === "computer_use.activity") return;
        let safe2 = JSON.stringify(payload, (_key, value) => typeof value == "string" ? redactSecrets(value) : value);
        this.db.prepare("INSERT INTO workbench_domain_events(id,account_id,ts,kind,payload_json) VALUES (?,?,?,?,?)").run(id, accountId, ts2, kind, safe2);
      }
      list(accountId, after2 = 0) {
        if (!isAccountId(accountId) || !Number.isSafeInteger(after2) || after2 < 0) throw new Error("invalid account or cursor");
        return this.db.prepare("SELECT cursor,id,ts,kind,payload_json FROM workbench_domain_events WHERE account_id=? AND cursor>? ORDER BY cursor LIMIT 500").all(accountId, after2).flatMap(({ payload_json, ...row }) => {
          let parsed = parseDomainEvent({ ...row, v: 1, accountId, payload: JSON.parse(payload_json) });
          return parsed.ok ? [parsed.value] : [];
        });
      }
    };

export { DomainEventJournal };
