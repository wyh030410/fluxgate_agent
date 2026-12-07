// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { TERMINAL_TICKET_PATTERN } from "../contracts/terminal";

import { createHash as createHash24, randomBytes as randomBytes10 } from "node:crypto";
function digest(ticket) {
  return createHash24("sha256").update(ticket, "utf8").digest("hex");
}
let TerminalTicketStore;

    TerminalTicketStore = class {
      entries = /* @__PURE__ */ new Map();
      ttlMs;
      max;
      now;
      random;
      constructor(opts = {}) {
        this.ttlMs = opts.ttlMs ?? 3e4, this.max = opts.max ?? 256, this.now = opts.now ?? (() => Date.now()), this.random = opts.random ?? randomBytes10;
      }
      issue(binding) {
        for (this.sweep(); this.entries.size >= this.max; ) {
          let oldest = this.entries.keys().next().value;
          if (oldest === void 0) break;
          this.entries.delete(oldest);
        }
        let ticket = this.random(32).toString("base64url");
        return this.entries.set(digest(ticket), { accountId: binding.accountId, terminalId: binding.terminalId, expiresAt: this.now() + this.ttlMs }), { ticket, expiresInMs: this.ttlMs };
      }
      /** The ticket's binding if it is known and not expired. Always removes the ticket. */
      consume(ticket) {
        if (typeof ticket != "string" || !TERMINAL_TICKET_PATTERN.test(ticket)) return null;
        let key = digest(ticket), entry2 = this.entries.get(key);
        return !entry2 || (this.entries.delete(key), entry2.expiresAt <= this.now()) ? null : { accountId: entry2.accountId, terminalId: entry2.terminalId };
      }
      /** Drop outstanding tickets of a terminal (it was closed). */
      revokeTerminal(terminalId) {
        for (let [key, entry2] of this.entries) entry2.terminalId === terminalId && this.entries.delete(key);
      }
      get size() {
        return this.entries.size;
      }
      sweep() {
        let now5 = this.now();
        for (let [key, entry2] of this.entries) entry2.expiresAt <= now5 && this.entries.delete(key);
      }
    };

export { TerminalTicketStore, digest };
