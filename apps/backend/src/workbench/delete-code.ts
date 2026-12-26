/**
 * Short programs of Python, Node or Ruby inside a command (-c, -e, a heredoc, text on standard input): the folders they
 * delete and the shell commands they start, as far as the text tells them. Variables, loops over a listing and joined
 * paths are followed; a listing that a condition picks from counts as some of the files.
 */

/** Stands for "some of the names in here". */
export const SOME = "\uE005";
type Hands = { deletes: (paths: string[], recursive: boolean) => void; shell: (command: string) => void };
type Values = string[] | null;

const MAX_CODE = 20000, MAX_PATHS = 50;
const HOME = /^(?:(?:\w+\.)*(?:homedir\(\)|Path\.home\(\)|home\(\)|(?:getenv|environ\.get)\(\s*["'](?:HOME|USERPROFILE)["'][^)]*\)|environ\[["'](?:HOME|USERPROFILE)["']\]|env\.(?:HOME|USERPROFILE)|env\[["'](?:HOME|USERPROFILE)["']\])|Dir\.home|ENV\[["'](?:HOME|USERPROFILE)["']\])/;
const DELETE = /(?:\b(rmtree|rmSync|rmdirSync|rmdir|removeSync|emptyDirSync|rm_rf|rm_r|remove_entry_secure|remove|unlink|unlinkSync)|\.rm)\s*(?=\()/;
const SHELL = /\b(?:os\.(?:system|popen)|subprocess\.(?:run|call|check_call|check_output|Popen)|(?:execSync|spawnSync|execFileSync|execFile|exec|spawn)|system)\s*(?=\()/;
const STEP = new RegExp(`(?<set>(?<![\\w.$])(?<name>[A-Za-z_$]\\w*)\\s*:?=(?![=>])\\s*)|(?<loop>\\bfor\\s+\\(?(?:(?:const|let|var)\\s+)?(?<items>[\\w$]+(?:\\s*,\\s*\\w+)*)\\s+(?:in|of)\\s+)|(?<gone>${DELETE.source})|(?<shell>${SHELL.source})`, "g");

export function codeDeletes(source: string, home: string, hands: Hands) {
  const code = source.slice(0, MAX_CODE).replace(/\brequire\(\s*["'](?:node:)?(\w+)(?:\/promises)?["']\s*\)/g, "$1"), vars = new Map<string, Values>();
  const part = /\bif\b|\.filter\(|\.(?:ends|starts)with\(|\.(?:ends|starts)With\(|\bfnmatch\b/.test(code), listed = (dirs: Values): Values => dirs && dirs.map((d) => `${d}/${part ? SOME : "*"}`);
  const join = (parts: Values[]): Values => parts.length && parts.every((p) => p) ? parts.slice(1).reduce<string[]>((a, next) => a.flatMap((x) => next!.map((y) => /^(?:[\\/]|[a-z]:)/i.test(y) ? y : `${x}/${y}`)).slice(0, MAX_PATHS), parts[0]!) : null;
  /** An expression up to where it ends: a comma, a closing bracket, ";" or the end of the line. */
  const until = (i: number) => {
    let at = i;
    for (; at < code.length && at < i + 2000 && !/[;\n,)\]}]/.test(code[at]) && !/^(?:\s(?:if|for)\s|:\s)/.test(code.slice(at, at + 5)); at++) {
      if (/["'`]/.test(code[at])) at = endOfText(code, at) - 1;
      else if (/[([{]/.test(code[at])) at = afterGroup(code, at) - 1;
    }
    return code.slice(i, at);
  };
  const args = (open: number) => splitTop(code.slice(open + 1, afterGroup(code, open) - 1), ",");
  const value = (raw: string, depth = 0): Values => {
    const t = raw.trim().replace(/^await\s+/, "");
    if (!t || depth > 12) return null;
    const sum = splitTop(t, "+");
    if (sum.length > 1) return sum.map((p) => value(p, depth + 1)).reduce<Values>((a, b) => a && b && a.flatMap((x) => b.map((y) => x + y)).slice(0, MAX_PATHS), [""]);
    const parts = /^["'`]/.test(t) ? [t] : splitTop(t, "/");
    if (parts.length > 1) return join(parts.map((p) => value(p, depth + 1)));
    // The first thing, and what is asked of it: `Path(x).expanduser().iterdir()`.
    let now: Values = null, at = 0;
    const own = HOME.exec(t), text = /^([rfub]{0,2})(["'`])/i.exec(t), call = /^((?:[\w$]+\.)*)([\w$]+)\s*(?=\()/.exec(t), name = /^[A-Za-z_$][\w$]*/.exec(t);
    if (own) now = [home], at = own[0].length;
    else if (text) {
      const from = text[1].length, end = endOfText(t, from), size = t.startsWith(text[2].repeat(3), from) ? 3 : 1, inner = t.slice(from + size, end - size), filled = /f/i.test(text[1]) ? /\{([^{}]+)\}/g : text[2] === "`" ? /\$\{([^{}]+)\}/g : null;
      at = end, now = [""];
      let last = 0;
      for (const hole of filled ? inner.matchAll(filled) : []) {
        const fill = value(hole[1], depth + 1), before = inner.slice(last, hole.index);
        last = hole.index + hole[0].length;
        now = now && fill && now.flatMap((x) => fill.map((y) => x + before + y)).slice(0, MAX_PATHS);
      }
      now = now && now.map((x) => x + inner.slice(last)).map((x) => /r/i.test(text[1]) ? x : x.replace(/\\\\/g, "\\"));
    } else if (t[0] === "(") at = afterGroup(t, 0), now = value(t.slice(1, at - 1), depth + 1);
    else if (name && vars.get(name[0])) now = vars.get(name[0])!, at = name[0].length;
    else if (call) {
      const end = afterGroup(t, call[0].length), given = splitTop(t.slice(call[0].length + 1, end - 1), ",").filter((a) => a.trim());
      now = asked(call[2], null, given.map((a) => () => value(a, depth + 1))), at = end;
    }
    for (let m; now && (m = /^\s*\.\s*([\w$]+)\s*(\()?/.exec(t.slice(at))); ) {
      const open = at + m[0].length - 1, end = m[2] ? afterGroup(t, open) : open + 1;
      now = asked(m[1], now, m[2] ? splitTop(t.slice(open + 1, end - 1), ",").filter((a) => a.trim()).map((a) => () => value(a, depth + 1)) : []), at = end;
    }
    return t.slice(at).trim() ? null : now;
  };
  /** What a function or a method gives; `on`: what it is called on. */
  const asked = (name: string, on: Values, given: (() => Values)[]): Values => {
    const first = () => on ?? given[0]?.() ?? null;
    if (/^(?:join|joinpath|Path|PurePath|resolve|normpath|abspath|realpath|normalize|str|String|absolute|as_posix|toString|strip|path|parentPath)$/.test(name)) return join([...on ? [on] : [], ...given.map((g) => g())]);
    if (name === "expanduser" || name === "expand_path") return first()?.map((v) => v.replace(/^~(?=$|[\\/])/, () => home)) ?? null;
    if (name === "expandvars") return first()?.map((v) => v.replace(/^(?:\$HOME|\$\{HOME\}|%USERPROFILE%)/, () => home)) ?? null;
    if (/^(?:listdir|scandir|iterdir|readdirSync|readdir|children)$/.test(name)) return listed(first());
    if (/^(?:glob|iglob|rglob|globSync)$/.test(name)) return on ? join([on, given[0]?.() ?? null]) : first();
    if (/^(?:list|sorted|reversed|walk|walkSync)$/.test(name)) return first();
    return null;
  };
  const list = (raw: string): string[] | null => {
    const t = raw.trim();
    if (t[0] !== "[") return null;
    return splitTop(t.slice(1, afterGroup(t, 0) - 1), ",").filter((w) => w.trim()).map((w) => value(w)?.[0] ?? "\0");
  };
  const quote = (w: string) => w.includes("\0") ? '"$x"' : `'${w.replace(/'/g, `'\\''`)}'`;
  const calls = SHELL.test(code) && /child_process|subprocess|\bos\.|\bsystem\b/.test(code);
  // Loops first: in a comprehension the call stands before its loop.
  for (const act of [false, true]) {
    for (const step of code.matchAll(STEP)) take(step, act);
    if (act) continue;
    // fs.readdirSync(x).forEach((f) => ...)
    for (const each of code.matchAll(/\breaddirSync\s*(?=\()/g)) {
      const open = each.index + each[0].length, close = afterGroup(code, open), item = /^\s*\.\s*(?:forEach|map)\(\s*(?:async\s*)?\(?\s*([\w$]+)/.exec(code.slice(close, close + 80));
      if (item) vars.set(item[1], listed(value(splitTop(code.slice(open + 1, close - 1), ",")[0])));
    }
  }
  function take(step: RegExpExecArray, act: boolean) {
    const { set, name, loop, items, gone, shell } = step.groups!, end = step.index + step[0].length;
    if (set) vars.set(name, value(until(end)));
    else if (loop) {
      const names = items.split(",").map((n) => n.trim()), over = until(end), found = value(over);
      // `for folder, _, files in os.walk(x)`
      if (names.length > 1) names.forEach((n, i) => vars.set(n, i ? listed(found) : found));
      else vars.set(names[0], found);
    } else if (act && gone) {
      const target = value(args(end)[0] ?? "");
      if (target) hands.deletes(target, !/\b(?:remove|unlink|unlinkSync)\s*$/.test(gone));
    } else if (act && shell && calls) {
      const given = args(end), words = list(given[0] ?? ""), text = words ? null : value(given[0] ?? ""), more = text && list(given[1] ?? "");
      if (words) hands.shell(words.map(quote).join(" "));
      else if (text) for (const one of text.slice(0, 4)) hands.shell(more ? [one, ...more.map(quote)].join(" ") : one);
    }
  }
}
/** The index after the text in quotes that starts at `i`, also in three quotes. */
function endOfText(t: string, i: number): number {
  const q = t[i], long = t.startsWith(q.repeat(3), i);
  if (long) { const end = t.indexOf(q.repeat(3), i + 3); return end < 0 ? t.length : end + 3; }
  for (let j = i + 1; j < t.length; j++) if (t[j] === "\\") j++; else if (t[j] === q) return j + 1;
  return t.length;
}
/** The index after the bracket that closes the one at `i`. */
function afterGroup(t: string, i: number): number {
  const open = t[i], close = open === "(" ? ")" : open === "{" ? "}" : "]";
  let depth = 0;
  for (let j = i; j < t.length; j++) {
    if (/["'`]/.test(t[j])) j = endOfText(t, j) - 1;
    else if (t[j] === open) depth++;
    else if (t[j] === close && --depth === 0) return j + 1;
  }
  return t.length;
}
/** The parts of `t` between separators outside of quotes and brackets. */
function splitTop(t: string, sep: string): string[] {
  const out: string[] = [];
  let from = 0;
  for (let i = 0; i < t.length; i++) {
    if (/["'`]/.test(t[i])) i = endOfText(t, i) - 1;
    else if (/[([{]/.test(t[i])) i = afterGroup(t, i) - 1;
    else if (t[i] === sep) out.push(t.slice(from, i)), from = i + 1;
  }
  return [...out, t.slice(from)];
}
