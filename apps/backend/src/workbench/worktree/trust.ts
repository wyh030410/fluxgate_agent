// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid, nowIso } from "../contracts/common";

import { createHash as createHash31 } from "node:crypto";
import fs76 from "node:fs";
import path93 from "node:path";
function riskyConfigKey(key, value) {
  let k2 = key.toLowerCase();
  if (/^core\.(fsmonitor|hookspath|sshcommand|pager|editor|askpass|gitproxy|attributesfile)$/.test(k2))
    return !(k2 === "core.fsmonitor" && /^(false|true|0|1|no|yes|off|on)$/i.test(value.trim()));
  if (/^filter\..+\.(smudge|clean|process)$/.test(k2)) {
    let stock = LFS_STOCK[k2];
    return !(stock && stock.includes(value.trim()));
  }
  return !!(k2 === "diff.external" || /^diff\..+\.(textconv|command)$/.test(k2) || /^merge\..+\.driver$/.test(k2) || k2 === "include.path" || /^includeif\..+\.path$/.test(k2) || /^credential\..*helper$/.test(k2) || k2 === "credential.helper" || /^(uploadpack\.packobjectshook|sequence\.editor|gpg\.program|gpg\..+\.program|ssh\.variant)$/.test(k2));
}
function parseConfigListZ(out2) {
  let parts = out2.split("\0"), entries = [];
  for (let i = 0; i + 1 < parts.length; i += 2) {
    let origin = parts[i], kv2 = parts[i + 1];
    if (!origin) continue;
    let nl2 = kv2.indexOf(`
`), key = nl2 < 0 ? kv2 : kv2.slice(0, nl2), value = nl2 < 0 ? "" : kv2.slice(nl2 + 1);
    key && entries.push({ origin: origin.replace(/^file:/, ""), key, value });
  }
  return entries;
}
function riskyAttributes(text9, source) {
  let found = /* @__PURE__ */ new Map();
  for (let raw2 of text9.split(/\r?\n/)) {
    let line = raw2.trim();
    if (!(!line || line.startsWith("#")))
      for (let m of line.matchAll(/(?:^|\s)(filter|merge)=([^\s]+)/g)) {
        let attr2 = m[1], name40 = m[2];
        if (name40 === "lfs" || attr2 === "merge" && BUILTIN_MERGE.has(name40)) continue;
        let key = `${attr2}=${name40}`;
        found.has(key) || found.set(key, { kind: "attributes", key, value: line.slice(0, VALUE_MAX), source });
      }
  }
  return [...found.values()];
}
function trustFingerprint(findings) {
  if (findings.length === 0) return null;
  let items = findings.map((f) => f.kind === "config" ? `config\0${f.key}\0${f.value ?? ""}\0${f.source}` : `attributes\0${f.key}\0${f.source}`).sort();
  return createHash31("sha256").update(items.join(`
`)).digest("hex");
}
function readSmall(file4, max3 = 256 * 1024) {
  try {
    let st2 = fs76.statSync(file4);
    if (!st2.isFile()) return null;
    let fd2 = fs76.openSync(file4, "r");
    try {
      let buf = Buffer.alloc(Math.min(st2.size, max3)), n = fs76.readSync(fd2, buf, 0, buf.length, 0);
      return buf.subarray(0, n).toString("utf8");
    } finally {
      fs76.closeSync(fd2);
    }
  } catch {
    return null;
  }
}
function statSig(file4) {
  try {
    let st2 = fs76.statSync(file4);
    return `${st2.size}:${st2.mtimeMs}:${st2.ino}`;
  } catch {
    return "-";
  }
}
let REPO_TRUST_TABLE, DDL, VALUE_MAX, LFS_STOCK, BUILTIN_MERGE, RepoTrustService;

    REPO_TRUST_TABLE = "workbench_worktree_repo_trust", DDL = [
      `CREATE TABLE IF NOT EXISTS ${REPO_TRUST_TABLE} (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    repo_key TEXT NOT NULL,
    fingerprint TEXT NOT NULL,
    trusted_at TEXT NOT NULL,
    UNIQUE (account_id, repo_key)
  )`
    ], VALUE_MAX = 300, LFS_STOCK = {
      "filter.lfs.smudge": ["git-lfs smudge -- %f", "git-lfs smudge --skip -- %f"],
      "filter.lfs.clean": ["git-lfs clean -- %f"],
      "filter.lfs.process": ["git-lfs filter-process", "git-lfs filter-process --skip"]
    }, BUILTIN_MERGE = /* @__PURE__ */ new Set(["text", "binary", "union"]);
    RepoTrustService = class {
      db;
      git;
      platform;
      clock;
      locationTtlMs;
      locations = /* @__PURE__ */ new Map();
      scans = /* @__PURE__ */ new Map();
      constructor(opts) {
        this.db = opts.db, this.git = opts.git, this.platform = opts.platform ?? process.platform, this.clock = opts.clock ?? Date.now, this.locationTtlMs = opts.locationTtlMs ?? 6e4;
        for (let ddl of DDL) this.db.exec(ddl);
      }
      key(p) {
        let r = path93.resolve(p);
        return this.platform === "win32" ? r.toLowerCase() : r;
      }
      canonical(p) {
        try {
          return fs76.realpathSync.native(p);
        } catch {
          return path93.resolve(p);
        }
      }
      /** Git common dir + top level of a folder (read-only `rev-parse`), or null outside a repository. */
      async locate(cwd) {
        let k2 = this.key(cwd), hit = this.locations.get(k2);
        if (hit && this.clock() - hit.at < this.locationTtlMs && fs76.existsSync(hit.commonDir)) return hit;
        let out2;
        try {
          out2 = (await this.git.run(["rev-parse", "--path-format=absolute", "--git-common-dir", "--show-toplevel"], { cwd, timeoutMs: 2e4 })).stdout;
        } catch {
          return this.locations.delete(k2), null;
        }
        let [commonDir, top] = out2.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
        if (!commonDir || !top) return null;
        let loc = { at: this.clock(), commonDir: this.canonical(commonDir), top: this.canonical(top) };
        return this.locations.set(k2, loc), loc;
      }
      /** Scan a folder inside a repository (cached while the scanned files are unchanged). */
      async scan(cwd) {
        let loc = await this.locate(cwd);
        if (!loc) return { isRepo: !1, commonDir: null, findings: [], fingerprint: null };
        let attributesFile = path93.join(loc.top, ".gitattributes"), infoAttributes = path93.join(loc.commonDir, "info", "attributes"), configFile = path93.join(loc.commonDir, "config"), cacheKey2 = `${this.key(loc.commonDir)}\0${this.key(loc.top)}`, cached3 = this.scans.get(cacheKey2), baseSig = [configFile, path93.join(loc.commonDir, "config.worktree"), attributesFile, infoAttributes].map(statSig).join("|");
        if (cached3 && cached3.signature.startsWith(baseSig + "|")) {
          let extra = cached3.signature.slice(baseSig.length + 1);
          if ((extra ? extra.split(`
`).map((e10) => e10.split("	")[0]).map((f) => `${f}	${statSig(f)}`).join(`
`) : "") === extra) return cached3.scan;
        }
        let findings = [], included = /* @__PURE__ */ new Set(), collect = (out2) => {
          for (let e10 of parseConfigListZ(out2)) {
            let originAbs = path93.resolve(loc.top, e10.origin);
            if (this.key(originAbs) !== this.key(configFile) && included.add(originAbs), !riskyConfigKey(e10.key, e10.value)) continue;
            let source = this.key(originAbs) === this.key(configFile) ? ".git/config" : e10.origin;
            findings.push({ kind: "config", key: e10.key, value: e10.value.slice(0, VALUE_MAX), source });
          }
        }, local = "";
        try {
          local = (await this.git.run(["config", "--local", "--includes", "--show-origin", "--list", "-z"], { cwd: loc.top, okCodes: [1], timeoutMs: 2e4 })).stdout;
        } catch (err) {
          findings.push({ kind: "config", key: "config.unreadable", value: String(err.message ?? err).slice(0, VALUE_MAX), source: ".git/config" });
        }
        if (collect(local), /(^|\0)file:[^\0]*\0extensions\.worktreeconfig\n(true|1|yes|on)\0/i.test(local))
          try {
            collect((await this.git.run(["config", "--worktree", "--includes", "--show-origin", "--list", "-z"], { cwd, okCodes: [1], timeoutMs: 2e4 })).stdout);
          } catch {
          }
        for (let [file4, source] of [[attributesFile, ".gitattributes"], [infoAttributes, "info/attributes"]]) {
          let text9 = readSmall(file4);
          text9 !== null && findings.push(...riskyAttributes(text9, source));
        }
        findings.sort((a, b) => (a.kind + a.key + a.source).localeCompare(b.kind + b.key + b.source));
        let scan = { isRepo: !0, commonDir: loc.commonDir, findings, fingerprint: trustFingerprint(findings) }, extraSig = [...included].sort().map((f) => `${f}	${statSig(f)}`).join(`
`);
        return this.scans.set(cacheKey2, { signature: `${baseSig}|${extraSig}`, scan, at: this.clock() }), scan;
      }
      record(accountId, commonDir) {
        return this.db.prepare(`SELECT fingerprint, trusted_at AS trustedAt FROM ${REPO_TRUST_TABLE} WHERE account_id = ? AND repo_key = ?`).get(accountId, this.key(commonDir)) ?? null;
      }
      /** Whether backend git may run filter-capable commands in this folder for this account. */
      async isTrusted(accountId, cwd) {
        let scan = await this.scan(cwd);
        if (!scan.isRepo || scan.fingerprint === null) return !0;
        let rec = this.record(accountId, scan.commonDir);
        return rec !== null && rec.fingerprint === scan.fingerprint;
      }
      async view(accountId, projectId, projectRoot2) {
        let scan = await this.scan(projectRoot2), rec = scan.commonDir ? this.record(accountId, scan.commonDir) : null, required2 = scan.fingerprint !== null, confirmed = required2 && rec !== null && rec.fingerprint === scan.fingerprint;
        return {
          projectId,
          isRepo: scan.isRepo,
          required: required2,
          trusted: !required2 || confirmed,
          fingerprint: scan.fingerprint,
          trustedAt: confirmed ? rec.trustedAt : null,
          findings: scan.findings
        };
      }
      /**
       * Record the user's confirmation for the current findings. `fingerprint` (what the card showed)
       * must match the current scan when given. Returns the stored fingerprint (null = nothing needed).
       */
      async trust(accountId, projectRoot2, fingerprint3) {
        let scan = await this.scan(projectRoot2);
        if (fingerprint3 !== void 0 && fingerprint3 !== scan.fingerprint) return { changed: !0 };
        let trustedAt = nowIso();
        return !scan.isRepo || scan.fingerprint === null ? { fingerprint: null, trustedAt } : (this.db.prepare(`INSERT INTO ${REPO_TRUST_TABLE} (id, account_id, repo_key, fingerprint, trusted_at) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT (account_id, repo_key) DO UPDATE SET fingerprint = excluded.fingerprint, trusted_at = excluded.trusted_at`).run(newUuid(), accountId, this.key(scan.commonDir), scan.fingerprint, trustedAt), { fingerprint: scan.fingerprint, trustedAt });
      }
    };

export { BUILTIN_MERGE, DDL, LFS_STOCK, REPO_TRUST_TABLE, RepoTrustService, VALUE_MAX, parseConfigListZ, readSmall, riskyAttributes, riskyConfigKey, statSig, trustFingerprint };
