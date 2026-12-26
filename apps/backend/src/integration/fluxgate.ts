// The Fluxgate account of this app: connecting with a personal API key, the state shown to the UI, models
// and usage. Contract with the gateway: docs/LOGIN-FLOW.md. The key itself is kept by personal-key.ts.
import { describeError } from "../utils/error-summary";
import { certificateFailure } from "../utils/own-certificates";
import { logTaskProgress, logTaskWarn } from "../utils/task-logger";
import { FLUXGATE_SITE_ORIGIN } from "../workbench/contracts/site-urls";
import { gatewayGet, isKeyDead, type GatewayResponse } from "./gateway-client";
import type { StudioServiceError } from "./gateway-errors";
import { runAccountReadyHooks } from "./login-hooks";
import { compactDatabase, currentKey, currentOwner, deleteSetting, forgetRefusedKey, isApiKey, keyStorage, localAccounts, ownerOfKey, ownerOfUser, readSetting, reconnectReason, removeRetiredCredentials, signOutLocally, storeKey, writeSetting } from "./personal-key";
import { clearStoredRowKeys, disablePlatformRows, parseModels, syncPlatformRows, type PlatformModel } from "./platform-models";
import { isUsageAnswer, usageLimits, usageModels, usageOverview, usagePath, usageSummary, usageTrend, type UsageRange } from "./usage";

const LOG = "FluxgateIntegration";
const MODEL_REFRESH_MS = 3600 * 1e3;
const MODEL_FAILURE_SHARED_MS = 5e3;
/** After a failed model refresh: a few quick tries, then only the hourly one. */
const MODEL_RETRY_DELAYS_MS = [3e4, 12e4, 6e5];
const USAGE_CACHE_MS = 2e4;
const SUPPORT_CACHE_MS = 600 * 1e3;
const KEY_SUPPORT_CACHE = "fluxgate:support_cache";

// Every change of the account (connect, sign-out, key refused) starts a new epoch. Work that awaited
// something compares it before writing, so a late answer never brings back a state that has ended.
let epoch = 0;
let models: PlatformModel[] | null = null;
let modelsRefresh: { epoch: number; done: Promise<boolean> } | null = null;
let modelsFailed: { epoch: number; at: number } | null = null;
let modelTimer: NodeJS.Timeout | null = null;
let modelFailures = 0;
const usageCache = new Map<UsageRange, { at: number; body: any }>();
let supportCache: { at: number; data: SupportInfo } | null = null;

export interface AccountEvent {
  type: "connected" | "signed_out" | "key_refused";
  owner: string;
}
const accountListeners = new Set<(event: AccountEvent) => void>();

function onAccountChange(listener: (event: AccountEvent) => void): () => void {
  accountListeners.add(listener);
  return () => accountListeners.delete(listener);
}

function accountChanged(event: AccountEvent): void {
  for (const listener of accountListeners) {
    try {
      listener(event);
    } catch (err) {
      logTaskWarn(LOG, "account-listener-failed", { error: describeError(err) });
    }
  }
}

function startEpoch(): number {
  epoch++;
  models = null;
  modelFailures = 0;
  usageCache.clear();
  if (modelTimer) clearTimeout(modelTimer);
  modelTimer = null;
  return epoch;
}

const isLoggedIn = (): boolean => currentKey() !== null;

// ---- requests with the user's key ------------------------------------------------------------------------
/**
 * The gateway refused `key` at its entry. Forgets it (only if it is still the current one) and keeps whose
 * it was; the user is asked to connect again. Nothing is created or re-enabled on the user's behalf.
 */
async function reportKeyRefused(key: string, code: string): Promise<void> {
  const owner = currentOwner();
  if (!owner || !forgetRefusedKey(key)) return;
  startEpoch();
  logTaskWarn(LOG, "key-refused", { code });
  accountChanged({ type: "key_refused", owner });
  await disablePlatformRows();
}

async function getWithKey(path: string): Promise<GatewayResponse | null> {
  const key = currentKey();
  if (!key) return null;
  const res = await gatewayGet(path, { key });
  if (isKeyDead(res.entryError)) await reportKeyRefused(key, res.entryError);
  return res;
}

/** A model request of the app failed with `error`: act on what it says about the key or the model list. */
function noteGatewayError(error: StudioServiceError, key: string): void {
  if (error.reason === "AUTH_REQUIRED" && error.rawCode && isKeyDead(error.rawCode))
    void reportKeyRefused(key, error.rawCode).catch((err) => logTaskWarn(LOG, "key-refused-cleanup-failed", { error: describeError(err) }));
  else if (error.reason === "MODEL_UNAVAILABLE") void refreshModels();
}

// ---- models ------------------------------------------------------------------------------------------------
async function loadModels(forEpoch: number): Promise<boolean> {
  try {
    const res = await getWithKey("/v1/models");
    if (!res || forEpoch !== epoch) return false;
    const list = res.ok ? parseModels(res.body) : null;
    if (!list) {
      logTaskWarn(LOG, "models-failed", { status: res.status });
      return false;
    }
    if (!(await syncPlatformRows(list, () => forEpoch === epoch))) return false;
    models = list;
    logTaskProgress(LOG, "models-synced", { count: list.length });
    return true;
  } catch (err) {
    logTaskWarn(LOG, "models-failed", { error: describeError(err) });
    return false;
  }
}

