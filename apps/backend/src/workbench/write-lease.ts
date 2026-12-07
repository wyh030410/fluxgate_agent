// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import fs29 from "node:fs";
import path33 from "node:path";
function defaultRealpath4(p) {
  try {
    return fs29.realpathSync.native(p);
  } catch {
    return null;
  }
}
function writeLeaseFileKey(cwd, raw2, opts = {}) {
  if (typeof raw2 != "string" || !raw2.trim() || raw2.includes("\0")) return null;
  let win = (opts.platform ?? process.platform) === "win32", P2 = win ? path33.win32 : path33.posix, realpath4 = opts.realpath ?? defaultRealpath4, cur = P2.resolve(cwd, raw2), lexical = cur;
  if (!(win && /^[\\/]{2}/.test(cur))) {
    let rest2 = [];
    for (let i = 0; i < 64; i++) {
      let real2 = realpath4(cur);
      if (real2) {
        cur = rest2.length ? P2.join(real2, ...rest2.reverse()) : real2;
        break;
      }
      let parent = P2.dirname(cur);
      if (parent === cur) {
        cur = lexical;
        break;
      }
      rest2.push(P2.basename(cur)), cur = parent;
    }
  }
  return win ? cur.replace(/\//g, "\\").toLowerCase() : cur;
}
function fileArgument(toolName, input2) {
  if (!input2 || typeof input2 != "object") return;
  let rec = input2;
  return toolName === "NotebookEdit" ? rec.notebook_path ?? rec.file_path : rec.file_path;
}
function writeLeaseDecision(spec, toolName, input2, opts = {}) {
  if (!spec.writeLeaseGroup || !WRITE_LEASE_TOOLS.has(toolName)) return null;
  let key = writeLeaseFileKey(spec.cwd, fileArgument(toolName, input2), opts);
  return key ? (opts.registry ?? writeLeases).acquire(spec.writeLeaseGroup, spec.sessionId, key) ? null : { decision: "deny", reason: WRITE_LEASE_DENY_REASON } : null;
}
function releaseWriteLeases(sessionId2, registry2 = writeLeases) {
  registry2.release(sessionId2);
}
let WRITE_LEASE_TOOLS, WRITE_LEASE_DENY_REASON, WriteLeaseRegistry, writeLeases;

    WRITE_LEASE_TOOLS = /* @__PURE__ */ new Set(["Edit", "Write", "MultiEdit", "NotebookEdit"]), WRITE_LEASE_DENY_REASON = "\u53E6\u4E00\u4F4D\u6210\u5458\u6B63\u5728\u4FEE\u6539\u6B64\u6587\u4EF6\uFF0C\u7B49\u5B83\u5B8C\u6210\u540E\u518D\u6539\u3002(Another member is editing this file in its current turn; wait until it finishes, then edit the file again.)";
    WriteLeaseRegistry = class {
      /** `${group}\0${fileKey}` -> holder session id. */
      leases = /* @__PURE__ */ new Map();
      /** holder session id -> lease keys it holds. */
      held = /* @__PURE__ */ new Map();
      /** Take (or keep) the lease of one file for a session; false when another session of the group holds it. */
      acquire(group2, sessionId2, fileKey) {
        let key = `${group2}\0${fileKey}`, holder = this.leases.get(key);
        if (holder !== void 0 && holder !== sessionId2) return !1;
        this.leases.set(key, sessionId2);
        let mine = this.held.get(sessionId2);
        return mine || (mine = /* @__PURE__ */ new Set(), this.held.set(sessionId2, mine)), mine.add(key), !0;
      }
      /** End every lease a session holds (turn end, engine exit, close). */
      release(sessionId2) {
        let mine = this.held.get(sessionId2);
        if (mine) {
          for (let key of mine) this.leases.get(key) === sessionId2 && this.leases.delete(key);
          this.held.delete(sessionId2);
        }
      }
      /** Holder of a file in a group (tests, diagnostics). */
      holder(group2, fileKey) {
        return this.leases.get(`${group2}\0${fileKey}`) ?? null;
      }
      /** Number of files a session holds (tests, diagnostics). */
      heldBy(sessionId2) {
        return this.held.get(sessionId2)?.size ?? 0;
      }
    }, writeLeases = new WriteLeaseRegistry();

export { WRITE_LEASE_DENY_REASON, WRITE_LEASE_TOOLS, WriteLeaseRegistry, defaultRealpath4, fileArgument, releaseWriteLeases, writeLeaseDecision, writeLeaseFileKey, writeLeases };
