// The sign-ins of the account's MCP servers: which server has one, its header for the engine, and keeping it fresh.
import { nowIso } from "../../contracts/common";
import { openSecret, sealSecret } from "../../credentials/crypto";
import { OAuthFailure, oauthError, refreshGrant, revokeGrant, startSignIn, type OAuthClient, type OAuthGrant, type SignIn } from "./oauth";

interface Server {
  id: string;
  accountId: string;
  name: string;
  transport: string;
  config: { url: string | null; headers: { key: string }[] };
  lastTest: { ok: boolean; errorKind: string | null } | null;
}
interface Store {
  db: { exec(sql: string): void; prepare(sql: string): { get(...a: unknown[]): any; run(...a: unknown[]): unknown } };
  key(): Buffer | null;
}
interface Kept {
  client: Pick<OAuthClient, "id" | "secret" | "port"> | null;
  grant: OAuthGrant | null;
}
export interface McpAuthView {
  state: "none" | "required" | "signing_in" | "signed_in";
  error: string | null;
  clientId: string | null;
  callbackPort: number | null;
}
const aad = (id: string) => `mcp|${id}|oauth`;
const remote = (s: Server) => s.transport === "http" || s.transport === "sse";
const ownHeader = (s: Server) => s.config.headers.some((h) => h.key.toLowerCase() === "authorization");

export class McpAuth {
  private flows = new Map<string, SignIn>();
  private errors = new Map<string, string>();
  private refreshing = new Map<string, Promise<boolean>>();
  private wanted = new Set<string>();
  /** Sign-ins before their page is known; one that is no longer in here was cancelled. */
  private starting = new Map<string, symbol>();

