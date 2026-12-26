// The user's personal API key: the only credential of the Fluxgate account on this machine.
//
// Signed in = a key is stored. There is no account session. The key is an ordinary key the user made on
// the website, or that the website's connect page made for this app when they allowed it (web-login.ts); the app itself
// never creates, changes or deletes keys, and signing out only forgets the local copy.
//
// Whose local data is it? Every workbench row belongs to an owner, a random id made here. The gateway
// does not say which user a key belongs to, so the owner cannot be derived:
//   - a key used here before belongs to the same owner again;
//   - for an unknown key while other owners exist on this machine, the user says whose it is (one of
//     those, or a new one). Nothing is guessed: guessing "same" would show one person's conversations to
//     another, guessing "new" would make them vanish for a user who only replaced their key.
// The user can answer that question again for a known key (a wrong answer must not be final): the key then moves
// to the owner chosen last, sessions stay with the owner they were written for.
// Data of an owner is never deleted or handed to another owner here.
//
// Two settings, so that losing the key never loses whose data it was:
//   fluxgate:owners  the owners, in clear: random ids, the last four characters and a salted scrypt digest of
//                    their keys;
//   fluxgate:key     the current key, encrypted (AES-GCM; that key is protected by the operating system through
//                    the desktop shell). Without such protection the API key is not written: it lasts until the
//                    app exits and has to be pasted again.
import { randomBytes, scryptSync } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { hostSecret } from "../host-secrets";
import { describeError } from "../utils/error-summary";
import { now } from "../utils/response";
import { logTaskProgress, logTaskWarn } from "../utils/task-logger";
import { maskKey } from "./key-mask";
import { decryptAes256Gcm, encryptAes256Gcm } from "./fluxgate-crypto";

const LOG = "FluxgateIntegration";
const KEY_OWNERS = "fluxgate:owners";
const KEY_SECRET = "fluxgate:key";
const KEY_SUPERSEDED_OWNERS = "fluxgate:superseded_owners";
const MAX_KEYS_PER_ACCOUNT = 20;
const MAX_COMPACT_BYTES = 256 * 1024 * 1024;
const OWNER_RE = /^[0-9a-f]{32}$/;
const API_KEY_RE = /^[A-Za-z0-9_-]{16,256}$/;

export interface LocalAccount {
  owner: string;
  /** The keys used by this owner, newest last; empty when its keys were moved to other owners. */
  keys: { digest: string; hint: string }[];
  lastUsedAt: string;
  /** Salted digest of the user id on the website; only known after signing in there (web-login.ts). */
  user?: string;
}
/** Why the connected account has no usable key: the gateway refused it, it was never written, it cannot be read. */
export type ReconnectReason = "refused" | "not_saved" | "unreadable";

interface Owners {
  salt: string;
  accounts: LocalAccount[];
  /** The connected account; stays when its key is lost, because the user has not signed out. */
  current: { owner: string; key: "saved" | "not_saved" | "refused" } | null;
}
interface State {
  owners: Owners;
  key: string | null;
}

const isOwner = (value: unknown): value is string => typeof value === "string" && OWNER_RE.test(value);
const isApiKey = (value: unknown): value is string => typeof value === "string" && API_KEY_RE.test(value);
const digest = (key: string, salt: string) => scryptSync(key, salt, 32).toString("hex");

const settings = schema_exports.appSettings;

function readSetting(key: string): string | null {
  return db.select().from(settings).where(eq(settings.key, key)).get()?.value ?? null;
}
function writeSetting(key: string, value: string): void {
  db.insert(settings).values({ key, value, updatedAt: now() }).onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: now() } }).run();
}
function deleteSetting(key: string): void {
  db.delete(settings).where(eq(settings.key, key)).run();
}

function encryptionKey(): Buffer | null {
  const hex = hostSecret("FLUXGATE_STUDIO_SECRET_KEY")?.trim();
  return hex && /^[0-9a-f]{64}$/i.test(hex) ? Buffer.from(hex, "hex") : null;
}