/**
 * Read the model list again. Concurrent callers share one request; false when it failed (the old list stays).
 * Callers right after a failure share that answer too: the start of the app asks from several places, and each
 * failure of its own would put the next automatic try further off. `now`: the user asked for a new try.
 */
function refreshModels(now = false): Promise<boolean> {
  if (!isLoggedIn()) return Promise.resolve(false);
  if (modelsRefresh?.epoch === epoch) return modelsRefresh.done;
  if (!now && modelsFailed?.epoch === epoch && Date.now() - modelsFailed.at < MODEL_FAILURE_SHARED_MS) return Promise.resolve(false);
  const forEpoch = epoch;
  const done = loadModels(forEpoch).then((ok) => {
    if (modelsRefresh?.done === done) modelsRefresh = null;
    if (forEpoch === epoch) modelsFailed = ok ? null : { epoch, at: Date.now() };
    if (forEpoch === epoch) scheduleModelRefresh(ok);
    return ok;
  });
  modelsRefresh = { epoch: forEpoch, done };
  return done;
}

function scheduleModelRefresh(ok: boolean): void {
  const delay = ok ? MODEL_REFRESH_MS : MODEL_RETRY_DELAYS_MS[modelFailures] ?? MODEL_REFRESH_MS;
  modelFailures = ok ? 0 : modelFailures + 1;
  if (modelTimer) clearTimeout(modelTimer);
  modelTimer = setTimeout(() => void refreshModels(), delay);
  modelTimer.unref();
}

const currentModels = (): PlatformModel[] | null => models;

// ---- connecting and signing out ------------------------------------------------------------------------------
export type ConnectResult =
  | { ok: true }
  | { ok: false; code: "FORMAT" | "INVALID_KEY" | "UNREACHABLE" | "UNCONFIRMED" | "SUPERSEDED" }
  /** The key works, but whose local data to use is the user's choice (personal-key.ts). Nothing was stored. */
  | { ok: false; code: "CHOOSE_ACCOUNT"; accounts: { owner: string; hint: string | null; last_used_at: string; has_key: boolean }[] };

export interface ConnectOptions {
  account?: string;
  choose?: boolean;
  user?: string;
  /** Asked before anything is stored: false when the user cancelled meanwhile. */
  wanted?: () => boolean;
}

/** `account` in connectWithKey: start with empty local data. */
const NEW_ACCOUNT = "new";

/**
 * Connect with the key the user pasted. The gateway checks it first; a key that fails is not stored, and
 * no answer or log line repeats it. `account` is the user's answer to CHOOSE_ACCOUNT and always counts, also
 * for a key that belongs to another account here; `choose` asks that question again for a known key. `user` is the id on
 * the website when the key came from there: then the website says who it is, and the question is only asked when one of
 * the accounts here has never signed in that way. An account of another website user is neither offered nor accepted.
 */
async function connectWithKey(raw: unknown, { account, choose = false, user, wanted = () => true }: ConnectOptions = {}): Promise<ConnectResult> {
  const key = typeof raw === "string" ? raw.trim() : "";
  if (!isApiKey(key)) return { ok: false, code: "FORMAT" };
  const before = epoch;
  let res: GatewayResponse;
  try {
    res = await gatewayGet("/v1/usage", { key });
  } catch (err) {
    logTaskWarn(LOG, "connect-check-failed", { error: describeError(err) });
    return { ok: false, code: "UNREACHABLE" };
  }
  if (res.entryError) return { ok: false, code: "INVALID_KEY" };
  if (!res.ok || !isUsageAnswer(res.body)) {
    logTaskWarn(LOG, "connect-check-failed", { status: res.status });
    return { ok: false, code: "UNCONFIRMED" };
  }
  const superseded: ConnectResult = { ok: false, code: "SUPERSEDED" };
  if (before !== epoch || !wanted()) return superseded;

  const byKey = ownerOfKey(key);
  const byUser = user ? ownerOfUser(user) : null;
  const accounts = localAccounts().filter((a) => !user || !a.user || a.owner === byUser);
  // The key of an account that signed in as somebody else on the website does not say that it is the same person.
  const known = byUser ?? accounts.find((a) => a.owner === byKey)?.owner ?? null;
  const chosen = accounts.find((a) => a.owner === account)?.owner ?? null;
  if (accounts.length > 0 && !chosen && account !== NEW_ACCOUNT && (!known || choose || account !== undefined))
    return {
      ok: false,
      code: "CHOOSE_ACCOUNT",
      accounts: accounts.map((a) => ({ owner: a.owner, hint: a.keys.at(-1)?.hint ?? null, last_used_at: a.lastUsedAt, has_key: a.owner === known })).sort((a, b) => b.last_used_at.localeCompare(a.last_used_at))
    };
  let owner = account === NEW_ACCOUNT ? null : chosen ?? known;
  const mine = startEpoch();
  owner = storeKey(key, owner, user);
  await refreshModels();
  if (mine !== epoch) return superseded;
  await runAccountReadyHooks("login");
  accountChanged({ type: "connected", owner });
  logTaskProgress(LOG, "connected", {});
  return { ok: true };
}

