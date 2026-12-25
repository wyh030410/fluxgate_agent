/**
 * What a command deletes. It is followed the way a shell reads it: changes of folder, simple variables, wildcards, pipes,
 * loops, nested shells and .NET calls. `system`: a drive root, the home folder or a system folder goes, or everything
 * directly inside one. `disk`: a disk is formatted or overwritten. `unknown`: a recursive delete whose target the text does
 * not tell. A safety net, not a proof: scripts, aliases and most other programs can delete without being seen here.
 */
import path from "node:path";

type Dialect = "sh" | "ps" | "cmd";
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
/** `lost`: the command was too long or too deep to follow. */
export type DeleteFinding = { system: boolean; disk: boolean; unknown: boolean; lost: boolean };
type Command = { words: string[]; piped: boolean; heredoc?: string };
type Item = Command | "open" | "close";
/** What a command prints, as path patterns ("dir/**": every file below); `deep`: it lists whole trees. */
type Out = { values: string[]; deep?: boolean };
type State = { vars: Map<string, string[]>; cwd: string[]; before: string[]; stack: string[][] };

/** A piece of a value that the text does not tell. */
const UNKNOWN = "\0";
/** Stands for "some of the names in here". */
const SOME = "\uE005";
const MAX_VALUES = 200, MAX_DEPTH = 8, MAX_STEPS = 3000, MAX_LENGTH = 4000;
const NOTHING: Out = { values: [] }, UNTOLD: Out = { values: [UNKNOWN] };