/** Whether the key outlives the app ("disk") or not ("session"). */
const keyStorage = (): "disk" | "session" => (encryptionKey() ? "disk" : "session");

let cached: State | null = null;

function readOwners(): Owners {
  let raw: any = null;
  try {
    raw = JSON.parse(readSetting(KEY_OWNERS) ?? "null");
  } catch (err) {
    logTaskWarn(LOG, "owners-unreadable", { error: describeError(err) });
  }
  const accounts: LocalAccount[] = (Array.isArray(raw?.accounts) ? raw.accounts : []).filter((a: any) => isOwner(a?.owner) && Array.isArray(a.keys));
  const current = accounts.some((a) => a.owner === raw?.current?.owner) ? raw.current : null;
  return { salt: typeof raw?.salt === "string" ? raw.salt : randomBytes(16).toString("hex"), accounts, current };
}

function readKey(owner: string): string | null {
  const secret = encryptionKey();
  const stored = readSetting(KEY_SECRET);
  try {
    const saved = secret && stored ? JSON.parse(decryptAes256Gcm(stored, secret) ?? "null") : null;
    if (saved?.owner === owner && isApiKey(saved.key)) return saved.key;
  } catch (err) {
    logTaskWarn(LOG, "key-unreadable", { error: describeError(err) });
    return null;
  }
  logTaskWarn(LOG, "key-unreadable", {});
  return null;
}

function state(): State {
  if (cached) return cached;
  const owners = readOwners();
  const key = owners.current?.key === "saved" ? readKey(owners.current.owner) : null;
  maskKey(key);
  return (cached = { owners, key });
}

/** Write the owners and the key; key null removes a stored one. */
function save(owners: Owners, key: string | null): void {
  const secret = encryptionKey();
  db.transaction(() => {
    writeSetting(KEY_OWNERS, JSON.stringify(owners));
    if (key && secret) writeSetting(KEY_SECRET, encryptAes256Gcm(JSON.stringify({ owner: owners.current?.owner, key }), secret));
    else deleteSetting(KEY_SECRET);
  });
  if (key && !secret) logTaskWarn(LOG, "key-not-saved", { reason: "no-encryption-key" });
  maskKey(key);
  cached = { owners, key };
}

/** The usable key, or null when signed out or without a usable one (reconnectReason). */
const currentKey = (): string | null => state().key;
/** The connected account's owner, also while it has no usable key; null when signed out. */
const currentOwner = (): string | null => state().owners.current?.owner ?? null;
const localAccounts = (): LocalAccount[] => state().owners.accounts;

function reconnectReason(): ReconnectReason | null {
  const { owners, key } = state();
  if (!owners.current || key) return null;
  return owners.current.key === "saved" ? "unreadable" : owners.current.key;
}

/** The owner that uses this key here, or null. */
function ownerOfKey(key: string): string | null {
  const { salt, accounts } = state().owners;
  if (!accounts.length) return null;
  const d = digest(key, salt);
  return accounts.find((a) => a.keys.some((k) => k.digest === d))?.owner ?? null;
}

const userDigest = (user: string) => digest(`user:${user}`, state().owners.salt);
/** The owner this website user signed in as here before, or null. */
function ownerOfUser(user: string): string | null {
  const d = userDigest(user);
  return localAccounts().find((a) => a.user === d)?.owner ?? null;
}

/**
 * Make `key` the current key of `owner` (null: a new owner). A key belongs to one owner at a time, and so does a user of
 * the website (`user`, when the key came from there).
 */
