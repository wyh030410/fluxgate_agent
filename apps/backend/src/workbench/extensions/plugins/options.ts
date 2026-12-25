// The values a user gave a plugin's options. Secret ones are stored encrypted with the desktop key, like those of MCP
// servers; they never go back to the interface, into files the engine reads, or into a log.
import { derivePurposeKey, envSecretKeyProvider, openSecret, sealSecret } from "../../credentials/crypto";
import { nowIso } from "../../contracts/common";
import { WorkbenchError } from "../../errors";
import { optionProblem, type PluginOption } from "./extras";

interface Db { prepare(sql: string): { get(...a: unknown[]): any; all(...a: unknown[]): any[]; run(...a: unknown[]): any } }
interface Plugin { id: string; options: PluginOption[] }
export interface OptionValues { plain: Record<string, unknown>; secret: Record<string, string>; rev: string }
const invalid = (field: string, reason: string) => new WorkbenchError("INVALID_COMMAND", `option ${field}: ${reason}`, { hint: `plugin_option_${reason}`, detail: JSON.stringify([{ field, reason }]) } as any);

export class PluginOptions {
  constructor(private db: Db, private secretKey: () => Buffer | null = envSecretKeyProvider() as () => Buffer | null) {}
  private key() {
    const master = this.secretKey();
    return master ? derivePurposeKey(master, "plugin-option-secret") : null;
  }
  private row(id: string): { values: Record<string, unknown>; secrets: Record<string, string>; rev: string } {
    const r = this.db.prepare("SELECT * FROM workbench_plugin_options WHERE plugin_id = ?").get(id);
    return r ? { values: JSON.parse(r.values_json), secrets: JSON.parse(r.secrets_json), rev: r.updated_at } : { values: {}, secrets: {}, rev: "" };
  }
  /** What the plugin gets. A value that no longer fits its option counts as not given. */
  values(plugin: Plugin): OptionValues {
    const { values, secrets, rev } = this.row(plugin.id), out: OptionValues = { plain: {}, secret: {}, rev };
    if (!plugin.options.length) return out;
    const key = this.key();
    for (const o of plugin.options) {
      if (o.sensitive) {
        const v = secrets[o.key] && key ? openSecret(secrets[o.key], key, `plugin|${plugin.id}|${o.key}`) as string | null : null;
        if (v !== null) out.secret[o.key] = v;
      } else {
        const v = values[o.key] !== undefined && optionProblem(o, values[o.key]) === null ? values[o.key] : o.default;
        if (v !== undefined) out.plain[o.key] = v;
      }
    }
    return out;
  }
  /** For the form: never a secret, only whether there is one. */
  view(plugin: Plugin) {
    const { plain, secret } = this.values(plugin);
    return plugin.options.map((o) => ({ ...o, value: o.sensitive ? null : plain[o.key] ?? null, set: o.sensitive ? o.key in secret : o.key in plain }));
  }
  missing(plugin: Plugin): string[] {
    if (!plugin.options.some((o) => o.required)) return [];
    const { plain, secret } = this.values(plugin), empty = (v: unknown) => v === undefined || v === "" || Array.isArray(v) && !v.length;
    return plugin.options.filter((o) => o.required && empty(o.sensitive ? secret[o.key] : plain[o.key])).map((o) => o.title);
  }
  /** `null` takes a value away; a key that is not named keeps its value. */
  set(plugin: Plugin, input: Record<string, unknown>) {
    const { values, secrets } = this.row(plugin.id);
    for (const [name, value] of Object.entries(input)) {
      const o = plugin.options.find((p) => p.key === name);
      if (!o) throw invalid(name, "unknown");
      const target: Record<string, unknown> = o.sensitive ? secrets : values;
      if (value === null || value === "") { delete target[name]; continue; }
      const problem = optionProblem(o, value);
      if (problem) throw invalid(name, problem);
      if (!o.sensitive) { values[name] = value; continue; }
      const key = this.key();
      if (!key) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "secret store unavailable (no master key)", { hint: "secret_store_unavailable" });
      secrets[name] = sealSecret(value as string, key, `plugin|${plugin.id}|${name}`);
    }
    this.save(plugin.id, values, secrets);
  }
  /** After an update: values without an option, and secrets whose option is no longer one (they must not turn up as plain text). */
  prune(plugin: Plugin) {
    const { values, secrets } = this.row(plugin.id), keep = (list: Record<string, any>, secret: boolean) => Object.fromEntries(Object.entries(list).filter(([k]) => plugin.options.some((o) => o.key === k && !!o.sensitive === secret)));
    if (Object.keys(values).length + Object.keys(secrets).length) this.save(plugin.id, keep(values, false), keep(secrets, true));
  }
  private save(id: string, values: unknown, secrets: unknown) {
    this.db.prepare("INSERT INTO workbench_plugin_options (plugin_id, values_json, secrets_json, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(plugin_id) DO UPDATE SET values_json = excluded.values_json, secrets_json = excluded.secrets_json, updated_at = excluded.updated_at").run(id, JSON.stringify(values), JSON.stringify(secrets), `${nowIso()}#${Math.random().toString(36).slice(2, 8)}`);
  }
  remove(id: string) {
    this.db.prepare("DELETE FROM workbench_plugin_options WHERE plugin_id = ?").run(id);
  }
}
