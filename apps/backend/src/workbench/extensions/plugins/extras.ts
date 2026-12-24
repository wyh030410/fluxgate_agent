// The parts of a plugin beyond skills, agents, commands and command hooks: its options, the plugins it needs, language
// servers, and hooks of the types http, prompt and agent. Only reading and checking; nothing starts here.
import crypto from "node:crypto";
import { addUnknown, isObject5, str12 } from "./installer";
import { isRange } from "./version-range";

const digest = (value: unknown) => crypto.createHash("sha256").update(JSON.stringify(value)).digest("hex");
const USER_CONFIG = /\$\{user_config\.([A-Za-z_]\w*)\}/g;

// ── Options the user fills in (plugin.json `userConfig`) ─────────────────────────────────────────────────────────────
export type OptionType = "string" | "number" | "boolean" | "directory" | "file";
export interface PluginOption { key: string; type: OptionType; title: string; description?: string; required?: boolean; sensitive?: boolean; multiple?: boolean; default?: unknown; min?: number; max?: number; options?: string[] }
const TYPES: OptionType[] = ["string", "number", "boolean", "directory", "file"], MAX_OPTIONS = 50;
export const OPTION_TEXT_MAX = 1000, SECRET_TEXT_MAX = 4000;

/** null: not a declaration the engine would take. */
export function parseOptions(raw: unknown): PluginOption[] | null {
  if (!isObject5(raw)) return null;
  const out: PluginOption[] = [], entries = Object.entries(raw as Record<string, any>);
  if (entries.length > MAX_OPTIONS) return null;
  for (const [key, o] of entries) {
    if (!/^[A-Za-z_]\w{0,63}$/.test(key) || !isObject5(o) || !TYPES.includes(o.type)) return null;
    const list = Array.isArray(o.options) && o.type === "string" ? o.options.filter((v: unknown): v is string => typeof v === "string" && !!v && v.length <= 64).slice(0, 100) : [];
    const option: PluginOption = {
      key, type: o.type, title: str12(o.title, 200) ?? key, ...str12(o.description, 1000) ? { description: str12(o.description, 1000) } : {},
      ...o.required === true ? { required: true } : {}, ...o.sensitive === true ? { sensitive: true } : {}, ...o.multiple === true && o.type === "string" && o.sensitive !== true ? { multiple: true } : {},
      ...typeof o.min === "number" ? { min: o.min } : {}, ...typeof o.max === "number" ? { max: o.max } : {}, ...list.length ? { options: [...new Set<string>(list)] } : {}
    };
    if (o.default !== undefined && !option.sensitive && optionProblem(option, o.default) === null) option.default = o.default;
    out.push(option);
  }
  return out;
}
/** Why a value does not fit its option, or null. */
export function optionProblem(o: PluginOption, value: unknown): string | null {
  const text = (v: unknown) => typeof v !== "string" ? "invalid" : v.length > (o.sensitive ? SECRET_TEXT_MAX : OPTION_TEXT_MAX) ? "too_long"
    // The engine would read `${NAME}` in a value as a variable of its own environment.
    : /[\0\r\n]|\$\{/.test(v) ? "invalid" : o.options && !o.options.includes(v) ? "invalid" : null;
  if (o.type === "boolean") return typeof value === "boolean" ? null : "invalid";
  if (o.type === "number") return typeof value !== "number" || !Number.isFinite(value) ? "invalid" : o.min !== undefined && value < o.min || o.max !== undefined && value > o.max ? "out_of_range" : null;
  if (o.multiple) return !Array.isArray(value) || value.length > 50 ? "invalid" : value.map(text).find((p) => p) ?? null;
  return text(value);
}
/** `${user_config.KEY}` in a text; null when a key has no value (or is not in `values`). */
export function fillOptions(text: string, values: Record<string, unknown>): string | null {
  let whole = true;
  const out = text.replace(USER_CONFIG, (_m, key: string) => {
    const v = values[key];
    if (v === undefined) whole = false;
    return Array.isArray(v) ? v.join(",") : String(v ?? "");
  });
  return whole ? out : null;
}
export const usedOptions = (value: unknown): string[] => [...new Set([...JSON.stringify(value ?? null).matchAll(USER_CONFIG)].map((m) => m[1]))];

// ── Plugins it needs (`dependencies`) ────────────────────────────────────────────────────────────────────────────────
export interface PluginDependency { name: string; marketplace?: string; version?: string }
const NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
export function parseDependencies(raw: unknown): PluginDependency[] | null {
  if (!Array.isArray(raw) || raw.length > 20) return null;
  const out: PluginDependency[] = [];
  for (const d of raw) {
    const [name, marketplace] = typeof d === "string" ? d.split("@") : isObject5(d) ? [d.name, d.marketplace] : [], version = isObject5(d) ? d.version : undefined;
    if (typeof name !== "string" || !NAME.test(name) || marketplace !== undefined && (typeof marketplace !== "string" || !NAME.test(marketplace)) || version !== undefined && (typeof version !== "string" || !isRange(version))) return null;
    if (!out.some((o) => o.name === name)) out.push({ name, ...marketplace ? { marketplace } : {}, ...version ? { version } : {} });
  }
  return out;
}

// ── Language servers (`.lsp.json`, `lspServers`) ─────────────────────────────────────────────────────────────────────
export interface LspServer { id: string; name: string; languages: string[]; config: Record<string, unknown>; problem?: string }
/**
 * A server the engine starts itself, once the user agreed to its command. It inherits the engine's environment, where
 * `${NAME}` in any text would be filled in: only the plugin's folder and its options may be named that way.
 */
export function parseLspServers(ctx: any, raw: unknown, origin: string): void {
  if (!isObject5(raw)) return addUnknown(ctx, origin, "invalid_lsp_config");
  const map = isObject5((raw as any).lspServers) ? (raw as any).lspServers : raw;
  for (const [name, o] of Object.entries(map as Record<string, any>).slice(0, 50)) {
    const list: LspServer[] = ctx.components.lsp ??= [];
    if (!isObject5(o) || !NAME.test(name)) { addUnknown(ctx, `${origin}:${name}`, "invalid_lsp_config"); continue; }
    if (list.some((l) => l.name === name)) { addUnknown(ctx, `${origin}:${name}`, "duplicate_name"); continue; }
    const strings = (v: unknown) => isObject5(v) ? Object.fromEntries(Object.entries(v as object).filter(([, x]) => typeof x === "string")) as Record<string, string> : {};
    const ext = strings(o.extensionToLanguage), env = strings(o.env), num = (k: string) => typeof o[k] === "number" && Number.isFinite(o[k]) && o[k] >= 0 ? { [k]: o[k] } : {};
    const config: Record<string, unknown> = {
      command: str12(o.command, 500) ?? "", args: (Array.isArray(o.args) ? o.args : []).filter((a: unknown) => typeof a === "string").slice(0, 100), extensionToLanguage: ext, ...Object.keys(env).length ? { env } : {},
      ...isObject5(o.initializationOptions) ? { initializationOptions: o.initializationOptions } : {}, ...isObject5(o.settings) ? { settings: o.settings } : {}, ...num("startupTimeout"), ...num("shutdownTimeout"), ...num("maxRestarts")
    };
    const text = JSON.stringify(config), foreign = text.replace(USER_CONFIG, "").replace(/\$\{CLAUDE_PLUGIN_ROOT\}/g, "");
    const options: PluginOption[] = ctx.options ?? [];
    const problem = !config.command || !Object.keys(ext).length || Object.keys(ext).some((e) => !e.startsWith(".")) || text.length > 64 * 1024 ? "invalid_lsp_config"
      : o.transport !== undefined && o.transport !== "stdio" ? "lsp_transport" : foreign.includes("${") || Object.keys(env).some((k) => /^(ANTHROPIC|CLAUDE|FLUXGATE)/i.test(k)) ? "lsp_environment"
      // A secret would end up in a file the engine reads.
      : usedOptions(config).some((k) => options.find((p) => p.key === k)?.sensitive !== undefined) ? "lsp_secret" : undefined;
    list.push({ id: digest([name, config]), name, languages: [...new Set(Object.values(ext))].slice(0, 20), config, ...problem ? { problem } : {} });
  }
}

// ── Hooks that are not a shell command ───────────────────────────────────────────────────────────────────────────────
/** Events at which the engine asks a model (prompt, agent). */
export const MODEL_HOOK_EVENTS = new Set(["PreToolUse", "PostToolUse", "PostToolUseFailure", "PostToolBatch", "PermissionRequest", "UserPromptSubmit", "UserPromptExpansion", "Stop", "SubagentStop", "TaskCreated", "TaskCompleted"]);
export interface HookSpec { type: "http" | "prompt" | "agent"; [key: string]: unknown }
export function httpHookProblem(raw: unknown): string | null {
  let u: URL;
  try { u = new URL(String(raw)); } catch { return "url"; }
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname);
  return u.username || u.password || !(u.protocol === "https:" || u.protocol === "http:" && local) ? "url" : null;
}
/** The definition of an http, prompt or agent hook as it is kept, or why it cannot run. Unknown types: null. */
export function parseHookSpec(event: string, h: Record<string, any>): { spec?: HookSpec; text: string; problem?: string } | null {
  if (h.type === "http") {
    const url = str12(h.url, 2000) ?? "", headers = isObject5(h.headers) ? Object.entries(h.headers).filter(([k, v]) => /^[A-Za-z0-9-]{1,100}$/.test(k) && typeof v === "string" && !/[\r\n\0]/.test(v) && v.length <= 2000).slice(0, 30) : [];
    const allowed = (Array.isArray(h.allowedEnvVars) ? h.allowedEnvVars : []).filter((v: unknown): v is string => typeof v === "string" && /^[A-Za-z_]\w{0,100}$/.test(v)).slice(0, 30);
    const spec: HookSpec = { type: "http", url, ...headers.length ? { headers: Object.fromEntries(headers) } : {}, ...allowed.length ? { allowedEnvVars: allowed } : {} };
    return { spec, text: url, ...httpHookProblem(url) ? { problem: "url" } : typeof h.if === "string" ? { problem: "if" } : {} };
  }
  if (h.type !== "prompt" && h.type !== "agent") return null;
  const prompt = typeof h.prompt === "string" ? h.prompt.trim() : "";
  const spec: HookSpec = { type: h.type, prompt, ...str12(h.model, 100) && /^(?:haiku|sonnet|opus|claude-[A-Za-z0-9.\-[\]]+)$/.test(h.model) ? { model: h.model } : {}, ...str12(h.if, 500) ? { if: h.if } : {}, ...str12(h.statusMessage, 200) ? { statusMessage: h.statusMessage } : {}, ...typeof h.continueOnBlock === "boolean" ? { continueOnBlock: h.continueOnBlock } : {} };
  return { spec, text: prompt, ...!prompt || prompt.length > 8000 ? { problem: "prompt" } : !MODEL_HOOK_EVENTS.has(event) ? { problem: "event" } : {} };
}
/** The identity the user's consent holds for: everything the hook was defined by. */
export const hookSpecId = (event: string, matcher: string | null | undefined, spec: HookSpec) => digest([event, matcher ?? "", spec]);