function storeKey(key: string, owner: string | null, user?: string): string {
  const { salt, accounts, current } = state().owners;
  const known = accounts.find((a) => a.owner === owner);
  const id = known?.owner ?? randomBytes(16).toString("hex");
  const entry = { digest: digest(key, salt), hint: key.slice(-4) };
  const others = (keys: LocalAccount["keys"]) => keys.filter((k) => k.digest !== entry.digest);
  const account: LocalAccount = { owner: id, keys: [...others(known?.keys ?? []), entry].slice(-MAX_KEYS_PER_ACCOUNT), lastUsedAt: new Date().toISOString() };
  const who = user ? userDigest(user) : known?.user;
  if (who) account.user = who;
  // Another account takes over while the previous one never signed out: see supersededOwners().
  if (current && current.owner !== id) writeSetting(KEY_SUPERSEDED_OWNERS, JSON.stringify([...new Set([...supersededOwners(), current.owner])]));
  save({
    salt,
    accounts: [...accounts.filter((a) => a.owner !== id).map(({ user: theirs, ...a }) => ({ ...a, keys: others(a.keys), ...(theirs && theirs !== who ? { user: theirs } : {}) })), account],
    current: { owner: id, key: keyStorage() === "disk" ? "saved" : "not_saved" }
  }, key);
  return id;
}

/** The gateway refused `key`: forget it, keep whose it was. False when it is not the current key. */
function forgetRefusedKey(key: string): boolean {
  const { owners, key: used } = state();
  if (!owners.current || used !== key) return false;
  save({ ...owners, current: { owner: owners.current.owner, key: "refused" } }, null);
  return true;
}

function signOutLocally(): void {
  save({ ...state().owners, current: null }, null);
}

// Owners whose connection another account replaced without a sign-out in between. Drafts written on this
// machine without an account belong to them, not to the new account; login-adoption.ts moves such drafts
// to `pending:fluxgate.<owner>` and clears the marker.
function supersededOwners(): string[] {
  try {
    const parsed = JSON.parse(readSetting(KEY_SUPERSEDED_OWNERS) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter(isOwner) : [];
  } catch {
    return [];
  }
}
function clearSupersededOwner(owner: string): void {
  const rest = supersededOwners().filter((o) => o !== owner);
  if (rest.length) writeSetting(KEY_SUPERSEDED_OWNERS, JSON.stringify(rest));
  else deleteSetting(KEY_SUPERSEDED_OWNERS);
}

/**
 * Credentials stored for the retired gateway by earlier versions: useless now, so not left on disk. True when there
 * were some: compactDatabase() then also removes what is left of them in the file.
 */
function removeRetiredCredentials(): boolean {
  const found = ["fluxgate:session", "fluxgate:client_keys", "fluxgate:studio_key"].filter((key) => readSetting(key) !== null);
  for (const key of found) {
    deleteSetting(key);
    logTaskProgress(LOG, "retired-credential-removed", { setting: key });
  }
  return found.length > 0;
}

// Deleted and overwritten values stay readable in the file for a while. Once, after everything retired is gone.
// A large database is left alone: rewriting it would hold up the start of the app.
function compactDatabase(): void {
  const client = db.$client;
  try {
    const bytes = (client.pragma("page_count", { simple: true }) as number) * (client.pragma("page_size", { simple: true }) as number);
    if (bytes > MAX_COMPACT_BYTES) return logTaskProgress(LOG, "database-not-compacted", { bytes });
    client.exec("VACUUM");
    client.pragma("wal_checkpoint(TRUNCATE)");
  } catch (err) {
    logTaskWarn(LOG, "database-not-compacted", { error: describeError(err) });
  }
}

/** Test hook: read the stored state again, as after a restart. */
function reloadAccountsForTest(): void {
  cached = null;
}

export {
  clearSupersededOwner, currentKey, currentOwner, deleteSetting, forgetRefusedKey, isApiKey, keyStorage, localAccounts, ownerOfKey, ownerOfUser, readSetting,
  compactDatabase, reconnectReason, reloadAccountsForTest, removeRetiredCredentials, signOutLocally, storeKey, supersededOwners, writeSetting
};
