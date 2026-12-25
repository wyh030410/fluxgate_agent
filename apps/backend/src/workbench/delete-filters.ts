/**
 * What a filter between a listing and a delete lets through: the tests of `find`, `grep` and `Where-Object`. A test is
 * asked about single paths, so a filter that names a system folder is told from one that names some files of the user,
 * and one that every item passes from one that leaves some.
 */
import { UNKNOWN, afterGroup, afterQuote } from "./shell-read";

/** `folder`: one of the folders that are looked after; other paths are made up. */
export type Entry = { path: string; folder?: boolean };
/** Whether something may pass, and whether it may fail. `doubt`: what the command does not tell counts as a yes. */
export type Test = { yes: (e: Entry, doubt?: boolean) => boolean; no: (e: Entry, doubt?: boolean) => boolean };

/** Size, date, owner and whatever else the text does not tell. */
export const ANY: Test = { yes: () => true, no: () => true };
const NONE: Test = { yes: () => false, no: () => true };
export const not = (t: Test): Test => ({ yes: t.no, no: t.yes });
export const all = (list: Test[]): Test => list.length === 1 ? list[0] : { yes: (e, d) => list.every((t) => t.yes(e, d)), no: (e, d) => list.some((t) => t.no(e, d)) };
export const any = (list: Test[]): Test => list.length === 1 ? list[0] : { yes: (e, d) => list.some((t) => t.yes(e, d)), no: (e, d) => list.every((t) => t.no(e, d)) };
/** `match` gives null when the command does not tell. */
const leaf = (match: (e: Entry) => boolean | null): Test => ({ yes: (e, d) => match(e) ?? !!d, no: (e) => match(e) !== true });

/** Names no filter has in mind: when all of them pass, everything does. */
const SAMPLES = ["qj7", "Qz-4.vxw", "_w9 kq"];
export const passesEverything = (test: Test, print: (name: string) => string) => SAMPLES.every((n) => test.yes({ path: print(n) }));

