/**
 * What a command deletes. It is followed the way a shell reads it: changes of folder, simple variables, wildcards, pipes,
 * loops, nested shells and .NET calls. `system`: a drive root, the home folder or a system folder goes, or everything
 * directly inside one. `disk`: a disk is formatted or overwritten. `unknown`: a recursive delete whose target the text does
 * not tell. A safety net, not a proof: scripts, aliases and most other programs can delete without being seen here.
 */
import path from "node:path";
import { SOME, codeDeletes } from "./delete-code";
import { DELETES, type Test, all, findTests, grepTest, passesEverything, whereTest } from "./delete-filters";
import { type Command, type Dialect, UNKNOWN, afterGroup, afterQuote, read, splitTop } from "./shell-read";

export type DeleteContext = {
  win: boolean; cwd: string; home: string;
  /** Folders of the session, and folders for temporary files. */
  roots: string[]; scratch: string[];
  isCritical: (abs: string) => boolean;
  isInside: (child: string, parent: string) => boolean;
  real: (abs: string) => string;
  /** The judgement of a disk tool, by its plain words. */
  wipesDisk?: (words: string[]) => boolean;
};
/** `lost`: the command was too long or too deep to follow. `tree`: what a listing of a whole tree gives is deleted. */
export type DeleteFinding = { system: boolean; disk: boolean; unknown: boolean; lost: boolean; tree: boolean };
/** What a command prints, as path patterns ("dir/**": every file below); `deep`: it lists whole trees, `bare`: only names. */
type Out = { values: string[]; deep?: boolean; bare?: boolean };
type State = { vars: Map<string, string[]>; cwd: string[]; before: string[]; stack: string[][] };

const MAX_VALUES = 200, MAX_DEPTH = 8, MAX_STEPS = 3000, MAX_LENGTH = 4000, MAX_JUDGED = 20000;
const NOTHING: Out = { values: [] }, UNTOLD: Out = { values: [UNKNOWN] };

// Wildcards and "~" that a POSIX shell takes literally because they are quoted.
const QUOTED: Record<string, string> = { "*": "\uE001", "?": "\uE002", "[": "\uE003", "~": "\uE004" };
const PLAIN = Object.fromEntries(Object.entries(QUOTED).map(([a, b]) => [b, a]));
const quoted = (s: string) => s.replace(/[*?[~]/g, (c) => QUOTED[c]);
const plain = (s: string) => s.replace(/[\uE001-\uE004]/g, (c) => PLAIN[c]);

/** A wildcard for every name, or for every name that starts like most do: `*`, `.*`, `.??*`, `[!.]*`, `[a-z]*`. */
const everything = (name: string) => /^(?:\.{0,2}\?*\*[?*]*|\*\.\*)$/.test(name.replace(/\[(?:[!^][^\]]*|[^\]]*(?:[aA]-[zZ]|:al(?:pha|num):\]?)[^\]]*)\]/g, "?"));
const WINDOWS_NAMES = ["windows", "system32", "program files", "program files (x86)", "programdata", "users"];
const POSIX_NAMES = ["bin", "boot", "dev", "etc", "home", "lib", "lib64", "opt", "proc", "root", "sbin", "sys", "usr", "var", "users", "system", "library", "applications", "volumes", "mnt", "media"];

/** A drive that is mounted into a folder on macOS or Linux, or the folder that holds them. */
export function isMountedDrive(abs: string, home: string): boolean {
  const p = abs.replace(/\/+$/, ""), user = home.split("/").pop() ?? "";
  return /^\/(?:Volumes|mnt|media)(?:\/[^/]+)?$/i.test(p) || !!user && [`/media/${user}`, `/run/media/${user}`].some((d) => p === d || p.startsWith(`${d}/`) && !p.slice(d.length + 1).includes("/"));
}
/**
 * Whether a place that `isCritical` names is one of this session: its own folder and temporary files may lie below a
 * system folder, never above or in place of one.
 */
export function isProtected(abs: string, ctx: Omit<DeleteContext, "cwd" | "real" | "wipesDisk">): boolean {
  if (!ctx.isCritical(abs)) return false;
  const P = ctx.win ? path.win32 : path.posix;
  const top = (p: string) => p === P.parse(p).root || ctx.isInside(ctx.home, p) || !ctx.win && isMountedDrive(p, ctx.home) || p.split(/[\\/]/).filter(Boolean).length < (ctx.win ? 3 : 2);
  return top(abs) || ![...ctx.roots, ...ctx.scratch].some((r) => !top(r) && ctx.isInside(abs, r));
}

const uniq = (list: string[]) => [...new Set(list.map((v) => v.length > MAX_LENGTH ? UNKNOWN : v))];
/** Too many combinations: the rest is not told. */
const few = (list: string[]) => list.length > MAX_VALUES ? [...list.slice(0, MAX_VALUES), UNKNOWN] : list;
/** Every combination of the values, one after the other. */
const cross = (parts: string[][], between = "") => parts.reduce<string[]>((all, next, i) => {
  const out = new Set<string>();
  for (const a of all) for (const b of next) {
    if (out.size >= MAX_VALUES) return [...out, UNKNOWN];
    const v = i ? a + between + b : b;
    out.add(v.length > MAX_LENGTH ? UNKNOWN : v);
  }
  return [...out];
}, [""]);

/** Text that says only one thing stays in one piece. */
const add = (parts: string[][], values: string[]) => {
  const last = parts.at(-1);
  if (last?.length === 1 && values.length === 1) last[0] += values[0];
  else parts.push([...values]);
};

// ---------------------------------------------------------------------------
// Following the commands
// ---------------------------------------------------------------------------
const SH_WORDS = new Set(["if", "then", "elif", "else", "do", "while", "until", "!", "{", "}", "fi", "done", "esac", "coproc"]);
/** Commands that run the command after them, and which of their options take a word. */
const WRAPPERS: Record<string, RegExp | null> = {
  sudo: /^(?:-[ugpCTDUhRrt]|--(?:user|group|prompt|chdir|chroot|host|role|type|other-user|command-timeout))$/, doas: /^-[uC]$/, env: /^(?:-[uC]|--unset|--chdir)$/, timeout: /^(?:-[ks]|--signal|--kill-after)$/, nice: /^(?:-n|--adjustment)$/, ionice: /^-[cnp]$/, stdbuf: /^-[ioe]$/, exec: /^-a$/, time: /^-[fo]$/,
  wsl: /^(?:-[du]|--distribution|--user|--cd)$/, npx: /^(?:-p|--package)$/, flock: /^(?:-[wE]|--timeout|--conflict-exit-code)$/, watch: /^(?:-[nq]|--interval)$/, gsudo: /^(?:-[ui]|--user|--integrity)$/, "systemd-run": /^(?:-[puMHEt]|--(?:unit|property|uid|gid|slice|setenv))$/, bunx: null, arch: null, noglob: null, nocorrect: null, pkexec: null, shx: null, "cross-env": null, pnpx: null, command: null, nohup: null, builtin: null, winpty: null, busybox: null, setsid: null, caffeinate: null, call: null, start: null
};
/** The name of a program without its folder, its ending and the "g" of the GNU tools on macOS. */
const baseOf = (word: string) => (word.split(/[\\/]/).pop() ?? "").toLowerCase().replace(/\.(exe|cmd|bat|com)$/, "").replace(/^g(?=(?:rm|find|xargs|ls|dd|shred|realpath|readlink|timeout|nice|cp|tee)$)/, "");
/** Runners of packages, and the words after which a program stands: "pnpm dlx x", "npm exec -- x@1". */
const PACKAGE_RUNNERS = /^(?:npm|pnpm|yarn|bun)$/, RUNS = /^(?:exec|x|dlx)$/, PACKAGES = /^(?:rimraf|shx|cross-env)(?:@|$)/;
const PS_DELETE = new Set(["remove-item", "ri", "rm", "rmdir", "rd", "del", "erase"]);
const LISTING = new Set(["get-childitem", "gci", "dir", "ls"]);
/** They hand on what comes in, or a part that the text does not tell. */
const PASS = new Set(["sort", "uniq", "head", "tail", "tr", "sed", "awk", "gawk", "cut", "tee", "cat", "tac", "xargs", "sort-object", "select-object", "select", "tee-object", "get-unique", "out-string", "where-object", "where", "?"]);
const SHELLS = new Set(["bash", "sh", "zsh", "dash", "ksh"]);
const SWITCHES = ["recurse", "force", "confirm", "whatif", "verbose", "debug", "directory", "file", "hidden", "readonly", "system", "name", "passthru", "resolve", "parent", "leaf"];
const VALUE_PARAMS = ["path", "literalpath", "pspath", "filter", "include", "exclude", "credential", "stream", "erroraction", "warningaction", "errorvariable", "outvariable", "depth", "attributes", "childpath", "additionalchildpath", "stackname", "inputobject", "typename", "argumentlist", "itemtype", "value"];
const SHORT_PARAMS: Record<string, string> = { ea: "erroraction", wa: "warningaction", ev: "errorvariable", ov: "outvariable", lp: "literalpath", ad: "directory", af: "file", f: "force", s: "recurse" };

