// The user's personal API key: the only credential of the Fluxgate account on this machine.
//
// Signed in = a key is stored. There is no account session. The key is an ordinary key the user made on
// the website; this app never creates, changes or deletes keys, and signing out only forgets the local copy.
//
// Whose local data is it? Every workbench row belongs to an owner, a random id made here. The gateway
// does not say which user a key belongs to, so the owner cannot be derived:
//   - a key used here before belongs to the same owner again;
//   - for an unknown key while other owners exist on this machine, the user says whose it is (one of
//     those, or a new one). Nothing is guessed: guessing "same" would show one person's conversations to
//     another, guessing "new" would make them vanish for a user who only replaced their key.
// Data of an owner is never deleted or handed to another owner here.
//
// Everything below is stored encrypted (AES-GCM, key protected by the operating system through the
// desktop shell). Without that key nothing is written: the key then lasts until the app exits.
import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { hostSecret } from "../host-secrets";
import { describeError } from "../utils/error-summary";
import { now } from "../utils/response";
import { logTaskProgress, logTaskWarn } from "../utils/task-logger";
import { decryptAes256Gcm, encryptAes256Gcm } from "./fluxgate-crypto";

const LOG = "FluxgateIntegration";
const KEY_ACCOUNTS = "fluxgate:accounts";
const KEY_SUPERSEDED_OWNERS = "fluxgate:superseded_owners";
const MAX_KEYS_PER_ACCOUNT = 20;
const OWNER_RE = /^[0-9a-f]{32}$/;
const API_KEY_RE = /^[A-Za-z0-9_-]{16,256}$/;

export interface LocalAccount {
  owner: string;
  /** Digests of the keys used by this owner, newest last. */
  keys: string[];
  /** Last four characters of the newest key, to recognise the account in the list. */
  hint: string;
  lastUsedAt: string;
}

interface Store {
  accounts: LocalAccount[];
  /** The connected account. `key` is null once the gateway refused it: the user has not signed out. */
  current: { owner: string; key: string | null } | null;
}

const isOwner = (value: unknown): value is string => typeof value === "string" && OWNER_RE.test(value);
const isApiKey = (value: unknown): value is string => typeof value === "string" && API_KEY_RE.test(value);
const digest = (key: string) => createHash("sha256").update(`fluxgate-key|${key}`).digest("hex");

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

let cached: Store | null = null;

function parseStore(raw: any): Store {
  const accounts: LocalAccount[] = (Array.isArray(raw?.accounts) ? raw.accounts : []).filter((a: any) => isOwner(a?.owner) && Array.isArray(a.keys));
  const current = raw?.current;
  const valid = accounts.some((a) => a.owner === current?.owner) && (current.key === null || isApiKey(current.key));
  return { accounts, current: valid ? { owner: current.owner, key: current.key } : null };
}

function store(): Store {
  if (cached) return cached;
  let raw: unknown = null;
  const stored = readSetting(KEY_ACCOUNTS);
  const secret = encryptionKey();
  if (stored && secret) {
    try {
      raw = JSON.parse(decryptAes256Gcm(stored, secret) ?? "null");
      if (!raw) logTaskWarn(LOG, "accounts-unreadable", {});
    } catch (err) {
      logTaskWarn(LOG, "accounts-unreadable", { error: describeError(err) });
    }
  }
  return (cached = parseStore(raw));
}

function save(next: Store): void {
  cached = next;
  const secret = encryptionKey();
  if (secret) writeSetting(KEY_ACCOUNTS, encryptAes256Gcm(JSON.stringify(next), secret));
  else logTaskWarn(LOG, "accounts-not-persisted", { reason: "no-encryption-key" });
}

/** The usable key, or null when signed out or refused by the gateway. */
const currentKey = (): string | null => store().current?.key ?? null;
/** The connected account's owner, also while its key is refused; null when signed out. */
const currentOwner = (): string | null => store().current?.owner ?? null;
const localAccounts = (): LocalAccount[] => store().accounts;

/** The owner that used this key here before, or null. */
function ownerOfKey(key: string): string | null {
  const d = digest(key);
  return store().accounts.find((a) => a.keys.includes(d))?.owner ?? null;
}

/** Make `key` the current key of `owner` (null: a new owner). */
function storeKey(key: string, owner: string | null): string {
  const { accounts, current } = store();
  const known = accounts.find((a) => a.owner === owner);
  const id = known?.owner ?? randomBytes(16).toString("hex");
  const d = digest(key);
  const account: LocalAccount = { owner: id, keys: [...(known?.keys ?? []).filter((k) => k !== d), d].slice(-MAX_KEYS_PER_ACCOUNT), hint: key.slice(-4), lastUsedAt: new Date().toISOString() };
  // Another account takes over while the previous one never signed out: see supersededOwners().
  if (current && current.owner !== id) writeSetting(KEY_SUPERSEDED_OWNERS, JSON.stringify([...new Set([...supersededOwners(), current.owner])]));
  save({ accounts: [...accounts.filter((a) => a.owner !== id), account], current: { owner: id, key } });
  return id;
}

/** The gateway refused `key`: forget it, keep whose it was. False when it is not the current key. */
function forgetRefusedKey(key: string): boolean {
  const { accounts, current } = store();
  if (!current?.key || current.key !== key) return false;
  save({ accounts, current: { owner: current.owner, key: null } });
  return true;
}

function signOutLocally(): void {
  save({ accounts: store().accounts, current: null });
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

/** Credentials stored for the retired gateway by earlier versions: useless now, so not left on disk. */
function removeRetiredCredentials(): void {
  for (const key of ["fluxgate:session", "fluxgate:client_keys", "fluxgate:studio_key"]) {
    if (readSetting(key) === null) continue;
    deleteSetting(key);
    logTaskProgress(LOG, "retired-credential-removed", { setting: key });
  }
}

/** Test hook: read the stored state again, as after a restart. */
function reloadAccountsForTest(): void {
  cached = null;
}

export {
  clearSupersededOwner, currentKey, currentOwner, deleteSetting, forgetRefusedKey, isApiKey, localAccounts, ownerOfKey, readSetting,
  reloadAccountsForTest, removeRetiredCredentials, signOutLocally, storeKey, supersededOwners, writeSetting
};
