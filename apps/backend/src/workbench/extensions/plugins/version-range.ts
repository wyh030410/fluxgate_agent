// The version ranges a plugin may ask for in a plugin it needs: the common part of node's notation (^1.2, ~1.2.3, >=1 <3,
// 1.x, 1.0 - 2.0, a || b). Own code, because the backend has no dependency on a package for it.
type Version = [number, number, number, string];
const PART = String.raw`(?:\d+|[xX*])`, FORM = new RegExp(`^[v=\\s]*(${PART})(?:\\.(${PART}))?(?:\\.(${PART}))?(?:-([0-9A-Za-z.-]+))?(?:\\+[0-9A-Za-z.-]+)?$`);

export function parseVersion(text: string): Version | null {
  const m = /^[v=\s]*(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(text.trim());
  return m ? [Number(m[1]), Number(m[2]), Number(m[3]), m[4] ?? ""] : null;
}
export function compareVersions(a: Version, b: Version): number {
  for (const i of [0, 1, 2] as const) if (a[i] !== b[i]) return a[i] - b[i];
  if (a[3] === b[3]) return 0;
  // A pre-release comes before its release.
  if (!a[3] || !b[3]) return a[3] ? -1 : 1;
  const x = a[3].split("."), y = b[3].split(".");
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    if (x[i] === y[i]) continue;
    if (x[i] === undefined || y[i] === undefined) return x[i] === undefined ? -1 : 1;
    const n = /^\d+$/.test(x[i]), m = /^\d+$/.test(y[i]);
    return n && m ? Number(x[i]) - Number(y[i]) : n !== m ? n ? -1 : 1 : x[i] < y[i] ? -1 : 1;
  }
  return 0;
}
type Bound = { op: ">=" | ">" | "<" | "<="; v: Version };
/** One comparator as bounds, or null when it is not a form we read. */
function bounds(text: string): Bound[] | null {
  const m = /^(\^|~>?|>=|<=|>|<|=)?\s*(.*)$/.exec(text)!, op = m[1] ?? "", f = FORM.exec(m[2]);
  if (!f) return null;
  const num = [f[1], f[2], f[3]].map((p) => (p === undefined || /[xX*]/.test(p) ? null : Number(p))), known = num.findIndex((n) => n === null), count = known < 0 ? 3 : known;
  const low: Version = [count > 0 ? num[0]! : 0, count > 1 ? num[1]! : 0, count > 2 ? num[2]! : 0, count === 3 ? f[4] ?? "" : ""];
  // The first version after everything that starts with the first `n` numbers ("-0": nor its pre-releases).
  const after = (n: number): Version => n <= 1 ? [low[0] + 1, 0, 0, "0"] : n === 2 ? [low[0], low[1] + 1, 0, "0"] : [low[0], low[1], low[2] + 1, "0"];
  if (count === 0) return op === "<" || op === ">" ? null : [];
  if (op === ">") return count === 3 ? [{ op: ">", v: low }] : [{ op: ">=", v: after(count) }];
  if (op === ">=") return [{ op: ">=", v: low }];
  if (op === "<") return [{ op: "<", v: low }];
  if (op === "<=") return count === 3 ? [{ op: "<=", v: low }] : [{ op: "<", v: after(count) }];
  if (op === "^") return [{ op: ">=", v: low }, { op: "<", v: after(low[0] > 0 || count === 1 ? 1 : low[1] > 0 || count === 2 ? 2 : 3) }];
  if (op.startsWith("~")) return [{ op: ">=", v: low }, { op: "<", v: after(Math.min(count, 2)) }];
  return count === 3 ? [{ op: ">=", v: low }, { op: "<=", v: low }] : [{ op: ">=", v: low }, { op: "<", v: after(count) }];
}
function sets(range: string): Bound[][] | null {
  const out: Bound[][] = [];
  for (const part of range.split("||")) {
    const hyphen = /^\s*(\S+)\s+-\s+(\S+)\s*$/.exec(part), words = hyphen ? [`>=${hyphen[1]}`, `<=${hyphen[2]}`] : part.trim().replace(/(\^|~>?|>=|<=|>|<|=)\s+/g, "$1").split(/\s+/).filter(Boolean), all = words.map(bounds);
    if (all.some((b) => !b)) return null;
    out.push((all as Bound[][]).flat());
  }
  return out;
}
export const isRange = (range: string) => range.length <= 200 && sets(range) !== null;
export function satisfies(version: string, range: string): boolean {
  const v = parseVersion(version), any = sets(range);
  if (!v || !any) return false;
  return any.some((set) => set.every((b) => { const c = compareVersions(v, b.v); return b.op === ">=" ? c >= 0 : b.op === ">" ? c > 0 : b.op === "<" ? c < 0 : c <= 0; })
    // As in node: a pre-release is only meant when the range names one of the same release.
    && (!v[3] || set.some((b) => b.v[3] && b.v[3] !== "0" && b.v[0] === v[0] && b.v[1] === v[1] && b.v[2] === v[2])));
}