class Follower {
  finding: DeleteFinding = { system: false, disk: false, unknown: false, lost: false, tree: false };
  steps = 0;
  /** Inside a block that runs for what a listing of a whole tree gives. */
  deep = false;
  judged = new Map<string, "system" | "unknown" | null>();
  P: typeof path.win32;
  constructor(readonly ctx: DeleteContext) {
    this.P = ctx.win ? path.win32 : path.posix;
  }

  run(text: string, dialect: Dialect, st: State, depth: number, input: Out = NOTHING): Out {
    if (depth > MAX_DEPTH) return this.finding.lost = true, UNTOLD;
    const saved: string[][] = [];
    let out = input;
    for (const item of read(plain(text), dialect)) {
      if (item === "open") saved.push(st.cwd);
      else if (item === "close") {
        const before = saved.pop();
        if (before && dialect === "sh") st.cwd = before;
      } else {
        if (++this.steps > MAX_STEPS) return this.finding.lost = true, UNTOLD;
        out = this.command(item, dialect, st, depth, item.piped ? out : input, item.piped);
      }
    }
    return out;
  }

  // --- values ---------------------------------------------------------------
  variable(name: string, st: State, dialect: Dialect): string[] {
    const { ctx } = this, key = dialect === "sh" ? name : name.toLowerCase(), own = st.vars.get(key);
    if (own) return own;
    const env = dialect === "ps" ? /^env:(.+)$/i.exec(name)?.[1] : name;
    if (dialect === "ps" && !env && !/^(home|pwd)$/i.test(name)) return [UNKNOWN];
    const n = (env ?? name).toUpperCase(), drive = ctx.win ? ctx.home.slice(0, 2) : "";
    if (dialect === "sh" && n !== name) return [UNKNOWN];
    if (n === "HOME" || ctx.win && n === "USERPROFILE") return [ctx.home];
    if (n === "PWD" || dialect === "cmd" && n === "CD") return st.cwd;
    if (n === "OLDPWD") return st.before;
    if (n === "USER" || n === "USERNAME" || n === "LOGNAME") return [this.P.basename(ctx.home)];
    if (n === "TMPDIR" || n === "TEMP" || n === "TMP") return [this.temp()];
    if (!ctx.win) return [UNKNOWN];
    const known: Record<string, string> = {
      COMSPEC: "C:\\Windows\\System32\\cmd.exe", HOMEDRIVE: drive, HOMEPATH: ctx.home.slice(2), SYSTEMDRIVE: "C:", SYSTEMROOT: "C:\\Windows", WINDIR: "C:\\Windows", PROGRAMFILES: "C:\\Program Files", "PROGRAMFILES(X86)": "C:\\Program Files (x86)",
      PROGRAMW6432: "C:\\Program Files", PROGRAMDATA: "C:\\ProgramData", ALLUSERSPROFILE: "C:\\ProgramData", PUBLIC: "C:\\Users\\Public", APPDATA: `${ctx.home}\\AppData\\Roaming`, LOCALAPPDATA: `${ctx.home}\\AppData\\Local`
    };
    return [known[n] ?? UNKNOWN];
  }
  temp() {
    return this.ctx.scratch[0] ?? UNKNOWN;
  }