/** Forget the key on this machine. It stays as it is on the website. */
async function logout(): Promise<void> {
  const owner = currentOwner();
  startEpoch();
  signOutLocally();
  if (owner) accountChanged({ type: "signed_out", owner });
  await disablePlatformRows();
  logTaskProgress(LOG, "signed-out", {});
}

/**
 * App start. A stored key means signed in, online or not: there is no session to restore. The model list
 * is read in the background; if the key was disabled meanwhile, that request finds out.
 */
async function resumeAccount(): Promise<void> {
  // First remove everything, then compact once: a value removed afterwards would stay readable in the file.
  const retired = removeRetiredCredentials();
  if ((await clearStoredRowKeys()) || retired) compactDatabase();
  if (!isLoggedIn()) return disablePlatformRows();
  void refreshModels();
  await runAccountReadyHooks("startup");
}

// ---- what the UI reads -----------------------------------------------------------------------------------------
function getFluxgateStatus() {
  const key = currentKey();
  const owner = currentOwner();
  return {
    logged_in: key !== null,
    account: key !== null ? { id: owner, username: `API 密钥 …${key.slice(-4)}`, email_masked: null, avatar_url: null } : null,
    /** Not signed out, but without a usable key: ask to connect again. The reason tells the user why. */
    reconnect: owner !== null && key === null,
    reconnect_reason: reconnectReason(),
    /** "session": the key cannot be kept safely here and has to be pasted again after a restart. */
    key_storage: keyStorage(),
    /** Accounts with local data on this computer. */
    local_accounts: localAccounts().length
  };
}

/** `read` applied to the usage answer; null when signed out or not available now. */
async function readUsage<T>(range: UsageRange, read: (body: any) => T, fresh = false): Promise<T | null> {
  const cached = usageCache.get(range);
  if (!fresh && cached && Date.now() - cached.at < USAGE_CACHE_MS) return read(cached.body);
  const forEpoch = epoch;
  try {
    const res = await getWithKey(usagePath(range));
    if (!res || forEpoch !== epoch) return null;
    if (!res.ok || !isUsageAnswer(res.body)) {
      logTaskWarn(LOG, "usage-failed", { status: res.status });
      return null;
    }
    usageCache.set(range, { at: Date.now(), body: res.body });
    return read(res.body);
  } catch (err) {
    logTaskWarn(LOG, "usage-failed", { error: describeError(err) });
    return null;
  }
}

const fetchOverview = (fresh = false) => readUsage("today", usageOverview, fresh);
const fetchLimits = () => readUsage("today", usageLimits);
const fetchUsageSummary = (range: UsageRange) => readUsage(range, (body) => usageSummary(body, range));
const fetchUsageTrend = (range: UsageRange) => readUsage(range, usageTrend);
const fetchUsageModels = (range: UsageRange) => readUsage(range, usageModels);

export interface SupportInfo {
  contact_info: string;
}

/** The site's contact text (public settings); the last known one when offline. */
async function fetchSupport(): Promise<SupportInfo> {
  if (supportCache && Date.now() - supportCache.at < SUPPORT_CACHE_MS) return supportCache.data;
  try {
    const res = await gatewayGet("/api/v1/settings/public");
    const site = res.ok ? res.body?.data ?? res.body : null;
    if (site && typeof site === "object") {
      const data = { contact_info: typeof site.contact_info === "string" ? site.contact_info.trim().slice(0, 500) : "" };
      supportCache = { at: Date.now(), data };
      writeSetting(KEY_SUPPORT_CACHE, JSON.stringify(data));
      return data;
    }
  } catch (err) {
    logTaskWarn(LOG, "support-failed", { error: describeError(err) });
  }
  try {
    const stored = JSON.parse(readSetting(KEY_SUPPORT_CACHE) ?? "null");
    if (typeof stored?.contact_info === "string") return { contact_info: stored.contact_info };
  } catch {
    deleteSetting(KEY_SUPPORT_CACHE);
  }
  return { contact_info: "" };
}

async function probeGatewayReachable(timeoutMs = 3500): Promise<{ reachable: boolean; status?: number; error?: string; certificate?: boolean }> {
  try {
    const { status } = await gatewayGet("/api/v1/settings/public", { timeoutMs });
    return status >= 500 ? { reachable: false, status, error: `HTTP ${status}` } : { reachable: true, status };
  } catch (err) {
    return { reachable: false, error: describeError(err), certificate: certificateFailure(err) !== null };
  }
}

const getGatewayBase = (): string => FLUXGATE_SITE_ORIGIN;

export {
  NEW_ACCOUNT, connectWithKey, currentModels, fetchLimits, fetchOverview, fetchSupport, fetchUsageModels, fetchUsageSummary, fetchUsageTrend,
  getFluxgateStatus, getGatewayBase, isLoggedIn, logout, noteGatewayError, onAccountChange, probeGatewayReachable, refreshModels,
  reportKeyRefused, resumeAccount
};
