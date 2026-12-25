// "Advanced": the keys of Claude Code's settings.json a user may set here as text. Only keys that change how Claude
// writes and what it is sent, and only those whose effect was seen with the bundled engine (advanced-settings.test.mjs).
// Everything else is refused with the reason, never dropped silently.
type Check = (value: unknown) => boolean;
const text = (max: number): Check => (v) => typeof v === "string" && v.length <= max && !v.includes("\0");
const flag: Check = (v) => typeof v === "boolean";
const number = (min: number, max: number, whole = true): Check => (v) => typeof v === "number" && v >= min && v <= max && (!whole || Number.isInteger(v));
const object = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** `form` tells the user what belongs there. */
export const ADVANCED_KEYS: Record<string, { check: Check; form: string }> = {
  language: { check: (v) => text(100)(v) && !/[\r\n]/.test(v as string), form: "\"chinese\"" },
  attribution: { check: (v) => flag(v) || object(v) && Object.entries(v).every(([k, x]) => ["commit", "pr"].includes(k) && text(1000)(x)), form: "true | false | { \"commit\": \"…\", \"pr\": \"…\" }" },
  includeCoAuthoredBy: { check: flag, form: "true | false" },
  includeGitInstructions: { check: flag, form: "true | false" },
  claudeMdExcludes: { check: (v) => Array.isArray(v) && v.length <= 50 && v.every((x) => text(500)(x) && x), form: "[\"**/CLAUDE.md\"]" },
  bashOutputMaxChars: { check: number(4000, 128_000), form: "4000 – 128000" },
  skillListingMaxDescChars: { check: number(1, 10_000), form: "1 – 10000" },
  skillListingBudgetFraction: { check: number(0.0001, 0.2, false), form: "0.0001 – 0.2" },
  disableBundledSkills: { check: flag, form: "true | false" },
  disableSkillShellExecution: { check: flag, form: "true | false" },
  autoCompactEnabled: { check: flag, form: "true | false" },
  autoCompactWindow: { check: number(100_000, 1_000_000), form: "100000 – 1000000" },
  promptCacheTtl: { check: (v) => v === "5m" || v === "1h", form: "\"5m\" | \"1h\"" }
};
export type Refusal = "address" | "credentials" | "commands" | "permissions" | "elsewhere" | "unknown" | "value";
const REFUSED: [Refusal, RegExp][] = [
  // Where requests go and what they are signed with belongs to the account.
  ["credentials", /^(?:apiKeyHelper|proxyAuthHelper|aws|gcp|otelHeadersHelper|primaryApiKey|customApiKeyResponses)|(?:api[_-]?key|token|secret|password)$/i],
  ["address", /^(?:env|forceLogin|modelOverrides|allowedProviders|gateway|remote|sshConfigs|sshHostCommands|downloadsMirrorUrl|allowNestedModelAccess)|(?:base_?url|endpoint|proxy)$/i],
  ["commands", /^(?:hooks|statusLine|subagentStatusLine|fileSuggestion|processWrapper|policyHelper|defaultShell|mcpServers|enabledPlugins|pluginConfigs|prependPlugins|appendPlugins|.*Marketplaces|.*McpServers|.*McpjsonServers|worktree|sandbox|disableAllHooks|allow.*Hooks?.*|.*HttpHook.*)$/i],
  ["permissions", /^(?:permissions|allow|deny|ask|autoMode|disableAutoMode|skip.*Prompt|skipWebFetchPreflight|crossSessionInbound|allowManaged.*|strictPluginOnlyCustomization|autoMemory.*|useAutoModeDuringPlan)$/i],
  ["elsewhere", /^(?:model|fallbackModel|availableModels|effortLevel|maxEffortLevel|modelSettings|alwaysThinkingEnabled|outputStyle|skillOverrides|promptSuggestionEnabled|cleanupPeriodDays|ultracode|theme|editorMode|viewMode|agent|disableWorkflows|enableWorkflows|autoUpdatesChannel)$/]
];
export interface Problem { key: string; reason: Refusal; form?: string }

export function advancedProblems(value: Record<string, unknown>): Problem[] {
  return Object.entries(value).flatMap(([key, v]): Problem[] => {
    const known = Object.hasOwn(ADVANCED_KEYS, key) ? ADVANCED_KEYS[key] : null;
    if (known) return known.check(v) ? [] : [{ key, reason: "value", form: known.form }];
    return [{ key: key.slice(0, 100), reason: REFUSED.find(([, re]) => re.test(key))?.[0] ?? "unknown" }];
  });
}
/** What the user typed. `line`: where it stops being JSON. */
export function parseAdvanced(source: string): { settings: Record<string, unknown> | null; problems: Problem[]; syntax: boolean; line: number | null } {
  const bad = (line: number | null) => ({ settings: null, problems: [], syntax: true, line });
  if (!source.trim()) return { settings: {}, problems: [], syntax: false, line: null };
  let value: unknown;
  try {
    value = JSON.parse(source.replace(/^\uFEFF/, ""));
  } catch (err) {
    const message = String((err as Error).message), at = /line (\d+)/.exec(message)?.[1], pos = /position (\d+)/.exec(message)?.[1];
    return bad(at ? Number(at) : pos ? source.slice(0, Number(pos)).split("\n").length : null);
  }
  if (!object(value)) return bad(1);
  const { $schema: _schema, ...settings } = value;
  return { settings, problems: advancedProblems(settings), syntax: false, line: null };
}
/** The check of the stored setting: the same rules, whoever writes it. */
export const advancedSettingsCheck = (value: unknown, at: string): string | null =>
  !object(value) ? `${at}: expected an object` : advancedProblems(value).length ? `${at}: ${advancedProblems(value).map((p) => p.key).join(", ")} not allowed` : null;