  constructor(private store: Store, private changed: (accountId: string, reason: "config" | "token") => void, private log: (line: string) => void, private exists: (s: Server) => boolean = () => true) {
    store.db.exec("CREATE TABLE IF NOT EXISTS workbench_mcp_oauth (server_id TEXT PRIMARY KEY, account_id TEXT NOT NULL, sealed TEXT NOT NULL, updated_at TEXT NOT NULL)");
  }
  private read(s: Pick<Server, "id" | "accountId">): Kept {
    const row = this.store.db.prepare("SELECT sealed FROM workbench_mcp_oauth WHERE server_id = ? AND account_id = ?").get(s.id, s.accountId), key = row ? this.store.key() : null;
    const raw = key ? openSecret(String(row.sealed), key, aad(s.id)) : null;
    try {
      return raw ? JSON.parse(raw) : { client: null, grant: null };
    } catch {
      return { client: null, grant: null };
    }
  }
  private write(s: Pick<Server, "id" | "accountId">, kept: Kept): void {
    if (!kept.client && !kept.grant) return void this.store.db.prepare("DELETE FROM workbench_mcp_oauth WHERE server_id = ?").run(s.id);
    const key = this.store.key();
    if (!key) throw new OAuthFailure("secret_store");
    this.store.db.prepare("INSERT INTO workbench_mcp_oauth (server_id, account_id, sealed, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT (server_id) DO UPDATE SET account_id = excluded.account_id, sealed = excluded.sealed, updated_at = excluded.updated_at").run(s.id, s.accountId, sealSecret(JSON.stringify(kept), key, aad(s.id)), nowIso());
  }
  /** Tokens count only for the address they were given for, and never next to a header of the user's own. */
  private grant(s: Server): OAuthGrant | null {
    if (!remote(s) || ownHeader(s)) return null;
    const { grant } = this.read(s);
    return grant && grant.url === s.config.url ? grant : null;
  }
  signedIn(s: Server): boolean {
    return this.grant(s) !== null;
  }
  header(s: Server): Record<string, string> {
    const grant = this.grant(s);
    return grant ? { Authorization: `Bearer ${grant.accessToken}` } : {};
  }
  /** The engine was refused: the server wants a sign-in even if no test has said so. */
  noteRefused(s: Server): void {
    if (remote(s) && !ownHeader(s)) this.wanted.add(s.id);
  }
  view(s: Server): McpAuthView | null {
    if (!remote(s)) return null;
    const signedIn = this.signedIn(s), refused = this.wanted.has(s.id) || (s.lastTest?.ok === false && s.lastTest.errorKind === "auth_failed");
    const { client } = this.read(s);
    return {
      state: this.flows.has(s.id) || this.starting.has(s.id) ? "signing_in" : signedIn ? "signed_in" : refused && !ownHeader(s) ? "required" : "none",
      error: this.errors.get(s.id) ?? null,
      clientId: client?.id ?? null,
      callbackPort: client?.port ?? null
    };
  }
  /** `client`: typed by the user; undefined = the one typed before, null = none (the app registers itself). */
  async start(s: Server, opts: { client?: { id: string; secret: string | null; port: number | null } | null; lang?: "zh" | "en"; onSignedIn?: () => void }): Promise<{ authorizeUrl: string }> {
    this.cancel(s.id);
    this.errors.delete(s.id);
    if (!remote(s) || !s.config.url) throw oauthError(new OAuthFailure("unsupported"));
    if (ownHeader(s)) throw oauthError(new OAuthFailure("own_authorization"));
    if (!this.store.key()) throw oauthError(new OAuthFailure("secret_store"));
    const kept = this.read(s), client = opts.client === undefined ? kept.client : opts.client && { ...opts.client, secret: opts.client.secret ?? (kept.client?.id === opts.client.id ? kept.client.secret : null) };
    const mine = Symbol(), current = () => this.starting.get(s.id) === mine;
    this.starting.set(s.id, mine);
    let flow: SignIn;
    try {
      flow = await startSignIn(s.config.url, { client, lang: opts.lang });
    } catch (err) {
      const failure = oauthError(current() ? err : new OAuthFailure("cancelled"));
      if (!current()) throw failure;
      this.errors.set(s.id, failure.hint.slice("mcp_oauth_".length));
      this.log(`sign-in not started: ${this.errors.get(s.id)}`);
      this.starting.delete(s.id);
      throw failure;
    }
    const cancelled = !current() || !this.exists(s);
    if (current()) this.starting.delete(s.id);
    if (cancelled) {
      flow.cancel();
      throw oauthError(new OAuthFailure("cancelled"));
    }
    this.flows.set(s.id, flow);
    flow.done.then((grant) => {
      if (this.flows.get(s.id) !== flow) return void revokeGrant(grant);
      this.flows.delete(s.id);
      if (!this.exists(s)) return void revokeGrant(grant);
      this.write(s, { client, grant });
      this.wanted.delete(s.id);
      this.log(`signed in to ${s.name}`);
      this.changed(s.accountId, "config");
      opts.onSignedIn?.();
    }).catch((err) => {
      if (this.flows.get(s.id) !== flow) return; // Cancelled, or started again.
      this.flows.delete(s.id);
      this.errors.set(s.id, err instanceof OAuthFailure ? err.code : "failed");
      this.log(`sign-in to ${s.name} ended: ${this.errors.get(s.id)}`);
    });
    return { authorizeUrl: flow.authorizeUrl };
  }
  cancel(serverId: string): void {
    const flow = this.flows.get(serverId);
    this.flows.delete(serverId);
    this.starting.delete(serverId);
    flow?.cancel();
  }
  /** Forgets the tokens here at once and tells the server; a typed client id stays. */
  signOut(s: Pick<Server, "id" | "accountId">, keepClient = true): void {
    this.cancel(s.id);
    this.errors.delete(s.id);
    this.wanted.delete(s.id);
    const { client, grant } = this.read(s);
    this.write(s, { client: keepClient ? client : null, grant: null });
    if (grant) void revokeGrant(grant).catch(() => {});
    if (grant && keepClient) this.wanted.add(s.id); // The server goes on wanting a sign-in: offer it.
  }
  /** When the tokens of this server want renewing; null = never, or it cannot be done. */
  renewAt(s: Server): number | null {
    const grant = this.grant(s);
    return grant?.refreshToken ? grant.renewAt : null;
  }
  /** Fetches new tokens if the current ones end soon (`force`: the server refused them). True = the header changed. */
  async refresh(s: Server, force = false): Promise<boolean> {
    const grant = this.grant(s);
    if (!grant || (!force && (grant.renewAt === null || grant.renewAt > Date.now()))) return false;
    if (!force && !grant.refreshToken && grant.expiresAt! > Date.now()) return false;
    const running = this.refreshing.get(s.id);
    if (running) return running;
    const run = (async () => {
      try {
        const next = await refreshGrant(grant);
        // Signed out or signed in anew while we asked: that is newer than this answer.
        if (this.grant(s)?.accessToken !== grant.accessToken) {
          if (next) void revokeGrant(next).catch(() => {});
          return false;
        }
        this.write(s, { ...this.read(s), grant: next });
        if (!next) {
          this.wanted.add(s.id);
          this.log(`the sign-in to ${s.name} has ended`);
        }
        return true;
      } catch {
        this.log(`tokens of ${s.name} not refreshed: server not reachable`);
        return false;
      } finally {
        this.refreshing.delete(s.id);
      }
    })();
    this.refreshing.set(s.id, run);
    return run;
  }
}