/** Whether a name pattern leaves only some of the names: it has letters or digits outside character classes. */
const tells = (pattern: string) => pattern.includes(UNKNOWN) || !/\(\?<?!/.test(pattern) && !/^\^?\[[!^]/.test(pattern) && /[\p{L}\p{N}]/u.test(pattern.replace(/\\[a-z]/gi, "").replace(/\[[^\]]*\]/g, ""));
const base = (p: string) => p.replace(/[\\/]+$/, "").split(/[\\/]/).pop() ?? "";
/** One way of writing a path, for comparing. */
const same = (p: string) => p.replace(/\\/g, "/").replace(/^\/(?:mnt\/|cygdrive\/)?([a-z])(?=\/|$)/i, "$1:");
function regex(source: string, flags = "i"): RegExp | null {
  try {
    return new RegExp(source, flags);
  } catch {
    return null;
  }
}
/** `*`, `?` and `[...]` of shells, `find` and -like. */
const glob = (pattern: string) => regex(`^${pattern.replace(/\[([!^]?)([^\]]*)\]|[\\^$.|+(){}[\]*?]/g, (c, no, set) => set !== undefined ? `[${no ? "^" : ""}${set.replace(/[\\[\]]/g, "\\$&")}]` : c === "*" ? ".*" : c === "?" ? "." : `\\${c}`)}$`, "is");
/** Any of the patterns: a glob, a regular expression or the exact text. */
function pattern(values: string[], kind: "glob" | "regex" | "exact", subject: (e: Entry) => string[], paths = false): Test {
  if (kind !== "exact" && !values.every(tells)) return ANY;
  const checks = values.map((v) => {
    if (v.includes(UNKNOWN)) return null;
    if (kind === "regex") { const r = regex(v); return r && ((s: string) => r.test(s) || paths && (r.test(s.replace(/\//g, "\\")) || same(s).toLowerCase().includes(same(v).toLowerCase()))); }
    if (kind === "glob") { const r = glob(paths ? same(v) : v); return r && ((s: string) => r.test(paths ? same(s) : s)); }
    const wanted = (paths ? same(v) : v).toLowerCase();
    return (s: string) => (paths ? same(s) : s).toLowerCase() === wanted;
  });
  return leaf((e) => { const texts = subject(e); return checks.some((c) => c && texts.some(c)) || (checks.includes(null) ? null : false); });
}

/** The tests of `find`. What stands after the delete no longer counts, and what is left out (-prune) is not deleted. */
export function findTests(tests: string[]): Test {
  let i = 0, over = false;
  const or = (): Test => {
    const before = over, ways = [and()];
    let after = over;
    while (/^(-o|-or|,)$/.test(tests[i] ?? "")) i++, over = before, ways.push(and()), after ||= over;
    return over = after, any(ways);
  };
  const and = (): Test => {
    const list: Test[] = [];
    let pruned = false;
    while (i < tests.length && !/^(-o|-or|,|\))$/.test(tests[i])) {
      const before = over;
      if (tests[i] === "-prune") pruned = true;
      const t = one();
      if (!before && t !== ANY) list.push(t);
    }
    return pruned && !over && /^-or?$/.test(tests[i] ?? "") ? NONE : list.length ? all(list) : ANY;
  };
  const one = (): Test => {
    const t = tests[i++];
    if (t === undefined) return ANY;
    if (/^(!|-not)$/.test(t)) return not(one());
    if (t === "(") { const inner = or(); return i++, inner; }
    if (t === "-empty") return NONE;
    if (t === "-type") return /d/.test(tests[i++] ?? "d") ? ANY : leaf((e) => !e.folder);
    if (/^-(exec|execdir|ok|okdir)$/.test(t)) {
      const from = i;
      while (i < tests.length && !/^(;|\+)$/.test(tests[i])) i++;
      if (DELETES.test(`${tests.slice(from, i++).join(" ")} `)) over = true;
    } else if (t === "-delete") over = true;
    else if (/^-i?name$/.test(t)) return pattern([tests[i++] ?? ""], "glob", (e) => [base(e.path)]);
    else if (/^-i?(path|wholename)$/.test(t)) return pattern([tests[i++] ?? ""], "glob", (e) => [e.path], true);
    else if (/^-i?regex$/.test(t)) return pattern([`^(?:${basic(tests[i++] ?? "")})$`], "regex", (e) => [e.path]);
    return ANY;
  };
  return or();
}
/** The command of `find -exec` that deletes. */
export const DELETES = /(^|[\s/;&|'"])(g?rm|unlink|shred)\s/;
/** `\(`, `\)` and `\|` of basic regular expressions. */
const basic = (source: string) => source.replace(/\\([(){}|])/g, "$1");

/** `words`: what stands after grep, with the values filled in. */
export function grepTest(words: string[]): Test {
  const flags = words.filter((w) => /^-./.test(w)).join(" "), at = words.findIndex((w) => /^(-\w*e|--regexp)$/.test(w)), text = (at < 0 ? words.find((w) => !w.startsWith("-")) : words[at + 1]) ?? "";
  const source = /(^|\s)-\w*F/.test(flags) ? text.replace(/[\\^$.|?*+()[\]{}]/g, "\\$&") : /(^|\s)-\w*[EP]|--extended|--perl/.test(flags) ? text : basic(text);
  const test = !tells(source) ? ANY : pattern([source], "regex", (e) => [e.path], true);
  return /(^|\s)(-\w*v|--invert)/.test(flags) ? not(test) : test;
}

/** The parts between `-and` / `-or`, outside quotes and brackets. */
function between(t: string, word: RegExp): string[] {
  const out: string[] = [];
  let from = 0;
  for (let i = 0; i < t.length; i++) {
    const hit = t[i] === "-" && word.exec(t.slice(i, i + 5));
    if (/["']/.test(t[i])) i = afterQuote(t, i, "ps") - 1;
    else if (/[({[]/.test(t[i])) i = afterGroup(t, i, "ps") - 1;
    else if (hit) out.push(t.slice(from, i)), from = i + hit[0].length, i = from - 1;
  }
  return [...out, t.slice(from)];
}
const PROPERTY = /^(name|pschildname|basename|extension|fullname|pspath|path|directory|directoryname|parent|psparentpath|tostring|trim|tolower|toupper)$/i;
/** The property an item is judged by; null when it is none of its name or place. */
function subjectOf(members: string): { of: (e: Entry) => string[]; paths: boolean } | null {
  const list = members.replace(/\(\)/g, "").split(".").filter(Boolean);
  if (!list.every((m) => PROPERTY.test(m))) return null;
  const paths = !list.some((m) => /^(name|pschildname|basename|extension)$/i.test(m));
  return { paths, of: (e) => {
    let value = e.path;
    for (const m of list) {
      if (/^(name|pschildname)$/i.test(m)) value = base(value);
      else if (/^basename$/i.test(m)) value = base(value).replace(/(?!^)\.[^.]*$/, "");
      else if (/^extension$/i.test(m)) value = /(?!^)\.[^.]*$/.exec(base(value))?.[0] ?? "";
      else if (/^(directory|directoryname|parent|psparentpath)$/i.test(m)) value = value.replace(/[\\/]+[^\\/]*$/, "");
    }
    return list.length ? [value] : [value, base(value)];
  } };
}
/** The test of `Where-Object`, as text; `expand` gives the values of an expression. */
export function whereTest(text: string, expand: (raw: string) => string[], depth = 0): Test {
  const t = text.trim();
  if (depth > 40) return ANY;
  if (/^[({]/.test(t) && afterGroup(t, 0, "ps") >= t.length) return whereTest(t.slice(1, -1), expand, depth + 1);
  for (const [word, join] of [[/^-or\b/i, any], [/^-and\b/i, all]] as const) {
    const parts = between(t, word);
    if (parts.length > 1) return join(parts.map((p) => whereTest(p, expand, depth + 1)));
  }
  const no = /^(?:!|-not\b)/i.exec(t);
  if (no) return not(whereTest(t.slice(no[0].length), expand, depth + 1));
  if (/^\$(?:_|psitem)\.length\s+-eq\s+0$/i.test(t)) return NONE;
  // $_.Name.StartsWith('x')
  const method = /^\$(?:_|psitem)([\w.()]*)\.(startswith|endswith|contains)(?=\()/i.exec(t);
  if (method) {
    const subject = subjectOf(method[1]), arg = expand(t.slice(method[0].length + 1, afterGroup(t, method[0].length, "ps") - 1)).slice(0, 1).map((v) => v.replace(/[*?[]/g, "?"));
    return subject ? pattern(arg.map((v) => /^starts/i.test(method[2]) ? `${v}*` : /^ends/i.test(method[2]) ? `*${v}` : `*${v}*`), "glob", subject.of, subject.paths) : ANY;
  }
  const plain = /^(?:\$(?:_|psitem)(?![\w:])|(?=[a-z]))([\w.()]*)\s*-[ci]?(not|n)?(eq|e|like|match|in)\s+(?=\S)/i.exec(t), turned = plain ? null : /\s-[ci]?(not)?(contains|eq)\s+\$(?:_|psitem)([\w.()]*)$/i.exec(t);
  const subject = subjectOf(plain?.[1] ?? turned?.[3] ?? "?");
  if (!subject) return ANY;
  const raw = plain ? t.slice(plain[0].length) : t.slice(0, turned!.index), kind = /^like$/i.test(plain?.[3] ?? "") ? "glob" : /^match$/i.test(plain?.[3] ?? "") ? "regex" : "exact";
  if (/^\$(true|false|null)$/i.test(raw)) return ANY;
  const test = pattern(expand(raw), kind, subject.of, subject.paths);
  return plain?.[2] || turned?.[1] ? not(test) : test;
}