  sh(raw: string, st: State, depth: number): string[] {
    const list = /(?:^|[^$])\{([^{}'"\s]*,[^{}'"\s]*)\}/.exec(raw);
    if (list) {
      if (++this.steps > MAX_STEPS) return this.finding.lost = true, [UNKNOWN];
      const from = raw.indexOf(`{${list[1]}}`, list.index);
      return few(uniq(list[1].split(",").flatMap((one) => this.sh(raw.slice(0, from) + one + raw.slice(from + list[1].length + 2), st, depth))));
    }
    const parts: string[][] = [], piece = (text: string, inQuotes: boolean) => {
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (c === "'" && !inQuotes) {
          const end = afterQuote(text, i, "sh");
          add(parts, [quoted(text.slice(i + 1, end - 1))]), i = end - 1;
        } else if (c === '"' && !inQuotes) {
          const end = afterQuote(text, i, "sh");
          piece(text.slice(i + 1, end - 1), true), i = end - 1;
        } else if (c === "\\") {
          // A Windows path without quotes: Bash would lose the backslashes, but what was meant is plain.
          if (this.ctx.win && (inQuotes ? !/["$`\\]/.test(text[i + 1] ?? "") : /^[a-z]:/i.test(text))) add(parts, ["\\"]);
          else add(parts, [quoted(text[++i] ?? "")]);
        } else if (c === "`") {
          const end = text.indexOf("`", i + 1), stop = end < 0 ? text.length : end;
          add(parts, this.printed(text.slice(i + 1, stop), "sh", st, depth)), i = stop;
        } else if (c === "$") {
          const next = text[i + 1] ?? "", name = /^(?:[A-Za-z_]\w*|[\d@*#?$!-])/.exec(text.slice(i + 1))?.[0];
          if (next === "(") {
            const end = afterGroup(text, i + 1, "sh");
            add(parts, text[i + 2] === "(" ? [UNKNOWN] : this.printed(text.slice(i + 2, end - 1), "sh", st, depth)), i = end - 1;
          } else if (next === "{") {
            const end = afterGroup(text, i + 1, "sh"), inner = /^([A-Za-z_]\w*|[\d@*])(\[[^\]]*\])?(.*)$/s.exec(text.slice(i + 2, end - 1));
            const value = inner ? this.variable(inner[1], st, "sh") : [UNKNOWN], more = inner?.[3] ?? "";
            const other = /^:?([-=?])(.*)$/s.exec(more);
            add(parts, !more || other && !value.includes(UNKNOWN) ? value : other && other[1] !== "?" ? [UNKNOWN, ...this.sh(other[2], st, depth)] : [UNKNOWN]);
            i = end - 1;
          } else if (name) add(parts, this.variable(name, st, "sh")), i += name.length;
          else if (next !== "'" && next !== '"') add(parts, ["$"]);
        } else if (inQuotes) add(parts, [quoted(c)]);
        else if (c === "~" && i === 0 && !parts.length) {
          const user = /^~([^/\\]*)/.exec(text)![1];
          add(parts, [user ? UNKNOWN : this.ctx.home]), i += user.length;
        } else if (/[!@+?*]/.test(c) && text[i + 1] === "(") add(parts, ["*"]), i = afterGroup(text, i + 1, "sh") - 1;
        else add(parts, [c]);
      }
    };
    piece(raw, false);
    const values = cross(parts);
    // Without quotes a value falls into words.
    return !/["'\\]/.test(raw) && /[$`]/.test(raw) && !raw.includes("${__in}") ? uniq(values.flatMap((v) => v.split(/\s+/).filter(Boolean))) : values;
  }

  /** Text of PowerShell in which only variables and escapes count. */
  psText(text: string, st: State, depth: number): string[] {
    const parts: string[][] = [];
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (c === "`") add(parts, [text[++i] ?? ""]);
      else if (c === '"' && text[i + 1] === '"') add(parts, ['"']), i++;
      else if (c === "$" && text[i + 1] === "(") {
        const end = afterGroup(text, i + 1, "ps");
        add(parts, this.printed(text.slice(i + 2, end - 1), "ps", st, depth)), i = end - 1;
      } else if (c === "$") {
        const name = /^(?:\{([^}]+)\}|((?:\w+:)?\w+))/.exec(text.slice(i + 1));
        name ? (add(parts, this.variable(psName(name[1] ?? name[2]), st, "ps")), i += name[0].length) : add(parts, [c]);
      } else add(parts, [c]);
    }
    return cross(parts);
  }
  /** A PowerShell argument or expression. */
  ps(raw: string, st: State, depth: number): string[] {
    const t = raw.trim();
    if (!t) return [];
    const list = splitTop(t, ",").filter((one) => one.trim());
    if (list.length > 1) return uniq(list.flatMap((one) => this.ps(one, st, depth)));
    if (/^["'$([@]/.test(t)) {
      const sum = splitTop(t, "+");
      if (sum.length > 1 && sum.every((one) => one.trim())) return cross(sum.map((one) => this.ps(one, st, depth)));
    }
    const rest = (values: string[], more: string): string[] => {
      const m = more.trim();
      if (!m) return values;
      const member = /^\.(\w+)\s*/.exec(m), index = /^\[[^\]]*\]/.exec(m);
      if (index) return rest(values, m.slice(index[0].length));
      if (/^[\\/]/.test(m)) return cross([values, this.psText(m.replace(/["']/g, ""), st, depth)]);
      if (!member) return [UNKNOWN];
      const open = member[0].length, end = /[({]/.test(m[open] ?? "") ? afterGroup(m, open, "ps") : open, inner = m.slice(open, end).replace(/^\((.*)\)$/s, "$1").trim(), after = m.slice(end);
      if (/^foreach$/i.test(member[1]) && inner[0] === "{") return rest(this.each([inner.slice(1, -1)], { values }, st, depth).values, after);
      if (/^where$/i.test(member[1]) && inner) return rest(this.where(inner, { values }, st, depth).values, after);
      if (/^get(folder|file)$/i.test(member[1])) return rest(this.ps(inner, st, depth), after);
      if (/^(fullname|path|providerpath|pspath|name|value|tostring|trim|definition)$/i.test(member[1])) return rest(values, after);
      if (/^(parent|directory|directoryname|psparentpath)$/i.test(member[1])) return rest(values.map((v) => this.P.dirname(v)), after);
      return [UNKNOWN];
    };
    if (t[0] === "'" || t[0] === '"') {
      const end = afterQuote(t, 0, "ps"), inner = t.slice(1, end - 1);
      return rest(t[0] === "'" ? [inner.replace(/''/g, "'")] : this.psText(inner, st, depth), t.slice(end));
    }
    const group = /^[$@]?\(/.exec(t);
    if (group) {
      const end = afterGroup(t, group[0].length - 1, "ps");
      return rest(this.printed(t.slice(group[0].length, end - 1), "ps", st, depth), t.slice(end));
    }
    if (t[0] === "{" || t.startsWith("@{")) return [];
    // Splatting: the parameters are somewhere else.
    if (/^@\w/.test(t)) return [UNKNOWN];
    const name = /^\$(?:\{([^}]+)\}|((?:\w+:)?\w+))/.exec(t);
    if (name) return rest(this.variable(psName(name[1] ?? name[2]), st, "ps"), t.slice(name[0].length));
    if (t[0] === "[") {
      const end = afterGroup(t, 0, "ps"), type = t.slice(1, end - 1).toLowerCase(), call = /^\s*::\s*["']?(\w+)["']?\s*(\(.*)?/s.exec(t.slice(end));
      if (!call) {
        // "[string][Parameter()]$x"
        let more = t.slice(end).trimStart(), casts = 0;
        for (let to; more[0] === "[" && !/^\s*::/.test(more.slice(to = afterGroup(more, 0, "ps"), to + 20)); more = more.slice(to).trimStart()) if (++casts > 9) return [UNKNOWN];
        return this.ps(more, st, depth);
      }
      const close = call[2] ? afterGroup(call[2], 0, "ps") : 0, args = close ? splitTop(call[2].slice(1, close - 1), ",").map((a) => this.ps(a, st, depth)) : [];
      return rest(this.net(type, call[1].toLowerCase(), args, st), call[2] ? call[2].slice(close) : t.slice(end + call[0].length));
    }
    // A bare word; quotes may stand in it.
    const parts: string[][] = [];
    for (let i = 0, from = 0; i <= t.length; i++) {
      const at = t[i] === '"' || t[i] === "'";
      if (!at && i < t.length) { if (t[i] === "`") i++; continue; }
      i > from && add(parts, this.psText(t.slice(from, i), st, depth));
      if (at) {
        const end = afterQuote(t, i, "ps"), inner = t.slice(i + 1, end - 1);
        add(parts, t[i] === "'" ? [inner] : this.psText(inner, st, depth)), from = end, i = end - 1;
      }
    }
    return cross(parts);
  }

  /** A static method of .NET that gives a path. */
  net(type: string, method: string, args: string[][], st: State): string[] {
    if (/environment$/.test(type) && method === "getfolderpath") return /^(userprofile|personal\s*home)$/i.test(args[0]?.[0] ?? "") ? [this.ctx.home] : [UNKNOWN];
    if (/environment$/.test(type) && method === "getenvironmentvariable") return (args[0] ?? []).flatMap((n) => this.variable(`env:${n}`, st, "ps"));
    if (method === "combine" || method === "join") return cross(args, "\\");
    if (method === "gettemppath") return [this.temp()];
    if (method === "getcurrentdirectory" || method === "currentdirectory") return st.cwd;
    if (method === "getfullpath" || method === "new") return args[0] ?? [UNKNOWN];
    if (/^(get|enumerate)(directories|files|filesystementries)$/.test(method)) return (args[0] ?? []).map((d) => `${d}\\*`);
    return [UNKNOWN];
  }

  cmd(raw: string, st: State): string[] {
    const parts: string[][] = [];
    const text = raw.replace(/"/g, "");
    for (let i = 0; i < text.length; ) {
      const rest = text.slice(i), named = /^%([^%:\s]+)%|^!([^!:\s]+)!/.exec(rest), loop = /^%%?(?:~[a-z]*)?([a-z])(?![a-z]*%)/i.exec(rest), other = /^%~?\w*\d|^%[^%\s]+%/.exec(rest);
      if (named) add(parts, this.variable(named[1] ?? named[2], st, "cmd")), i += named[0].length;
      else if (loop) add(parts, st.vars.get(`%${loop[1].toLowerCase()}`) ?? [UNKNOWN]), i += loop[0].length;
      else if (other) add(parts, [UNKNOWN]), i += other[0].length;
      else add(parts, [text[i++]]);
    }
    return cross(parts);
  }

  expand(raw: string, dialect: Dialect, st: State, depth: number): string[] {
    return dialect === "sh" ? this.sh(raw, st, depth) : dialect === "ps" ? this.ps(raw, st, depth) : this.cmd(raw, st);
  }
  /** What `$(...)` gives. */
  printed(text: string, dialect: Dialect, st: State, depth: number): string[] {
    const inner = dialect === "sh" ? { ...st, vars: new Map(st.vars) } : st, { values } = this.run(text, dialect, inner, depth + 1);
    return values.length ? values : [UNKNOWN];
  }

  // --- commands -------------------------------------------------------------
  command(cmd: Command, dialect: Dialect, st: State, depth: number, input: Out, piped: boolean): Out {
    let words = cmd.words;
    if (dialect === "sh") {
      while (words.length && SH_WORDS.has(words[0])) words = words.slice(1);
      if (!words.length) return input;
      if ((words[0] === "for" || words[0] === "select") && words[1]) {
        if (words[2] === "in") st.vars.set(words[1], uniq(words.slice(3).flatMap((w) => this.sh(w, st, depth))));
        return NOTHING;
      }
      if (words[0] === "case") return NOTHING;
      if (words[0] === "function") {
        // "function name { first command": the body is read on.
        words = words.slice(words[2] === "{" ? 3 : 2);
        return words.length ? this.command({ ...cmd, words }, dialect, st, depth, input, piped) : NOTHING;
      }
      if (/^(export|declare|local|readonly|typeset)$/.test(words[0])) words = words.slice(1).filter((w) => !w.startsWith("-"));
      for (let set; words.length && (set = /^([A-Za-z_]\w*)(\+?)=(.*)$/s.exec(words[0])); words = words.slice(1)) {
        const [, name, more, value] = set, now = value.startsWith("(") ? this.run(`echo ${value.slice(1, -1)}`, "sh", st, depth + 1).values : value ? this.sh(value, st, depth) : [""];
        st.vars.set(name, !more ? now : value.startsWith("(") ? few([...st.vars.get(name) ?? [], ...now]) : cross([this.variable(name, st, "sh"), now]));
      }
      if (!words.length) return NOTHING;
    } else if (dialect === "cmd") {
      words = [words[0].replace(/^@/, ""), ...words.slice(1)].filter(Boolean);
      const found = this.cmdStatement(words, st, depth, input);
      if (!Array.isArray(found)) return found;
      words = found;
    } else {
      const merged: string[] = [];
      for (const w of words) merged.length && (merged.at(-1)!.endsWith(",") || w.startsWith(",")) ? merged[merged.length - 1] += w : merged.push(w);
      words = merged;
      if (/^["'$([@]/.test(words[0])) return this.expression(words.join(" "), st, depth, input);
      if (words[0] === "&" || words[0] === ".") words = words.slice(1);
    }
    if (!words.length) return NOTHING;
    const linux = dialect !== "sh" && baseOf(words[0]) === "wsl";
    words = this.unwrapped(words, dialect);
    if (!words.length) return NOTHING;
    if (linux) return this.command({ ...cmd, words }, "sh", st, depth, input, piped);
    if (dialect === "sh") {
      const ways = this.unfolded(words, st, depth);
      if (ways) {
        let out = NOTHING;
        for (const w of ways) out = w.length && ++this.steps <= MAX_STEPS ? this.command({ ...cmd, words: w }, "sh", st, depth + 1, input, piped) : out;
        return out;
      }
    }
    if (dialect === "cmd") {
      const glued = /^([a-z]+)((?:\/[a-z?]+)+)$/i.exec(words[0]);
      if (glued) words = [glued[1], glued[2], ...words.slice(1)];
    }
    if (dialect !== "sh" && /^[a-z]:\\?$/i.test(words[0])) return st.cwd = [`${words[0].slice(0, 2)}\\`], NOTHING;
    const first = words[0][0] === "{" ? "" : plain(this.expand(words[0], dialect, st, depth)[0] ?? ""), name = baseOf(first), args = words.slice(1);
    const values = () => args.flatMap((w) => this.expand(w, dialect, st, depth));

    if (this.ctx.wipesDisk?.([name, ...values().map(plain)])) this.finding.disk = true;
    if (SHELLS.has(name) || /^(powershell|pwsh|cmd)$/.test(name)) {
      // "bash <<< '...'"
      const given = cmd.here === undefined ? cmd.heredoc : this.sh(cmd.here, st, depth).map(plain).join(" ");
      return this.shell(name, args, given, dialect, st, depth, input, piped);
    }
    if (/^(python[\d.]*|py|node|deno|bun|ruby)$/.test(name)) return this.oneLiner(args, cmd, dialect, st, depth, piped ? input : NOTHING), UNTOLD;
    if (/^rimraf(@|$)/.test(name)) return this.deletes(values().filter((v) => !v.startsWith("-")), dialect, st), NOTHING;
    if (/^(cd|chdir|pushd|set-location|sl|push-location)$/.test(name)) return this.moved(name, args, dialect, st, depth);
    if (name === "popd" || name === "pop-location") return st.cwd = st.stack.pop() ?? [UNKNOWN], NOTHING;
    if (name === "pwd" || name === "get-location" || name === "gl") return { values: st.cwd };
    // Git Bash needs "//MIR".
    if (name === "robocopy" && args.some((a) => /^\/{1,2}(mir|purge)$/i.test(a))) {
      const dirs = values().filter((v) => !/^\/{1,2}[a-z\d]+(:\S*)?$/i.test(v));
      return dirs[1] && this.deletes([dirs[1]], dialect, st), NOTHING;
    }
    if (name === "forfiles" && dialect !== "cmd") { const run = this.cmdStatement([name, ...args.map((w) => this.expand(w, dialect, st, depth)[0] ?? "")], { ...st, vars: new Map(st.vars) }, depth, input); return Array.isArray(run) ? UNTOLD : run; }
    // Programs that take a command as text.
    if (/^(su|runuser|script|tmux|screen|watch|osascript|flock)$/.test(name)) {
      const texts = values().map(plain);
      for (const [i, t] of texts.entries()) {
        const inner = name === "osascript" ? /do shell script "((?:[^"\\]|\\.)*)"/.exec(t)?.[1].replace(/\\(.)/g, "$1") : /^(-c|--command)$/.test(texts[i - 1] ?? "") || /\s/.test(t) && /^(tmux|screen)$/.test(name) ? t : null;
        if (inner) this.run(inner, "sh", { ...st, vars: new Map(st.vars), stack: [] }, depth + 1);
      }
      return UNTOLD;
    }
    if (dialect === "ps") return this.psCommand(name, words, st, depth, input, piped);
    if (dialect === "cmd") {
      const flags = args.filter((a) => /^(\/[a-z?](:\S*)?)+$/i.test(a)).join("").toLowerCase(), targets = args.filter((a) => !/^(\/[a-z?](:\S*)?)+$/i.test(a)).flatMap((w) => this.cmd(w, st));
      if (/^(rd|rmdir|del|erase)$/.test(name)) return this.deletes(targets, dialect, st, { recursive: flags.includes("/s") }), NOTHING;
      return name === "echo" ? { values: [cross(args.map((w) => this.cmd(w, st)), " ")[0]] } : UNTOLD;
    }
    switch (name) {
      case "rm": case "unlink": case "shred": case "wipe": case "srm": {
        const all = values(), end = all.indexOf("--"), options = (end < 0 ? all : all.slice(0, end)).filter((a) => /^-./.test(a)), targets = all.filter((a, i) => a !== "--" && (end >= 0 && i > end || !/^-./.test(a)));
        return this.deletes(targets, dialect, st, { recursive: options.some((o) => /^-[a-z]*r/i.test(o) || /^--r/.test(o)) }), NOTHING;
      }
      case "find": return this.find(values(), st);
      case "fd": case "fdfind": return this.fd(args, st, depth);
      case "xargs": case "parallel": {
        const at = args.indexOf(":::");
        return at < 0 ? this.xargs(args, st, depth, input) : this.xargs(args.slice(0, at), st, depth, { values: args.slice(at + 1).flatMap((w) => this.sh(w, st, depth)) });
      }
      case "read": case "mapfile": case "readarray": {
        for (const w of args) if (/^[A-Za-z_]\w*$/.test(w)) st.vars.set(w, piped ? input.values : [UNKNOWN]);
        return NOTHING;
      }
      case "eval": return this.run(cross(args.map((w) => this.sh(w, st, depth)), " ")[0], "sh", st, depth + 1);
      case "trap": return args[0] ? this.run(this.sh(args[0], st, depth)[0] ?? "", "sh", { ...st, vars: new Map(st.vars) }, depth + 1) : NOTHING;
      case "rsync": {
        const at = values().filter((v) => !v.startsWith("-"));
        if (args.some((a) => /^--del/.test(a)) && at.length > 1 && !/^[^/\\]{2,}:/.test(at.at(-1)!)) this.deletes([at.at(-1)!], dialect, st);
        return NOTHING;
      }
      case "ls": {
        const options = args.filter((a) => /^-./.test(a)).join(""), dirs = values().filter((v) => !/^-./.test(v));
        return /^-\w*d/.test(options) ? { values: dirs } : { values: (dirs.length ? dirs : ["."]).map((d) => this.within(d)), bare: true };
      }
      case "echo": case "printf": return { values: values().filter((v) => !/^-[neE]+$/.test(v) && !(name === "printf" && /%|^\\n$/.test(v))) };
      case "mktemp": return { values: [`${this.temp()}/${SOME}`] };
      case "dirname": return { values: values().map((v) => this.P.dirname(v)) };
      case "basename": return { values: values().slice(0, 1).map((v) => this.P.basename(v)) };
      case "realpath": case "readlink": case "cygpath": return { values: values().filter((v) => !v.startsWith("-")) };
      case "git": {
        const all = values().map(plain), to = all[0] === "-C" ? all[1] : null, sub = to === null ? all : all.slice(2), flags = sub.filter((v) => /^-/.test(v)).join(" ");
        // What is not tracked goes; in a home folder that is a repository that is nearly everything.
        if (sub[0] === "clean" && /-\w*f|--force/.test(flags) && /(^|\s)-\w*d/.test(flags) && !/(^|\s)(-\w*n|--dry)/.test(flags)) this.deletes(sub.slice(1).some((v) => !v.startsWith("-")) ? sub.slice(1).filter((v) => !v.startsWith("-")).map((v) => `${v}/*`) : ["./*"], "sh", to === null ? st : { ...st, cwd: this.absolute(to, "sh", st.cwd) }, { recursive: false });
      }
        return { values: /^(ls-files|diff|status|clean)$/.test(args[0] ?? "") ? [SOME] : [UNKNOWN] };
      case "grep": case "egrep": case "rg":
        return piped ? this.filtered(input, grepTest(name === "grep" ? values().map(plain) : ["-E", ...values().map(plain)]), "sh", st) : { values: [SOME] };
      default: return piped && PASS.has(name) ? input : UNTOLD;
    }
  }
  /**
   * What a command can be whose first word is a variable without quotes: its value falls into words, and one that is
   * empty or not told leaves the words after it ("$SUDO rm x"). Null when the first word is plain.
   */
  unfolded(words: string[], st: State, depth: number): string[][] | null {
    const list = /^"?\$\{(\w+)\[[@*]\]\}"?$/.exec(words[0]), literal = (v: string) => /^[\w./:=@-]+$/.test(v) ? v : v.replace(/[^*?[\]]+/g, (t) => `'${t.replace(/'/g, "'\\''")}'`);
    if (list) return [[...(st.vars.get(list[1]) ?? []).map((v) => literal(plain(v))), ...words.slice(1)]];
    if (!/^[$`]/.test(words[0]) || !/^(\$\w+|\$\{[^}]*\}|\$\(.*\)|`.*`)$/s.test(words[0])) return null;
    return this.sh(`"${words[0]}"`, st, depth).slice(0, 8).map((v) => [...plain(v).split(UNKNOWN).join("").split(/\s+/).filter(Boolean).map(literal), ...words.slice(1)]);
  }
  unwrapped(words: string[], dialect: Dialect): string[] {
    // In PowerShell "start" is Start-Process.
    for (let name; words.length; ) {
      name = baseOf(words[0]).replace(/(?!^)@[^@]*$/, "");
      if (PACKAGE_RUNNERS.test(name) && (RUNS.test(words[1] ?? "") || PACKAGES.test(words[1] ?? ""))) {
        words = words.slice(RUNS.test(words[1]) ? 2 : 1);
        while (/^-/.test(words[0] ?? "")) words = words.slice(/^(-p|--package)$/.test(words[0]) ? 2 : 1);
        continue;
      }
      // With "-c" the command is one text.
      if (!Object.hasOwn(WRAPPERS, name) || dialect === "ps" && name === "start" || name === "flock" && words.includes("-c")) break;
      let i = 1;
      for (; i < words.length; i++) {
        if (WRAPPERS[name]?.test(words[i])) i++;
        else if (!/^-|^[A-Za-z_]\w*=/.test(words[i]) && !(name === "start" && /^(\/|".*"$)/.test(words[i]) && i < words.length - 1) && !(name === "timeout" && /^[\d.]+[smhd]?$/.test(words[i]))) break;
      }
      // The first word of flock is its lock.
      words = words.slice(name === "flock" ? i + 1 : i);
    }
    return words;
  }
  within(dir: string) {
    return /[*?[]/.test(this.P.basename(dir)) ? dir : `${dir}/*`;
  }
  /**
   * What a filter leaves of a listing: all of it, or some of the names and each system folder that passes. `self`: the
   * folder is listed too, `most`: how many levels are listed.
   */
  filtered(input: Out, test: Test, dialect: Dialect, st: State, { self = false, least = 1, most = input.deep ? 99 : 1 } = {}): Out {
    const print = (p: string) => input.bare ? p.split(/[\\/]/).pop()! : p;
    return { ...input, values: few(uniq(input.values.flatMap((v) => {
      const cut = Math.max(v.lastIndexOf("/"), this.ctx.win ? v.lastIndexOf("\\") : -1), dir = cut < 0 ? "." : v.slice(0, cut) || "/";
      // One path, or names that are told already.
      if (!everything(v.slice(cut + 1))) return /[*?[\0\uE005]/.test(v) || test.yes({ path: print(v) }) ? [v] : [`${v}/${SOME}`];
      const under = (rest: string) => dir.endsWith("/") ? dir + rest : `${dir}/${rest}`;
      if (passesEverything(test, (n) => print(under(n)))) return [v];
      const found = [under(SOME)];
      for (const at of dir.includes(UNKNOWN) ? [] : this.absolute(dir, dialect, st.cwd)) {
        const from = this.P.resolve(at);
        for (const place of this.places(from.slice(0, 2))) {
          if (!this.ctx.isInside(place, from)) continue;
          const rest = place.slice(from.length).split(/[\\/]/).filter(Boolean), entry = { path: print(rest.length ? under(rest.join("/")) : dir), folder: true };
          if (rest.length > most || rest.length < (self ? 0 : least)) continue;
          if (test.yes(entry)) found.push(place);
          else if (test.yes(entry, true)) found.push(under(UNKNOWN));
        }
      }
      return found;
    }))) };
  }
  /** The folders that are looked after, on this drive. */
  places(drive: string): string[] {
    const { win, home } = this.ctx, out = win ? WINDOWS_NAMES.map((n) => `${drive}\\${n}`) : POSIX_NAMES.map((n) => `/${n}`);
    for (let p = this.P.resolve(home); p !== this.P.dirname(p); p = this.P.dirname(p)) out.push(p);
    return out;
  }

  moved(name: string, args: string[], dialect: Dialect, st: State, depth: number): Out {
    const to = args.filter((a) => a === "-" || !/^-./.test(a) && !(dialect === "cmd" && /^\/d$/i.test(a))).flatMap((w) => this.expand(w, dialect, st, depth)).slice(0, dialect === "cmd" ? 1 : MAX_VALUES);
    if (!to.length && dialect !== "sh") return { values: st.cwd };
    const before = st.cwd;
    if (/^push/.test(name)) st.stack.push(before);
    st.cwd = !to.length ? [this.ctx.home] : to[0] === "-" ? st.before : uniq(to.flatMap((t) => this.absolute(t, dialect, before)));
    st.before = before;
    return NOTHING;
  }

  shell(name: string, args: string[], heredoc: string | undefined, dialect: Dialect, st: State, depth: number, input: Out, piped = false): Out {
    const inner = (): State => ({ ...st, vars: new Map(st.vars), stack: [] }), text = (from: number) => cross(args.slice(from).map((w) => w[0] === "{" && dialect === "ps" ? [w.slice(1, -1)] : this.expand(w, dialect, st, depth)), " ").slice(0, 8);
    let out = UNTOLD;
    if (SHELLS.has(name)) {
      const at = args.findIndex((a) => /^-[a-z]*c$/i.test(a));
      // "echo '...' | bash"
      if (at < 0) return heredoc !== undefined ? this.run(heredoc, "sh", inner(), depth + 1) : piped && args.every((a) => a.startsWith("-")) ? this.run(input.values.join(" ").replace(/\\n/g, "\n"), "sh", inner(), depth + 1) : UNTOLD;
      const next = inner(), more = args.slice(at + 2).map((w) => this.expand(w, dialect, st, depth));
      more.forEach((v, i) => next.vars.set(String(i), v));
      next.vars.set("@", uniq(more.slice(1).flat())), next.vars.set("*", next.vars.get("@")!);
      for (const t of this.expand(args[at + 1] ?? "", dialect, st, depth).slice(0, 8)) out = this.run(t, "sh", next, depth + 1, input);
      return out;
    }
    if (name === "cmd") {
      const at = args.findIndex((a) => /^\/\/?[ckr]$/i.test(a));
      // The quotes around the whole command are not part of it.
      if (at >= 0) for (const t of text(at + 1)) out = this.run(dialect === "cmd" ? args.slice(at + 1).join(" ").replace(/^"(.*)"$/s, "$1") : t.replace(/(^|\s)\/\/(?=[a-z]\b)/gi, "$1/"), "cmd", inner(), depth + 1);
      return out;
    }
    const typed = args.findIndex((a, i) => a === "-" && /^-c/i.test(args[i - 1] ?? "-c"));
    if (piped && (typed >= 0 || args.every((a) => /^-no/i.test(a)))) return this.run(input.values.map(plain).join("\n"), "ps", inner(), depth + 1);
    for (let i = 0; i < args.length; i++) {
      const flag = /^[-/\u2013\u2014]([a-z]+)$/i.exec(args[i])?.[1].toLowerCase();
      if (!flag || "command".startsWith(flag)) {
        for (const t of text(flag ? i + 1 : i)) out = this.run(t, "ps", inner(), depth + 1);
        // The quotes in the text of Start-Process are lost on the way; what was meant still counts.
        if (dialect === "cmd") this.run(args.slice(flag ? i + 1 : i).join(" "), "ps", inner(), depth + 1);
        return out;
      }
      if (flag === "ec" || "encodedcommand".startsWith(flag)) return this.run(Buffer.from(this.expand(args[i + 1] ?? "", dialect, st, depth)[0] ?? "", "base64").toString("utf16le"), "ps", inner(), depth + 1);
      if ("file".startsWith(flag)) return UNTOLD;
      if (!/^(nol|noe|nop|noni|sta|mta|i$|in)/.test(flag) || /^inp/.test(flag)) i++;
    }
    return UNTOLD;
  }

  /** Code of Python, Node or Ruby: on the command line, in a heredoc or on standard input. */
  oneLiner(args: string[], cmd: Command, dialect: Dialect, st: State, depth: number, input: Out) {
    const at = args.findIndex((a) => /^(-[a-z]*[cep]|--eval|--print|eval)$/i.test(a)), typed = args.every((a) => a.startsWith("-"));
    const codes = at >= 0 ? this.expand(args[at + 1] ?? "", dialect, st, depth) : !typed ? [] : cmd.here !== undefined ? this.sh(cmd.here, st, depth)
      : cmd.heredoc !== undefined ? [cmd.raw ? cmd.heredoc : cmd.heredoc.replace(/\$(?:(\w+)|\{(\w+)\})/g, (all, a, b) => { const [v] = this.variable(a ?? b, st, "sh"); return v && !v.includes(UNKNOWN) ? v : all; })] : input.values;
    for (const code of codes.slice(0, 8)) {
      codeDeletes(plain(code), this.ctx.home, {
        deletes: (paths, recursive) => this.deletes(paths, dialect === "ps" ? "ps" : "sh", st, { recursive }),
        shell: (text) => { for (const d of this.ctx.win ? ["sh", "cmd"] as const : ["sh"] as const) this.run(text, d, { ...st, vars: new Map(), stack: [] }, depth + 1); }
      });
    }
  }

  /** `find`: where it looks, and what its tests leave. */
  find(args: string[], st: State): Out {
    let i = 0;
    while (/^-([HLPO]|O\d)$/.test(args[i] ?? "")) i++;
    const from = i;
    while (i < args.length && !/^(-.|[(!,]$)/.test(args[i])) i++;
    const dirs = i > from ? args.slice(from, i) : ["."], tests = args.slice(i).map(plain), exec = tests.findIndex((t) => /^-(exec|execdir|ok|okdir)$/.test(t));
    const level = (name: string, other: number) => { const at = tests.indexOf(name); return at < 0 ? other : Number(tests[at + 1]) || 0; }, least = level("-mindepth", 0);
    const found = this.filtered({ values: dirs.map((d) => `${/^[\\/]+$/.test(d) ? "" : d.replace(/[\\/]+$/, "")}/**`), deep: true }, findTests(tests), "sh", st, { self: !least, least, most: level("-maxdepth", 99) }), command = exec < 0 ? "" : tests.slice(exec + 1).join(" ");
    if (tests.includes("-delete") || DELETES.test(`${command} `)) this.deletes(found.values, "sh", st);
    return found;
  }
  /** `fd pattern folder... -X command` */
  fd(args: string[], st: State, depth: number): Out {
    const at = args.findIndex((a) => /^(-[xX]|--exec|--exec-batch)$/.test(a)), own = (at < 0 ? args : args.slice(0, at)).map((w) => this.sh(w, st, depth)), free: string[][] = [];
    let ending = false;
    for (let i = 0; i < own.length; i++) {
      const o = own[i][0] ?? "";
      if (/^(-[etdEcSo]|--(extension|type|max-depth|exclude|size|owner|changed-\w+))$/.test(o)) ending ||= /^(-e|--extension)$/.test(o), i++;
      else if (!/^-./.test(o)) free.push(own[i]);
    }
    const dirs = free.slice(1).flat(), found = this.filtered({ values: (dirs.length ? dirs : ["."]).map((d) => `${d.replace(/(?!^)[\\/]+$/, "")}/**`), deep: true }, ending ? all([]) : grepTest(["-E", ...free[0]?.slice(0, 1).map(plain).filter((p) => p !== ".") ?? [""]]), "sh", st);
    const out = ending ? { values: found.values.map((v) => `${stripAll(v)}/${SOME}`) } : found;
    return at < 0 ? out : this.xargs(args.slice(at + 1).map((w) => w === "{}" ? "${__in}" : w), st, depth, out);
  }

  xargs(args: string[], st: State, depth: number, input: Out): Out {
    let i = 0, mark = "";
    for (; i < args.length && args[i].startsWith("-"); i++) {
      const a = args[i];
      if (/^-I/.test(a)) mark = a.length > 2 ? a.slice(2) : plain(this.sh(args[++i] ?? "{}", st, depth)[0] ?? "");
      else if (/^(-i|--replace)/.test(a)) mark = a.replace(/^(-i|--replace=?)/, "") || "{}";
      else if (/^-[nPLdsEa]$/.test(a)) i++;
    }
    st.vars.set("__in", input.values.length ? input.values : [UNKNOWN]);
    const words = args.slice(i).map((w) => mark ? w.split(mark).join("${__in}") : w);
    return words.length ? this.command({ words: mark ? words : [...words, "${__in}"], piped: false }, "sh", st, depth + 1, NOTHING, false) : input;
  }

  /** `if`, `for` and `set` of cmd.exe: the command that is left, or what the statement gives. */
  cmdStatement(words: string[], st: State, depth: number, input: Out): string[] | Out {
    const name = words[0]?.toLowerCase();
    if (name === "rem" || name?.startsWith("::")) return NOTHING;
    if (name === "else" || name === "do") return words.slice(1);
    if (name === "if") {
      let i = 1;
      while (/^(\/i|not)$/i.test(words[i] ?? "")) i++;
      return words.slice(/^(exist|defined|errorlevel)$/i.test(words[i] ?? "") || words[i]?.includes("==") && !/==$/.test(words[i]) ? i + (words[i].includes("==") ? 1 : 2) : i + 3);
    }
    if (name === "set") {
      const set = /^"?([^=]+)=(.*?)"?$/s.exec(words.slice(1).join(" "));
      if (set && !set[1].startsWith("/")) st.vars.set(set[1].toLowerCase(), this.cmd(set[2], st));
      return NOTHING;
    }
    if (name === "for") {
      const at = words.findIndex((w) => /^in$/i.test(w)), variable = /^%%?([a-z])$/i.exec(words[at - 1] ?? "")?.[1], option = words[1]?.toLowerCase();
      if (at < 0 || !variable) return UNTOLD;
      const list = (words[at + 1] ?? "").replace(/^\(|\)$/g, "").match(/"[^"]*"|[^\s,;]+/g) ?? [], root = option === "/r" && at > 3 ? `${this.cmd(words[2], st)[0]}\\` : "";
      st.vars.set(`%${variable.toLowerCase()}`, option === "/f" || option === "/l" ? [UNKNOWN] : uniq(list.flatMap((w) => this.cmd(w, st)).map((v) => root + v)));
      return this.command({ words: words.slice(at + 2).filter((w, i) => i || !/^do$/i.test(w)), piped: false }, "cmd", st, depth + 1, input, false);
    }
    if (name === "forfiles") {
      const value = (flag: string) => { const at = words.findIndex((w) => w.toLowerCase() === flag); return at < 0 ? null : words[at + 1] ?? ""; };
      st.vars.set("__in", (value("/p") === null ? st.cwd : this.cmd(value("/p")!, st)).map((d) => `${d}\\${value("/m")?.replace(/"/g, "") || "*"}`));
      return this.run((value("/c") ?? "").replace(/^"|"$/g, "").replace(/@(path|file|fname)/gi, "%__in%"), "cmd", st, depth + 1);
    }
    return words;
  }

  where(test: string, input: Out, st: State, depth: number): Out {
    return this.filtered(input, whereTest(test, (raw) => this.ps(raw, st, depth)), "ps", st);
  }
  /** Blocks that run for each item that comes in. */
  each(blocks: string[], input: Out, st: State, depth: number): Out {
    const outer = [st.vars.get("_"), st.vars.get("psitem")], deep = this.deep;
    st.vars.set("_", input.values), st.vars.set("psitem", input.values), this.deep ||= !!input.deep;
    let out = NOTHING;
    for (const b of blocks) out = this.run(b, "ps", st, depth + 1);
    this.deep = deep;
    ["_", "psitem"].forEach((k, i) => outer[i] ? st.vars.set(k, outer[i]!) : st.vars.delete(k));
    return { ...out, deep: input.deep };
  }

  /** `Start-Process`: the program with the text it is given. */
  startProcess(words: string[], st: State, depth: number): Out {
    let file: string[] | null = null, given: string[] | null = null;
    for (let i = 0; i < words.length; i++) {
      const p = /^[-\u2013\u2014]([a-z]+)(?::(.*))?$/is.exec(words[i]), n = p?.[1].toLowerCase() ?? "";
      if (p && /^(lo|lup|n|pas|usen|wa|whati|conf)/.test(n)) continue;
      const value = this.ps(p ? p[2] || words[++i] || "" : words[i], st, depth);
      if (p ? /^(f|pat|psp)/.test(n) : !file) file = value;
      else if (p ? n.startsWith("a") : !given) given = value;
    }
    const text = [file?.[0] ?? "", ...given ?? []].join(" ");
    return this.command({ words: text.match(/(?:"[^"]*"|[^\s"])+/g) ?? [""], piped: false }, "cmd", { ...st, vars: new Map(st.vars), stack: [] }, depth + 1, NOTHING, false);
  }

  /** The words a hashtable gives to a command as "@name". */
  splat(table: string): string[] {
    return splitTop(table.trim().replace(/^@\{|\}$/g, ""), ";").flatMap((l) => splitTop(l, "\n")).flatMap((l) => { const pair = /^\s*["']?([a-z]+)["']?\s*=\s*(.+?)\s*$/is.exec(l); return pair ? [`-${pair[1]}:${pair[2]}`] : []; });
  }
  params(words: string[], st: State, depth: number) {
    const named: Record<string, string[]> = {}, on = new Set<string>(), free: string[] = [];
    for (let i = 0; i < words.length; i++) {
      const p = /^[-\u2013\u2014]([a-z]+)(?::(.*))?$/is.exec(words[i]);
      if (!p) { words[i][0] !== "{" && free.push(words[i]); continue; }
      const n = p[1].toLowerCase(), full = VALUE_PARAMS.includes(n) ? n : SHORT_PARAMS[n] ?? SWITCHES.find((s) => s.startsWith(n)) ?? VALUE_PARAMS.find((s) => s.startsWith(n));
      if (full && SWITCHES.includes(full)) /^\$false$/i.test(p[2] ?? "") || on.add(full);
      else if (full) named[full] = this.ps(p[2] || words[++i] || "", st, depth);
    }
    return { named, on, free, paths: named.path ?? named.literalpath ?? named.pspath ?? null };
  }
  psCommand(name: string, words: string[], st: State, depth: number, input: Out, piped: boolean): Out {
    const args = words.slice(1), blocks = words.filter((w) => w[0] === "{").map((w) => w.slice(1, -1));
    if (name === "foreach" && /^\(/.test(args[0] ?? "")) {
      const loop = /^\(\s*\$(\w+)\s+in\s+(.*)\)$/is.exec(args[0]);
      if (loop) st.vars.set(loop[1].toLowerCase(), this.printed(loop[2], "ps", st, depth));
    } else if (/^(foreach-object|foreach|%)$/.test(name)) {
      const member = args.find((w) => /^\w+$/.test(w));
      if (!blocks.length) return /^delete$/i.test(member ?? "") ? (this.deletes(input.values, "ps", st), NOTHING) : input;
      return this.each(blocks, input, st, depth);
    }
    if (/^(where-object|where|\?)$/.test(name)) {
      return this.where(args.filter((a) => !/^-(filterscript|f\w*|property)$/i.test(a)).join(" "), input, st, depth);
    }
    if (/^(start-process|saps|start)$/.test(name)) return this.startProcess(args, st, depth);
    if (name === "invoke-expression" || name === "iex") {
      let out = UNTOLD;
      for (const t of piped ? input.values : this.params(args, st, depth).free.flatMap((w) => this.ps(w, st, depth))) out = this.run(t, "ps", st, depth + 1);
      return out;
    }
    if (blocks.length || /^(if|elseif|while|switch|return|throw|until)$/.test(name)) {
      for (const w of args) w[0] === "(" && this.ps(w, st, depth);
      let out = UNTOLD;
      for (const b of blocks) out = this.run(b, "ps", st, depth + 1);
      return name === "return" && args.length ? this.run(args.join(" "), "ps", st, depth + 1) : out;
    }
    const known = args.flatMap((w) => /^@\w+$/.test(w) ? st.vars.get(w.toLowerCase()) ?? [w] : [w]);
    const { named, on, free, paths } = this.params(known, st, depth), given = free.map((w) => this.ps(w, st, depth)), only = [...named.filter ?? [], ...named.include ?? []].filter((v) => !everything(v));
    if (PS_DELETE.has(name)) {
      const slash = free.some((w) => /^\/s$/i.test(w)), targets = [...paths ?? [], ...given.flat().filter((v) => !/^\/[a-z]$/i.test(v)), ...piped ? input.values : []];
      if ((this.deep || piped && input.deep) && targets.length) this.finding.tree = true;
      return this.deletes(only.length ? targets.flatMap((v) => only.map((o) => `${stripAll(v)}/${o}`)) : targets, "ps", st, { recursive: on.has("recurse") || slash || piped && !!input.deep || known.some((w) => /^@\w+$/.test(w)) }), NOTHING;
    }
    if (LISTING.has(name)) {
      const dirs = (paths ?? (given.length ? given.flat() : piped ? input.values : ["."])).map((d) => d.replace(/^~(?=$|[\\/])/, () => this.ctx.home));
      if (dirs.some((d) => /^env:./i.test(d))) return { values: dirs.flatMap((d) => this.variable(d, st, "ps")) };
      return { values: only.length ? dirs.flatMap((d) => only.map((o) => `${stripAll(d)}/${o}`)) : dirs.map((d) => this.within(d)), deep: on.has("recurse") };
    }
    switch (name) {
      case "get-item": case "gi": case "get-content": case "gc": case "type": case "cat": {
        const from = paths ?? (given.length ? given.flat() : input.values);
        // "(Get-Item env:X).Value"
        if (from.some((v) => /^env:./i.test(v))) return { values: from.flatMap((v) => /^env:./i.test(v) ? this.variable(v, st, "ps") : [v]) };
        return /^(get-item|gi)$/.test(name) ? { values: from } : piped ? input : UNTOLD;
      }
      case "invoke-cimmethod": case "icim": case "invoke-wmimethod": case "iwmi":
        if (words.some((w) => /^(-\w+:)?["']?format["']?$/i.test(w))) this.finding.disk = true;
        return UNTOLD;
      case "new-item": case "ni": case "resolve-path": case "rvpa": case "convert-path": case "write-output": case "write": case "echo":
        return { values: paths ?? (given.length ? given.flat() : input.values) };
      case "join-path": return { values: cross([paths ?? [], ...given, named.childpath ?? []].filter((l) => l.length), "\\") };
      case "split-path": return { values: (paths ?? given.flat()).map((v) => on.has("leaf") ? this.P.basename(v) : this.P.dirname(v)) };
      case "new-temporaryfile": return { values: [`${this.temp()}/${SOME}`] };
      case "new-object": {
        const type = [...named.typename ?? [], ...free].join(" "), info = /^(?:system\.)?io\.(?:directory|file)info\s*(.*)$/is.exec(type);
        return info ? { values: named.argumentlist ?? this.ps(info[1], st, depth) } : UNTOLD;
      }
      default: return piped && PASS.has(name) ? input : UNTOLD;
    }
  }
  /** A PowerShell statement that starts with a value: an assignment, a .NET call or the start of a pipe. */
  expression(text: string, st: State, depth: number, input: Out): Out {
    // "[string]$x = ..."
    for (let i = 0; i < 9 && text[0] === "["; i++) {
      const end = afterGroup(text, 0, "ps");
      if (!/^\s*[[$]/.test(text.slice(end, end + 20))) break;
      text = text.slice(end).trimStart();
    }
    const set = /^\$(?:\{([^}]+)\}|((?:\w+:)?\w+))\s*(\+?)=(?!=)\s*(.*)$/s.exec(text);
    const more = /^\$(\w+)(?:\.(\w+)|\[\s*["'](\w+)["']\s*\])\s*=(?!=)\s*(.*)$/s.exec(text), table = more && st.vars.get(`@${more[1].toLowerCase()}`);
    if (more && table) return st.vars.set(`@${more[1].toLowerCase()}`, [...table, `-${more[2] ?? more[3]}:${more[4]}`]), NOTHING;
    if (set) {
      const splat = `@${psName(set[1] ?? set[2]).toLowerCase()}`, own = /^(?:\[ordered\]\s*)?(@\{.*)$/is.exec(set[4])?.[1];
      own ? st.vars.set(splat, [...set[3] ? st.vars.get(splat) ?? [] : [], ...this.splat(own)]) : st.vars.delete(splat);
      const name = psName(set[1] ?? set[2]).toLowerCase(), out = this.run(set[4], "ps", st, depth + 1), values = out.values.length ? out.values : [UNKNOWN];
      st.vars.set(name, set[3] ? [UNKNOWN] : values);
      return { ...out, values };
    }
    const body = text.replace(/^\[void\]\s*/i, ""), yes = (a?: string) => /^\s*(\$true|1)\s*$/i.test(a ?? "");
    if (body[0] === "[") {
      const call = /^\s*::\s*["']?(\w+)["']?\s*(\(.*)$/s.exec(body.slice(afterGroup(body, 0, "ps")));
      if (call && /^delete/i.test(call[1])) {
        const args = splitTop(call[2].slice(1, afterGroup(call[2], 0, "ps") - 1), ",");
        if (/^deletedirectory$/i.test(call[1]) || yes(args[1])) this.deletes(this.ps(args[0], st, depth), "ps", st);
        else this.deletes(this.ps(args[0], st, depth), "ps", st, { recursive: false });
        return NOTHING;
      }
    }
    // The method of a volume: its first word is the file system.
    if (/\.format\s*\(\s*["'](?:ntfs|fat|fat32|exfat|refs)["']/i.test(body)) this.finding.disk = true;
    const method = /\.(delete|deletefolder)\s*\(/i.exec(body), open = method ? method.index + method[0].length - 1 : 0;
    if (method && afterGroup(body, open, "ps") >= body.trimEnd().length) {
      const arg = body.slice(open + 1, afterGroup(body, open, "ps") - 1);
      if (/^deletefolder$/i.test(method[1])) this.deletes(this.ps(splitTop(arg, ",")[0], st, depth), "ps", st);
      else this.deletes(this.ps(body.slice(0, method.index), st, depth), "ps", st, { recursive: yes(arg) || /\.getfolder\s*\(/i.test(body) });
      return NOTHING;
    }
    // "(gci x)" and "@(...)" keep what the commands inside listed.
    const group = /^[$@]?\(/.exec(body);
    if (group && afterGroup(body, group[0].length - 1, "ps") >= body.length) return this.run(body.slice(group[0].length, -1), "ps", st, depth + 1, input);
    return { values: this.ps(body, st, depth) };
  }

  // --- judging --------------------------------------------------------------
  /** Not recursive: only a wildcard for everything counts, and nothing is said about what is not told. */
  deletes(targets: string[], dialect: Dialect, st: State, { recursive = true } = {}) {
    for (const t of targets) {
      if (!t || !recursive && !everything(t.split(/[\\/]/).pop()!)) continue;
      for (const full of this.absolute(t, dialect, st.cwd)) {
        let verdict = this.judged.get(full);
        if (verdict === undefined) {
          if (this.judged.size >= MAX_JUDGED) return void (this.finding.lost = true);
          this.judged.set(full, verdict = this.judge(full));
        }
        if (verdict === "system") this.finding.system = true;
        else if (verdict === "unknown" && recursive) this.finding.unknown = true;
      }
    }
  }
  /** The full paths a word stands for; none for places that are no files, such as the registry. */
  absolute(value: string, dialect: Dialect, cwd: string[]): string[] {
    let v = value.trim();
    if (!this.ctx.win) v = v.replace(/^(.+)\/\/.*?([^/]+)$/, "$1/$2");
    if (!this.ctx.win) return v.startsWith("/") || v.startsWith(UNKNOWN) ? [v] : v === "~" || v.startsWith("~/") && dialect === "ps" ? [this.ctx.home + v.slice(1)] : cwd.map((c) => `${c}/${v}`);
    v = v.replace(/^(?:[\w.]+\\)?filesystem::/i, "").replace(/^[\\/]{2}[?.][\\/](?=[a-z]:)/i, "").replace(/^[\\/]{2}(?:localhost|127\.0\.0\.1|\.)[\\/]([a-z])\$/i, "$1:");
    if (dialect === "ps" && /^(hk\w+|registry|env|variable|function|alias|cert|wsman):/i.test(v)) return [];
    if (dialect === "ps" && /^~(?=$|[\\/])/.test(v)) v = this.ctx.home + v.slice(1);
    // "$HOME/$f" with a name that a listing gave: the name counts, not its folder.
    const listed = /^(.+)[\\/][a-z]:[\\/].*?([^\\/]+)$/i.exec(v);
    if (listed) v = `${listed[1]}\\${listed[2]}`;
    if (/^\w{2,}:/.test(v)) return [UNKNOWN + v.replace(/^\w+:/, "")];
    const drive = /^([a-z]):(.*)$/is.exec(v) ?? (dialect === "sh" ? /^\/(?:mnt\/|cygdrive\/)?([a-z])((?:[\\/].*)?)$/is.exec(v) : null);
    if (drive) return [`${drive[1]}:\\${drive[2].replace(/^[\\/]+/, "")}`];
    if (v.startsWith(UNKNOWN)) return [v];
    if (dialect === "sh" && /^\/(?!\/)/.test(v)) return /^\/tmp(\/|$)/.test(v) ? [this.temp() + v.slice(4)] : [v];
    if (/^[\\/]{2}/.test(v)) return [v];
    return cwd.map((c) => /^[\\/]/.test(v) ? /^[a-z]:/i.test(c) ? c.slice(0, 2) + v : UNKNOWN + v : `${c}\\${v}`);
  }
  judge(full: string): "system" | "unknown" | null {
    const { ctx } = this, sep = ctx.win ? "\\" : "/", parts: string[] = [];
    // On Windows a path such as "/usr" is one of Git Bash or WSL.
    const shellRoot = ctx.win && /^\/(?!\/)/.test(full), share = ctx.win && /^[\\/]{2}/.test(full);
    full.split(ctx.win ? /[\\/]+/ : /\/+/).forEach((p, i) => {
      if (p === "." || !p && i) return;
      p === ".." && parts.length ? parts.at(-1)!.includes(UNKNOWN) ? parts.push(UNKNOWN) : parts.length > 1 && parts.pop() : parts.push(p);
    });
    while (parts.length > 1 && everything(parts.at(-1)!)) parts.pop();
    const last = parts.at(-1)!, like = parts.map(pattern), names = ctx.win ? WINDOWS_NAMES : POSIX_NAMES, places = this.places(parts[0]);
    const first = parts.findIndex((p) => p.includes(UNKNOWN));
    if (first >= 0) {
      // A folder that is told: only what lies in it can be meant.
      const known = !first || shellRoot || share ? null : parts.slice(0, first).join(sep) || sep;
      if (known && known !== sep && !places.some((p) => ctx.isInside(p, known))) return this.critical(`${known}${sep}${SOME}`) ? "unknown" : null;
      if (last.replace(/[\0*?[\]]/g, "").replace(/[^\p{L}\p{N}\uE005]/gu, "")) {
        // The folder has a name of its own; only one that is also the name of such a folder leaves a doubt.
        return [...names, ...ctx.home.toLowerCase().split(/[\\/]/).filter((n) => n && !n.endsWith(":"))].some((n) => like.at(-1)!.test(n)) || known && this.critical(`${known}${sep}${SOME}`) ? "unknown" : null;
      }
      if (parts.length === 1) return "unknown";
      return this.judge(parts.slice(0, -1).join(sep) + sep) && "unknown";
    }
    if (shellRoot) return parts.length === 1 || parts.length === 2 && POSIX_NAMES.some((n) => pattern(last).test(n)) ? "system" : null;
    const abs = share ? `\\\\${parts.slice(1).join("\\")}` : parts.length === 1 ? `${parts[0]}${sep}` : parts.join(sep);
    if (/[*?[]/.test(abs)) {
      if (this.critical(abs.replace(/[*?[\]]/g, SOME))) return "system";
      return places.some((p) => { const own = p.split(/[\\/]/); return own.length === like.length && own.every((n, i) => like[i].test(n)); }) ? "system" : null;
    }
    // A link itself may go; what is inside the folder it leads to may not.
    const real = full !== abs && /[\\/*]$/.test(full) || /~\d/.test(last) || parts.length < 2 ? ctx.real(abs) : this.P.join(ctx.real(this.P.dirname(abs)), last);
    return this.critical(abs) || this.critical(real) ? "system" : null;
  }
  critical(abs: string): boolean {
    return isProtected(abs, this.ctx);
  }
}
function psName(name: string) {
  return name.replace(/^(?:global|script|local|private|using|variable):/i, "");
}
function stripAll(v: string) {
  return v.replace(/[\\/](?:\*+|\*\.\*)$/, "");
}
function pattern(name: string): RegExp {
  return new RegExp(`^${name.replace(/[\\^$.|+(){}]/g, "\\$&").replace(/\0/g, "*").replace(/\[[^\]]*\]|[[\]]/g, "?").replace(/\*+/g, ".*").replace(/\?/g, ".")}$`, "i");
}

export function assessDeletion(command: string, powershell: boolean, ctx: DeleteContext): DeleteFinding {
  const follower = new Follower(ctx);
  try {
    follower.run(command, powershell ? "ps" : "sh", { vars: new Map(), cwd: [ctx.cwd], before: [UNKNOWN], stack: [] }, 0);
  } catch {
    follower.finding.lost = true;
  }
  return follower.finding;
}
