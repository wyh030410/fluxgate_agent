// The models the user's key may use (GET /v1/models), and the "platform" rows made from them in
// aiServiceConfigs. Claude text models only.
import { eq } from "drizzle-orm";
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { isPlatformConfigSettings } from "../utils/provider-lock";
import { now } from "../utils/response";
import { FLUXGATE_SITE_ORIGIN } from "../workbench/contracts/site-urls";
import { currentKey } from "./personal-key";

const configs = schema_exports.aiServiceConfigs;
const MODEL_ID_RE = /^claude[A-Za-z0-9_.:-]{1,120}$/;
const DEFAULT_PRIORITY = 110;
const OTHER_PRIORITY = 100;

export interface PlatformModel {
  id: string;
  label: string;
}

function parseModels(body: any): PlatformModel[] | null {
  if (!Array.isArray(body?.data)) return null;
  const models = new Map<string, PlatformModel>();
  for (const m of body.data) {
    if (typeof m?.id !== "string" || !MODEL_ID_RE.test(m.id)) continue;
    models.set(m.id, { id: m.id, label: typeof m.display_name === "string" && m.display_name.trim() ? m.display_name.trim().slice(0, 120) : m.id });
  }
  return [...models.values()];
}

/** Used when the user chose no model: the newest Sonnet, else the newest of what there is. The list has no default of its own. */
function defaultModelId(models: PlatformModel[]): string | null {
  const newest = (ids: string[]) => [...ids].sort((a, b) => b.localeCompare(a, "en", { numeric: true }))[0];
  const ids = models.map((m) => m.id);
  return newest(ids.filter((id) => id.startsWith("claude-sonnet-"))) ?? newest(ids) ?? null;
}

const platformRows = async () => (await db.select().from(configs)).filter((row: any) => isPlatformConfigSettings(row.settings));

/**
 * The config as used for a request: a platform row gets the user's key from memory and the site's address.
 * The address in the row may be of an earlier site; the key must not go there.
 */
function withPlatformKey<T extends { settings?: string | null; apiKey: string; baseUrl: string }>(row: T): T {
  return isPlatformConfigSettings(row.settings) ? { ...row, apiKey: currentKey() ?? "", baseUrl: FLUXGATE_SITE_ORIGIN } : row;
}

function modelIdOf(settings: string | null): string | null {
  try {
    return JSON.parse(settings ?? "{}").catalog_id ?? null;
  } catch {
    return null;
  }
}

/** Remove keys earlier versions stored in the platform rows. True when there were some. */
async function clearStoredRowKeys(): Promise<boolean> {
  const rows = (await platformRows()).filter((row: any) => row.apiKey);
  for (const row of rows) await db.update(configs).set({ apiKey: "", updatedAt: now() }).where(eq(configs.id, row.id));
  return rows.length > 0;
}

/** Switch off every platform row except the ones in `keep` (and blank the key copies earlier versions wrote). */
async function disablePlatformRows(keep: ReadonlySet<number> = new Set()): Promise<void> {
  for (const row of await platformRows())
    if (!keep.has(row.id) && (row.isActive || row.apiKey)) await db.update(configs).set({ isActive: false, apiKey: "", updatedAt: now() }).where(eq(configs.id, row.id));
}

/**
 * Make the platform rows match `models`. isCurrent() is checked before every write (each follows an
 * await), so a sync that a sign-out overtook stops instead of switching rows on again; false then.
 */
async function syncPlatformRows(models: PlatformModel[], isCurrent: () => boolean): Promise<boolean> {
  const existing = new Map<string, number>((await platformRows()).map((row: any): [string, number] => [`${row.serviceType}:${row.provider}:${modelIdOf(row.settings)}`, row.id]));
  const preferred = defaultModelId(models);
  const kept = new Set<number>();
  for (const model of models) {
    if (!isCurrent()) return false;
    const values = {
      serviceType: "text",
      provider: "anthropic",
      name: model.label,
      baseUrl: FLUXGATE_SITE_ORIGIN,
      apiKey: "", // never stored here: withPlatformKey() adds it when the row is used
      model: JSON.stringify([model.id]),
      priority: model.id === preferred ? DEFAULT_PRIORITY : OTHER_PRIORITY,
      isActive: true,
      settings: JSON.stringify({ platform: true, catalog_id: model.id }),
      updatedAt: now()
    };
    const id: number | undefined = existing.get(`text:anthropic:${model.id}`);
    if (id !== undefined) {
      kept.add(id);
      await db.update(configs).set(values).where(eq(configs.id, id));
    } else {
      const [row] = await db.insert(configs).values({ ...values, createdAt: now() }).returning({ id: configs.id });
      kept.add(Number(row.id));
    }
  }
  if (!isCurrent()) return false;
  await disablePlatformRows(kept);
  return isCurrent();
}

export { clearStoredRowKeys, defaultModelId, disablePlatformRows, parseModels, syncPlatformRows, withPlatformKey };
