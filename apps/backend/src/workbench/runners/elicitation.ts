// An MCP server asks the user something in the middle of a tool call (elicitation). The request goes to the window as a
// permission request of kind "elicitation"; the answer comes back as texts and is turned into the values the schema asks for.

/** What the engine hands over (SDK `ElicitationRequest`). */
interface Request {
  serverName: string;
  message: string;
  mode?: "form" | "url";
  url?: string;
  elicitationId?: string;
  requestedSchema?: Record<string, unknown>;
}
export interface ElicitationField {
  name: string;
  type: "string" | "number" | "integer" | "boolean" | "choice" | "choices";
  title: string;
  description: string | null;
  required: boolean;
  default: string | null;
  options: { value: string; label: string }[];
  min: number | null;
  max: number | null;
  format: string | null;
}
export interface ElicitationInput {
  serverName: string;
  message: string;
  mode: "form" | "url";
  url: string | null;
  elicitationId: string | null;
  fields: ElicitationField[];
}
type Result = { action: "accept"; content?: Record<string, string | number | boolean | string[]> } | { action: "decline" } | { action: "cancel" };

const FIELDS_MAX = 50, OPTIONS_MAX = 200;
const str = (v: unknown, max: number): string | null => (typeof v === "string" && v ? v.slice(0, max) : null);
const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

function options(schema: any): { value: string; label: string }[] | null {
  const titled = schema.oneOf ?? schema.anyOf;
  const list: [any, any][] | null = Array.isArray(titled) ? titled.map((o: any): [any, any] => [o?.const, o?.title]) : Array.isArray(schema.enum) ? schema.enum.map((v: unknown, i: number): [any, any] => [v, schema.enumNames?.[i]]) : null;
  return list && list.filter(([v]) => typeof v === "string").slice(0, OPTIONS_MAX).map(([v, label]) => ({ value: v, label: str(label, 200) ?? v }));
}
/** The form as the window shows it, or null for one that it cannot show (nothing is asked then). */
export function elicitationInput(request: Request): ElicitationInput | null {
  const base = { serverName: String(request.serverName ?? "").slice(0, 200), message: String(request.message ?? "").slice(0, 4000), elicitationId: str(request.elicitationId, 200) };
  if (request.mode === "url") {
    try {
      const url = new URL(request.url ?? "");
      return /^https?:$/.test(url.protocol) && !url.username && !url.password ? { ...base, mode: "url", url: url.href.slice(0, 4000), fields: [] } : null;
    } catch {
      return null;
    }
  }
  const schema = (request.requestedSchema ?? {}) as { properties?: Record<string, any>; required?: unknown }, required = Array.isArray(schema.required) ? schema.required : [], fields: ElicitationField[] = [];
  const all = Object.entries(schema.properties ?? {});
  if (all.length > FIELDS_MAX) return null;
  for (const [name, p] of all) {
    if (!p || typeof p !== "object") return null;
    const several = p.type === "array", choices = several ? options(p.items ?? {}) : options(p);
    const type = several ? "choices" : choices ? "choice" : p.type;
    if (!["string", "number", "integer", "boolean", "choice", "choices"].includes(type) || (several && !choices)) return null;
    const given = p.default;
    fields.push({
      name,
      type,
      title: str(p.title, 200) ?? name,
      description: str(p.description, 1000),
      required: required.includes(name),
      default: several ? (Array.isArray(given) ? JSON.stringify(given.filter((v: unknown) => typeof v === "string")) : null) : given === undefined || given === null || typeof given === "object" ? null : String(given).slice(0, 4000),
      options: choices ?? [],
      min: num(several ? p.minItems : p.type === "string" ? p.minLength : p.minimum),
      max: num(several ? p.maxItems : p.type === "string" ? p.maxLength : p.maximum),
      format: str(p.format, 40)
    });
  }
  return { ...base, mode: "form", url: null, fields };
}

const FORMATS: Record<string, (v: string) => boolean> = {
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  uri: (v) => URL.canParse(v),
  date: (v) => /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)),
  "date-time": (v) => /^\d{4}-\d\d-\d\dT/.test(v) && !Number.isNaN(Date.parse(v))
};
/** The typed values for the server, or the name of the first field whose answer does not fit. */
export function elicitationContent(input: ElicitationInput, answers: Record<string, string> = {}): { ok: true; content: Record<string, string | number | boolean | string[]> } | { ok: false; field: string } {
  const content: Record<string, string | number | boolean | string[]> = {};
  for (const f of input.fields) {
    const raw = Object.hasOwn(answers, f.name) ? answers[f.name] : "", bad = { ok: false as const, field: f.name };
    const within = (n: number) => (f.min === null || n >= f.min) && (f.max === null || n <= f.max);
    if (raw === "" && f.type !== "choices") {
      if (f.required) return bad;
      continue;
    }
    if (f.type === "choices") {
      let list: unknown;
      try {
        list = JSON.parse(raw || "[]");
      } catch {
        return bad;
      }
      if (!Array.isArray(list) || new Set(list).size !== list.length || !list.every((v) => f.options.some((o) => o.value === v))) return bad;
      if (!list.length && !f.required) continue;
      if (!within(list.length) || !list.length) return bad;
      content[f.name] = list;
    } else if (f.type === "boolean") {
      if (raw !== "true" && raw !== "false") return bad;
      content[f.name] = raw === "true";
    } else if (f.type === "number" || f.type === "integer") {
      const n = Number(raw);
      if (!raw.trim() || !Number.isFinite(n) || (f.type === "integer" && !Number.isInteger(n)) || !within(n)) return bad;
      content[f.name] = n;
    } else {
      if (f.type === "choice" ? !f.options.some((o) => o.value === raw) : !within(raw.length) || (f.format !== null && FORMATS[f.format]?.(raw) === false)) return bad;
      content[f.name] = raw;
    }
  }
  return { ok: true, content };
}

/** Our answer as the engine's: only an answer with checked content accepts, a stopped turn cancels. */
export function elicitationResult(answer: { behavior: string; interrupt?: boolean; updatedInput?: { content?: unknown } }): Result {
  if (answer.behavior !== "allow") return { action: answer.interrupt ? "cancel" : "decline" };
  const content = answer.updatedInput?.content;
  return content && typeof content === "object" ? { action: "accept", content: content as Record<string, string> } : { action: "decline" };
}