// Wildcards and "~" that a POSIX shell takes literally because they are quoted.
const QUOTED: Record<string, string> = { "*": "\uE001", "?": "\uE002", "[": "\uE003", "~": "\uE004" };
const PLAIN = Object.fromEntries(Object.entries(QUOTED).map(([a, b]) => [b, a]));
const quoted = (s: string) => s.replace(/[*?[~]/g, (c) => QUOTED[c]);
const plain = (s: string) => s.replace(/[\uE001-\uE004]/g, (c) => PLAIN[c]);

const EVERYTHING = /^(?:\?*\*+|\*\.\*|\.\*|\.\[[!^]\.\]\*|\.\.?\?\*)$/;
const WINDOWS_NAMES = ["windows", "system32", "program files", "program files (x86)", "programdata", "users"];
const POSIX_NAMES = ["bin", "boot", "dev", "etc", "home", "lib", "lib64", "opt", "proc", "root", "sbin", "sys", "usr", "var", "users", "system", "library", "applications", "volumes", "mnt", "media"];
/** Folders whose first two levels are the system; what lies deeper (/var/www/html, /usr/share/x) is content. */
const SHALLOW = /^\/(?:usr|var|library|applications)(?:\/|$)/i;
/** Format and partition tools, and those that overwrite a device. */
const DISK_TOOLS = /^(?:mkfs(?:\..+)?|mke2fs|mkntfs|mkdosfs|newfs(?:_\w+)?|format|format-volume|clear-disk|initialize-disk|remove-partition|reset-physicaldisk|diskpart|diskutil|fdisk|parted|sgdisk|wipefs|blkdiscard|dd|shred|sdelete(?:64)?|wipe)$/;

/** A drive that is mounted into a folder on macOS or Linux, or the folder that holds them. */
export function isMountedDrive(abs: string, home: string): boolean {
  const p = abs.replace(/\/+$/, ""), user = home.split("/").pop() ?? "";
  return /^\/(?:Volumes|mnt|media)(?:\/[^/]+)?$/i.test(p) || !!user && [`/media/${user}`, `/run/media/${user}`].some((d) => p === d || p.startsWith(`${d}/`) && !p.slice(d.length + 1).includes("/"));
}
/** Whether a name pattern leaves only some of the names: it has letters or digits outside character classes. */
const tells = (pattern: string) => pattern.includes(UNKNOWN) || !/\(\?<?!/.test(pattern) && !/^\^?\[[!^]/.test(pattern) && /[\p{L}\p{N}]/u.test(pattern.replace(/\\[a-z]/gi, "").replace(/\[[^\]]*\]/g, ""));

const uniq = (list: string[]) => [...new Set(list.map((v) => v.length > MAX_LENGTH ? UNKNOWN : v))];
/** Too many combinations: the rest is not told. */
const few = (list: string[]) => list.length > MAX_VALUES ? [...list.slice(0, MAX_VALUES), UNKNOWN] : list;
/** Every combination of the values, one after the other. */
const cross = (parts: string[][], between = "") => parts.reduce<string[]>((all, next, i) => few(uniq(all.flatMap((a) => next.map((b) => i ? a + between + b : b)))), [""]);

/** Text that says only one thing stays in one piece. */
const add = (parts: string[][], values: string[]) => {
  const last = parts.at(-1);
  if (last?.length === 1 && values.length === 1) last[0] += values[0];
  else parts.push([...values]);
};

// ---------------------------------------------------------------------------
// Reading the text
// ---------------------------------------------------------------------------
/** The index after the quoted text that starts at `i`. */
function afterQuote(text: string, i: number, dialect: Dialect): number {
  const q = text[i];
  for (let j = i + 1; j < text.length; j++) {
    const c = text[j];
    if (c === q) {
      if (dialect === "ps" && text[j + 1] === q) { j++; continue; }
      return j + 1;
    }
    if (q === '"' && dialect === "sh" && c === "\\" || q === '"' && dialect === "ps" && c === "`") j++;
    else if (q === '"' && dialect !== "cmd" && c === "$" && text[j + 1] === "(") j = afterGroup(text, j + 1, dialect) - 1;
  }
  return text.length;
}
/** The index after the bracket that closes the one at `i`. */
function afterGroup(text: string, i: number, dialect: Dialect): number {
  const close = text[i] === "(" ? ")" : text[i] === "{" ? "}" : "]", open = text[i];
  let depth = 0;
  for (let j = i; j < text.length; j++) {
    const c = text[j];
    if (c === '"' || c === "'" && dialect !== "cmd") j = afterQuote(text, j, dialect) - 1;
    else if (c === (dialect === "sh" ? "\\" : dialect === "ps" ? "`" : "^")) j++;
    else if (c === open) depth++;
    else if (c === close && --depth === 0) return j + 1;
  }
  return text.length;
}
/** The parts of `text` between separators that stand outside quotes and brackets. */
function splitTop(text: string, sep: string): string[] {
  const out: string[] = [];
  let from = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"' || c === "'") i = afterQuote(text, i, "ps") - 1;
    else if (c === "`") i++;
    else if (c === "(" || c === "{" || c === "[") i = afterGroup(text, i, "ps") - 1;
    else if (c === sep) out.push(text.slice(from, i)), from = i + 1;
  }
  return [...out, text.slice(from)];
}

function read(text: string, dialect: Dialect): Item[] {
  const items: Item[] = [], pending: { end: string; tabs: boolean; of: number }[] = [];
  let words: string[] = [], cur = "", has = false, piped = false, drop = false;
  const endWord = () => {
    if (has) drop ? drop = false : words.push(cur);
    cur = "", has = false;
  };
  const endCommand = (pipe = false) => {
    endWord();
    drop = false;
    if (words.length) items.push({ words, piped }), words = [], piped = pipe;
    else if (pipe) piped = true;
  };
  const take = (to: number) => (cur += text.slice(at, to), has = true, at = to - 1);
  let at = 0;
  for (; at < text.length; at++) {
    const c = text[at], next = text[at + 1];
    if (dialect === "ps" && c === "@" && (next === "'" || next === '"') && /^\s*\n/.test(text.slice(at + 2, at + 80))) {
      const end = text.indexOf(`\n${next}@`, at), stop = end < 0 ? text.length : end, body = text.slice(text.indexOf("\n", at) + 1, stop);
      cur += next + body.split(next).join(next + next) + next, has = true, at = end < 0 ? text.length : end + 2;
    } else if (c === '"' || c === "'" && dialect !== "cmd") take(afterQuote(text, at, dialect));
    else if (c === "\\" && dialect === "sh" || c === "`" && dialect === "ps") {
      const cut = /^\r?\n/.exec(text.slice(at + 1, at + 3));
      cut ? at += cut[0].length : take(Math.min(at + 2, text.length));
    } else if (c === "^" && dialect === "cmd") {
      const cut = /^\r?\n/.exec(text.slice(at + 1, at + 3));
      cut ? at += cut[0].length : (cur += next ?? "", has = true, at++);
    } else if (c === "`" && dialect === "sh") {
      const end = text.indexOf("`", at + 1);
      take(end < 0 ? text.length : end + 1);
    } else if (c === "$" && (next === "(" || next === "{") && dialect !== "cmd") cur += c, at++, take(afterGroup(text, at, dialect));
    else if (dialect === "ps" && c === "<" && next === "#") {
      const end = text.indexOf("#>", at);
      at = end < 0 ? text.length : end + 1;
    } else if (c === "#" && !has && dialect !== "cmd") {
      const end = text.indexOf("\n", at);
      at = (end < 0 ? text.length : end) - 1;
    } else if (c === "\n") {
      endCommand(piped && !words.length && !has);
      for (const doc of pending.splice(0)) {
        const lines: string[] = [];
        for (let done = false; !done && at < text.length; ) {
          const end = text.indexOf("\n", at + 1), stop = end < 0 ? text.length : end, line = text.slice(at + 1, stop).replace(/\r$/, "");
          at = stop;
          (doc.tabs ? line.trimStart() : line) === doc.end ? done = true : lines.push(line);
        }
        const owner = items[doc.of];
        if (owner && typeof owner !== "string") owner.heredoc = lines.join("\n");
      }
    } else if (/\s/.test(c)) endWord();
    else if (c === ";" && dialect !== "cmd") endCommand();
    else if (c === "|") next === "|" ? (at++, endCommand()) : (next === "&" && at++, endCommand(true));
    else if (c === "&") {
      if (next === ">") endWord(), at++, text[at + 1] === ">" && at++, drop = true;
      else if (next === "&") at++, endCommand();
      else if (dialect === "ps" && !has && !words.length) words.push("&");
      else endCommand();
    } else if (c === "<" || c === ">") {
      if (/^[\d*]$/.test(cur)) cur = "", has = false;
      endWord();
      if (next === "(" && dialect === "sh") { cur = UNKNOWN, has = true, at = afterGroup(text, at + 1, dialect) - 1; continue; }
      const doc = dialect === "sh" ? /^<<(-?)\s*(['"]?)([\w.-]+)\2/.exec(text.slice(at, at + 200)) : null;
      if (doc) pending.push({ end: doc[3], tabs: !!doc[1], of: items.length }), at += doc[0].length - 1;
      else {
        while (/[<>&|]/.test(text[at + 1] ?? "")) at++;
        // "2>&1" names no file.
        text[at] === "&" && /[\d-]/.test(text[at + 1] ?? "") ? at++ : drop = true;
      }
    } else if (c === "(") {
      if (dialect === "ps") /^[a-z]+$/i.test(cur) && endWord(), take(afterGroup(text, at, dialect));
      else if (dialect === "sh" && has && /[=!@*+?]$/.test(cur) || dialect === "cmd" && !has && /^in$/i.test(words.at(-1) ?? "")) take(afterGroup(text, at, dialect));
      else if (next === ")") words = [], cur = "", has = false, at++;
      else endCommand(), items.push("open");
    } else if (c === ")") endCommand(), dialect !== "ps" && items.push("close");
    else if (dialect === "ps" && c === "{") {
      if (cur !== "@") endWord(), take(afterGroup(text, at, dialect)), endWord();
      else take(afterGroup(text, at, dialect));
    } else if (dialect === "ps" && c === "}") endCommand();
    else cur += c, has = true;
  }
  endCommand();
  return items;
}

// ---------------------------------------------------------------------------
// Following the commands
// ---------------------------------------------------------------------------
const SH_WORDS = new Set(["if", "then", "elif", "else", "do", "while", "until", "!", "{", "}", "fi", "done", "esac", "coproc"]);
/** Commands that run the command after them, and which of their options take a word. */
const WRAPPERS: Record<string, RegExp | null> = {
  sudo: /^(?:-[ugpCTDUhRrt]|--(?:user|group|prompt|chdir|chroot|host|role|type|other-user|command-timeout))$/, doas: /^-[uC]$/, env: /^(?:-[uC]|--unset|--chdir)$/, timeout: /^(?:-[ks]|--signal|--kill-after)$/, nice: /^(?:-n|--adjustment)$/, ionice: /^-[cnp]$/, stdbuf: /^-[ioe]$/, exec: /^-a$/, time: /^-[fo]$/,
  wsl: /^(?:-[du]|--distribution|--user|--cd)$/, npx: /^(?:-p|--package)$/, bunx: null, pnpx: null, command: null, nohup: null, builtin: null, winpty: null, busybox: null, setsid: null, caffeinate: null, call: null, start: null
};
const baseOf = (word: string) => (word.split(/[\\/]/).pop() ?? "").toLowerCase().replace(/\.(exe|cmd|bat|com)$/, "");
const PS_DELETE = new Set(["remove-item", "ri", "rm", "rmdir", "rd", "del", "erase"]);
const LISTING = new Set(["get-childitem", "gci", "dir", "ls"]);
/** They hand on what comes in, or a part that the text does not tell. */
const PASS = new Set(["sort", "uniq", "head", "tail", "tr", "sed", "awk", "gawk", "cut", "tee", "cat", "tac", "xargs", "sort-object", "select-object", "select", "tee-object", "get-unique", "out-string", "where-object", "where", "?"]);
const SHELLS = new Set(["bash", "sh", "zsh", "dash", "ksh"]);
const SWITCHES = ["recurse", "force", "confirm", "whatif", "verbose", "debug", "directory", "file", "hidden", "readonly", "system", "name", "passthru", "resolve", "parent", "leaf"];
const VALUE_PARAMS = ["path", "literalpath", "pspath", "filter", "include", "exclude", "credential", "stream", "erroraction", "warningaction", "errorvariable", "outvariable", "depth", "attributes", "childpath", "additionalchildpath", "stackname", "inputobject", "typename", "argumentlist", "itemtype", "value"];
const SHORT_PARAMS: Record<string, string> = { ea: "erroraction", wa: "warningaction", ev: "errorvariable", ov: "outvariable", lp: "literalpath", ad: "directory", af: "file", f: "force", s: "recurse" };

class Follower {
  finding: DeleteFinding = { system: false, disk: false, unknown: false, lost: false };
  steps = 0;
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
      HOMEDRIVE: drive, HOMEPATH: ctx.home.slice(2), SYSTEMDRIVE: "C:", SYSTEMROOT: "C:\\Windows", WINDIR: "C:\\Windows", PROGRAMFILES: "C:\\Program Files", "PROGRAMFILES(X86)": "C:\\Program Files (x86)",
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
      const member = /^\.(\w+)(?:\(\s*\))?/.exec(m), index = /^\[[^\]]*\]/.exec(m);
      if (index) return rest(values, m.slice(index[0].length));
      if (/^[\\/]/.test(m)) return cross([values, this.psText(m.replace(/["']/g, ""), st, depth)]);
      if (!member) return [UNKNOWN];
      const after = m.slice(member[0].length);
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
      const end = afterGroup(t, 0, "ps"), type = t.slice(1, end - 1).toLowerCase(), call = /^\s*::\s*["']?(\w+)["']?\s*(\(.*)?$/s.exec(t.slice(end));
      if (!call) return this.ps(t.slice(end), st, depth);
      const method = call[1].toLowerCase(), args = call[2] ? splitTop(call[2].slice(1, afterGroup(call[2], 0, "ps") - 1), ",").map((a) => this.ps(a, st, depth)) : [];
      if (/environment$/.test(type) && method === "getfolderpath") return /^(userprofile|personal\s*home)$/i.test(args[0]?.[0] ?? "") ? [this.ctx.home] : [UNKNOWN];
      if (/environment$/.test(type) && method === "getenvironmentvariable") return (args[0] ?? []).flatMap((n) => this.variable(`env:${n}`, st, "ps"));
      if (method === "combine" || method === "join") return cross(args, "\\");
      if (method === "gettemppath") return [this.temp()];
      if (method === "getcurrentdirectory" || method === "currentdirectory") return st.cwd;
      if (method === "getfullpath" || method === "new") return args[0] ?? [UNKNOWN];
      if (/^(get|enumerate)(directories|files|filesystementries)$/.test(method)) return (args[0] ?? []).map((d) => `${d}\\*`);
      return [UNKNOWN];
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
        st.vars.set(name, more ? cross([this.variable(name, st, "sh"), now]) : now);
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
    if (dialect === "cmd") {
      const glued = /^([a-z]+)((?:\/[a-z?]+)+)$/i.exec(words[0]);
      if (glued) words = [glued[1], glued[2], ...words.slice(1)];
    }
    if (dialect !== "sh" && /^[a-z]:\\?$/i.test(words[0])) return st.cwd = [`${words[0].slice(0, 2)}\\`], NOTHING;
    const first = words[0][0] === "{" ? "" : plain(this.expand(words[0], dialect, st, depth)[0] ?? ""), name = baseOf(first), args = words.slice(1);
    const values = () => args.flatMap((w) => this.expand(w, dialect, st, depth));

    if (DISK_TOOLS.test(name) && this.ctx.wipesDisk?.([name, ...values().map(plain)])) this.finding.disk = true;
    if (SHELLS.has(name) || /^(powershell|pwsh|cmd)$/.test(name)) return this.shell(name, args, cmd.heredoc, dialect, st, depth, input, piped);
    if (/^(python[\d.]*|py|node|deno|bun|ruby)$/.test(name)) return this.oneLiner(args, dialect, st, depth), UNTOLD;
    if (name === "rimraf") return this.deletes(values().filter((v) => !v.startsWith("-")), dialect, st), NOTHING;
    if (/^(cd|chdir|pushd|set-location|sl|push-location)$/.test(name)) return this.moved(name, args, dialect, st, depth);
    if (name === "popd" || name === "pop-location") return st.cwd = st.stack.pop() ?? [UNKNOWN], NOTHING;
    if (name === "pwd" || name === "get-location" || name === "gl") return { values: st.cwd };
    // Git Bash needs "//MIR".
    if (name === "robocopy" && args.some((a) => /^\/{1,2}(mir|purge)$/i.test(a))) {
      const dirs = values().filter((v) => !/^\/{1,2}[a-z\d]+(:\S*)?$/i.test(v));
      return dirs[1] && this.deletes([dirs[1]], dialect, st), NOTHING;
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
      case "xargs": return this.xargs(args, st, depth, input);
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
        return { values: /^-\w*d/.test(options) ? dirs : (dirs.length ? dirs : ["."]).map((d) => this.within(d)) };
      }
      case "echo": case "printf": return { values: values().filter((v) => !/^-[neE]+$/.test(v) && !(name === "printf" && /%|^\\n$/.test(v))) };
      case "mktemp": return { values: [`${this.temp()}/${SOME}`] };
      case "dirname": return { values: values().map((v) => this.P.dirname(v)) };
      case "basename": return { values: values().slice(0, 1).map((v) => this.P.basename(v)) };
      case "realpath": case "readlink": case "cygpath": return { values: values().filter((v) => !v.startsWith("-")) };
      case "git": return { values: /^(ls-files|diff|status|clean)$/.test(args[0] ?? "") ? [SOME] : [UNKNOWN] };
      case "grep": case "egrep": case "rg": case "fd": {
        if (!piped) return { values: [SOME] };
        const pattern = plain(values().find((v) => !v.startsWith("-")) ?? "");
        return args.some((a) => /^-\w*v|^--invert/.test(a)) || !tells(pattern) ? input : this.some(input);
      }
      default: return piped && PASS.has(name) ? input : UNTOLD;
    }
  }
  unwrapped(words: string[], dialect: Dialect): string[] {
    // In PowerShell "start" is Start-Process.
    for (let name; words.length && Object.hasOwn(WRAPPERS, name = baseOf(words[0])) && !(dialect === "ps" && name === "start"); ) {
      let i = 1;
      for (; i < words.length; i++) {
        if (WRAPPERS[name]?.test(words[i])) i++;
        else if (!/^-|^[A-Za-z_]\w*=/.test(words[i]) && !(name === "start" && /^(\/|".*"$)/.test(words[i]) && i < words.length - 1) && !(name === "timeout" && /^[\d.]+[smhd]?$/.test(words[i]))) break;
      }
      words = words.slice(i);
    }
    return words;
  }
  within(dir: string) {
    return /[*?[]/.test(this.P.basename(dir)) ? dir : `${dir}/*`;
  }
  /** Only some of what is listed. */
  some(input: Out): Out {
    return { ...input, values: input.values.map((v) => `${stripAll(v)}/${SOME}`) };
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

  /** Code of Python, Node or Ruby on the command line: calls that delete a folder that is written out or is the home folder. */
  oneLiner(args: string[], dialect: Dialect, st: State, depth: number) {
    const at = args.findIndex((a) => /^(-[a-z]*[cep]|--eval|--print|eval)$/i.test(a));
    if (at < 0) return;
    const HOME = /^(?:\w+\.)*(?:homedir\(\)|home\(\)|expanduser\(\s*["']~["']\s*\)|environ(?:\.get\(|\[)["'](?:HOME|USERPROFILE)["'][\])]|env\.(?:HOME|USERPROFILE)|env\[["'](?:HOME|USERPROFILE)["']\]|dir\.home)$/i;
    const value = (raw: string): string | null => {
      const t = raw.trim(), text = /^[rfub]?(["'`])((?:(?!\1).)*)\1$/s.exec(t);
      if (HOME.test(t.replace(/^require\(["'](?:node:)?os["']\)/, "os"))) return this.ctx.home;
      if (text) return text[2].replace(/\\\\/g, "\\");
      const wrapped = /^(?:str|(?:\w+\.)*(?:Path|resolve|expanduser))\((.*)\)$/s.exec(t), joined = /^(?:\w+\.)*join\((.*)\)$/s.exec(t);
      if (joined) { const parts = splitTop(joined[1], ",").map(value); return parts.every((p) => p !== null) ? parts.join("/") : null; }
      const inner = wrapped ? value(wrapped[1]) : null;
      return inner && /^~(?=$|\/)/.test(inner) ? this.ctx.home + inner.slice(1) : inner;
    };
    for (const code of this.expand(args[at + 1] ?? "", dialect, st, depth).slice(0, 8).map(plain))
      for (const call of code.matchAll(/(?:\b(?:rmtree|rmSync|rmdirSync|rmdir|removeSync|emptyDirSync|rm_rf|rm_r|remove_entry_secure)|\.rm)\s*(?=\()/g)) {
        const open = call.index + call[0].length, target = value(splitTop(code.slice(open + 1, afterGroup(code, open, "ps") - 1), ",")[0]);
        if (target !== null) this.deletes([target], dialect === "sh" ? "sh" : "ps", st);
      }
  }

  /** Whether the tests of `find` leave only some of the files. What stands after the delete no longer counts. */
  narrows(tests: string[]): boolean {
    let i = 0, over = false;
    const any = (): boolean => {
      const before = over;
      let all = every(), after = over;
      while (/^(-o|-or|,)$/.test(tests[i] ?? "")) i++, over = before, all = every() && all, after ||= over;
      return over = after, all;
    };
    const every = (): boolean => {
      let some = false;
      while (i < tests.length && !/^(-o|-or|,|\))$/.test(tests[i])) {
        const before = over;
        if (one() && !before) some = true;
      }
      return some;
    };
    const one = (): boolean => {
      const t = tests[i++];
      if (t === undefined) return false;
      if (/^(!|-not)$/.test(t)) return one(), false;
      if (t === "(") { const inner = any(); return i++, inner; }
      if (t === "-empty") return true;
      if (/^-(exec|execdir|ok|okdir)$/.test(t)) {
        const from = i;
        while (i < tests.length && !/^(;|\+)$/.test(tests[i])) i++;
        if (/(^|[\s/;&|'"])(rm|unlink|shred)\s/.test(tests.slice(from, i++).join(" ") + " ")) over = true;
      } else if (t === "-delete") over = true;
      return /^-i?(name|path|wholename|regex)$/.test(t) && tells(plain(tests[i++] ?? ""));
    };
    return any();
  }
  /** `find`: where it looks, and whether a pattern leaves only some of the files. */
  find(args: string[], st: State): Out {
    let i = 0;
    while (/^-([HLPO]|O\d)$/.test(args[i] ?? "")) i++;
    const from = i;
    while (i < args.length && !/^(-.|[(!,]$)/.test(args[i])) i++;
    const dirs = i > from ? args.slice(from, i) : ["."], tests = args.slice(i), exec = tests.findIndex((t) => /^-(exec|execdir|ok|okdir)$/.test(t));
    const found = dirs.map((d) => `${d.replace(/[\\/]+$/, "")}/${this.narrows(tests) ? SOME : "**"}`), command = exec < 0 ? "" : tests.slice(exec + 1).join(" ");
    if (tests.includes("-delete") || /(^|[\s/;&|'"])(rm|unlink|shred)\s/.test(command)) this.deletes(found, "sh", st);
    return { values: found };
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

  /** Whether the test of `Where-Object` leaves only some of the items: every way through it names something. */
  selects(test: string): boolean {
    const t = test.trim(), parts = (word: RegExp) => {
      const out: string[] = [];
      let from = 0;
      for (let i = 0; i < t.length; i++) {
        const hit = t[i] === "-" && word.exec(t.slice(i, i + 5));
        if (/["']/.test(t[i])) i = afterQuote(t, i, "ps") - 1;
        else if (/[({[]/.test(t[i])) i = afterGroup(t, i, "ps") - 1;
        else if (hit) out.push(t.slice(from, i)), from = i + hit[0].length, i = from - 1;
      }
      return [...out, t.slice(from)];
    };
    if (/^[({]/.test(t) && afterGroup(t, 0, "ps") >= t.length) return this.selects(t.slice(1, -1));
    const either = parts(/^-or\b/i), both = either.length > 1 ? [] : parts(/^-and\b/i);
    if (either.length > 1) return either.every((p) => this.selects(p));
    if (both.length > 1) return both.some((p) => this.selects(p));
    if (/^(!|-not\b)/i.test(t)) return false;
    // By name, not by kind, size or date.
    const by = /^(?:\$(?:_|psitem)(?:\.(?:name|basename|fullname|extension|directory|directoryname|parent|pschildname|pspath)\b|(?![\w.]))|(?:name|basename|fullname|extension|directory|directoryname|parent|pschildname|pspath)\b)[\w.()]*?/i.exec(t);
    if (!by) return /^\$(?:_|psitem)\.length\s+-eq\s+0$/i.test(t);
    const pattern = /-[ci]?(?:eq|like|match|in)\s+[@(]*\s*["']?([^"'\s})]+)/i.exec(t)?.[1] ?? /\.(?:startswith|endswith|contains)\(\s*["']([^"']+)/i.exec(t)?.[1];
    return !!pattern && tells(pattern) && !/^\$(true|false|null)$/i.test(pattern);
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
      const outer = [st.vars.get("_"), st.vars.get("psitem")];
      st.vars.set("_", input.values), st.vars.set("psitem", input.values);
      let out = NOTHING;
      for (const b of blocks) out = this.run(b, "ps", st, depth + 1);
      ["_", "psitem"].forEach((k, i) => outer[i] ? st.vars.set(k, outer[i]!) : st.vars.delete(k));
      return { ...out, deep: input.deep };
    }
    if (/^(where-object|where|\?)$/.test(name)) {
      return this.selects(args.filter((a) => !/^-(filterscript|f\w*|property)$/i.test(a)).join(" ")) ? this.some(input) : input;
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
    const { named, on, free, paths } = this.params(known, st, depth), given = free.map((w) => this.ps(w, st, depth)), only = [...named.filter ?? [], ...named.include ?? []].filter((v) => !EVERYTHING.test(v));
    if (PS_DELETE.has(name)) {
      const slash = free.some((w) => /^\/s$/i.test(w)), targets = [...paths ?? [], ...given.flat().filter((v) => !/^\/[a-z]$/i.test(v)), ...piped ? input.values : []];
      return this.deletes(only.length ? targets.map((v) => `${stripAll(v)}/${SOME}`) : targets, "ps", st, { recursive: on.has("recurse") || slash || piped && !!input.deep || known.some((w) => /^@\w+$/.test(w)) }), NOTHING;
    }
    if (LISTING.has(name)) {
      const dirs = paths ?? (given.length ? given.flat() : piped ? input.values : ["."]);
      return { values: only.length ? dirs.flatMap((d) => only.map((o) => `${stripAll(d)}/${o}`)) : dirs.map((d) => this.within(d)), deep: on.has("recurse") };
    }
    switch (name) {
      case "new-item": case "ni": case "get-item": case "gi": case "resolve-path": case "rvpa": case "convert-path": case "write-output": case "write": case "echo":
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
    const set = /^(?:\[[\w.[\]]+\]\s*)*\$(?:\{([^}]+)\}|((?:\w+:)?\w+))\s*(\+?)=(?!=)\s*(.*)$/s.exec(text);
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
        return NOTHING;
      }
    }
    const method = /\.(delete|deletefolder)\s*\(/i.exec(body), open = method ? method.index + method[0].length - 1 : 0;
    if (method && afterGroup(body, open, "ps") >= body.trimEnd().length) {
      const arg = body.slice(open + 1, afterGroup(body, open, "ps") - 1);
      if (/^deletefolder$/i.test(method[1])) this.deletes(this.ps(splitTop(arg, ",")[0], st, depth), "ps", st);
      else this.deletes(this.ps(body.slice(0, method.index), st, depth), "ps", st, { recursive: yes(arg) });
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
      if (!t || !recursive && !EVERYTHING.test(t.split(/[\\/]/).pop()!)) continue;
      for (const full of this.absolute(t, dialect, st.cwd)) {
        const verdict = this.judge(full);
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
    while (parts.length > 1 && EVERYTHING.test(parts.at(-1)!)) parts.pop();
    const last = parts.at(-1)!, like = parts.map(pattern), names = ctx.win ? WINDOWS_NAMES : POSIX_NAMES, places: string[] = names.map((n) => ctx.win ? `${parts[0]}\\${n}` : `/${n}`);
    for (let p = this.P.resolve(ctx.home); p !== this.P.dirname(p); p = this.P.dirname(p)) places.push(p);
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
    const { ctx } = this, levels = abs.split(/[\\/]/).filter(Boolean).length;
    if (!ctx.isCritical(abs) || !ctx.win && levels > 2 && SHALLOW.test(abs)) return false;
    // The session's own folder and temporary files may lie below a system folder, never above or in place of one.
    const top = (p: string) => p === this.P.parse(p).root || ctx.isInside(ctx.home, p) || !ctx.win && isMountedDrive(p, ctx.home) || p.split(/[\\/]/).filter(Boolean).length < (ctx.win ? 3 : 2);
    return top(abs) || ![...ctx.roots, ...ctx.scratch].some((r) => !top(r) && ctx.isInside(abs, r));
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
