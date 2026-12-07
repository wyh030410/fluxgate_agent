// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { revocationKey } from "./protocol";
import { newUuid } from "../contracts/common";
import { derivePurposeKey, openSecret, sealSecret } from "../credentials/crypto";
import { port } from "../ssh/network/port-forward";

import fs33 from "node:fs";
import path38 from "node:path";
let STORE_FILE, PURPOSE, REVOKED_TTL_MS, REVOKED_MAX, BridgeStore;



    STORE_FILE = "browser-extension.json", PURPOSE = "browser-extension-client", REVOKED_TTL_MS = 720 * 60 * 6e4, REVOKED_MAX = 32, BridgeStore = class {
      constructor(opts) {
        this.opts = opts;
        this.log = opts.log ?? (() => {
        }), this.load();
      }
      opts;
      bridgeIdValue = newUuid();
      portValue = null;
      list = [];
      revoked = [];
      log;
      get bridgeId() {
        return this.bridgeIdValue;
      }
      get port() {
        return this.portValue;
      }
      /** True when pairings survive a restart (file + master key). */
      get persistent() {
        return !!(this.opts.dir && this.sealKey());
      }
      clients() {
        return this.list.map((c10) => ({ ...c10 }));
      }
      get(clientId) {
        let c10 = this.list.find((x2) => x2.clientId === clientId);
        return c10 ? { ...c10 } : null;
      }
      add(input2, now5) {
        let label = this.uniqueLabel(input2.brand), rec = { ...input2, label, pairedAt: now5, lastSeenAt: now5 };
        return this.list.push(rec), this.save(), { ...rec };
      }
      remove(clientId, now5 = Date.now()) {
        let i = this.list.findIndex((c10) => c10.clientId === clientId);
        if (i < 0) return !1;
        let [gone2] = this.list.splice(i, 1);
        return this.revoked = this.revoked.filter((r) => r.clientId !== clientId), this.revoked.push({ clientId, proof: revocationKey(gone2.key), removedAt: now5 }), this.pruneRevoked(now5), this.save(), !0;
      }
      /** Revocation proof of a recently removed browser (S-41); null for unknown / expired ids. */
      revokedProof(clientId, now5 = Date.now()) {
        let r = this.revoked.find((x2) => x2.clientId === clientId);
        return r && now5 - r.removedAt < REVOKED_TTL_MS ? r.proof : null;
      }
      pruneRevoked(now5) {
        this.revoked = this.revoked.filter((r) => now5 - r.removedAt < REVOKED_TTL_MS && r.removedAt <= now5 + 6e4).slice(-REVOKED_MAX);
      }
      touch(clientId, now5, info2) {
        let c10 = this.list.find((x2) => x2.clientId === clientId);
        c10 && (c10.lastSeenAt = now5, info2?.browserVersion && (c10.browserVersion = info2.browserVersion.slice(0, 40)), info2?.extVersion && (c10.extVersion = info2.extVersion.slice(0, 40)), this.save());
      }
      setPort(port3) {
        this.portValue !== port3 && (this.portValue = port3, this.save());
      }
      uniqueLabel(brand) {
        let taken = new Set(this.list.map((c10) => c10.label));
        if (!taken.has(brand)) return brand;
        for (let i = 2; ; i++) if (!taken.has(`${brand}${i}`)) return `${brand}${i}`;
      }
      sealKey() {
        let master = this.opts.secretKey?.() ?? null;
        return master ? derivePurposeKey(master, PURPOSE) : null;
      }
      file() {
        return this.opts.dir ? path38.join(this.opts.dir, STORE_FILE) : null;
      }
      load() {
        let file4 = this.file();
        if (!(!file4 || !fs33.existsSync(file4)))
          try {
            let raw2 = JSON.parse(fs33.readFileSync(file4, "utf8"));
            if (raw2.v !== 1) return;
            typeof raw2.bridgeId == "string" && /^[0-9a-f-]{36}$/i.test(raw2.bridgeId) && (this.bridgeIdValue = raw2.bridgeId), Number.isInteger(raw2.port) && raw2.port >= 1024 && raw2.port <= 65535 && (this.portValue = raw2.port);
            let key = this.sealKey();
            for (let c10 of Array.isArray(raw2.clients) ? raw2.clients : []) {
              if (!c10 || typeof c10.clientId != "string" || typeof c10.sealedKey != "string") continue;
              let plain = key ? openSecret(c10.sealedKey, key, `browser-ext|${c10.clientId}`) : null;
              if (!plain) {
                this.log(`browser extension: dropped pairing ${c10.label ?? "?"} (key cannot be opened)`);
                continue;
              }
              this.list.push({
                clientId: c10.clientId,
                label: String(c10.label ?? c10.brand ?? "browser"),
                brand: c10.brand ?? "chromium",
                browserVersion: String(c10.browserVersion ?? ""),
                extVersion: String(c10.extVersion ?? ""),
                pairedAt: Number(c10.pairedAt) || 0,
                lastSeenAt: Number(c10.lastSeenAt) || null,
                key: plain
              });
            }
            for (let r of Array.isArray(raw2.revoked) ? raw2.revoked : []) {
              if (!r || typeof r.clientId != "string" || typeof r.sealedProof != "string" || !Number.isFinite(r.removedAt)) continue;
              let proof = key ? openSecret(r.sealedProof, key, `browser-ext-revoked|${r.clientId}`) : null;
              proof && this.revoked.push({ clientId: r.clientId, proof, removedAt: r.removedAt });
            }
            this.pruneRevoked(Date.now());
          } catch (err) {
            this.log(`browser extension: pairing file unreadable (${String(err?.message ?? err).slice(0, 120)})`);
          }
      }
      save() {
        let file4 = this.file(), key = this.sealKey();
        if (!file4 || !key) return;
        let data = {
          v: 1,
          bridgeId: this.bridgeIdValue,
          port: this.portValue,
          clients: this.list.map(({ key: k2, ...rest2 }) => ({ ...rest2, sealedKey: sealSecret(k2, key, `browser-ext|${rest2.clientId}`) })),
          revoked: this.revoked.map((r) => ({ clientId: r.clientId, removedAt: r.removedAt, sealedProof: sealSecret(r.proof, key, `browser-ext-revoked|${r.clientId}`) }))
        };
        try {
          fs33.mkdirSync(path38.dirname(file4), { recursive: !0 });
          let tmp = `${file4}.${process.pid}.tmp`;
          fs33.writeFileSync(tmp, JSON.stringify(data, null, 2), { encoding: "utf8", mode: 384 }), fs33.renameSync(tmp, file4);
        } catch (err) {
          this.log(`browser extension: saving pairings failed (${String(err?.message ?? err).slice(0, 120)})`);
        }
      }
    };

export { BridgeStore, PURPOSE, REVOKED_MAX, REVOKED_TTL_MS, STORE_FILE };
