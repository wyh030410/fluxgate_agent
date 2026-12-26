// Whether a "Read" deny rule covers a file, for tools that hand a file on without the engine's own Read tool. Rules are
// written like lines of a .gitignore. Where the engine's reading of a rule is not certain, the wider one counts: a file
// too many stays here rather than one too few.
import os from "node:os";
import path from "node:path";

/** `F:\a\b` → `/f/a/b`, the form of the rules. */
function plain(file: string): string {
  return file.replace(/\\/g, "/").replace(/^\/{0,2}([A-Za-z]):/, (_x, d: string) => `/${d.toLowerCase()}`).replace(/^\/{2,}/, "/");
}
function globSource(glob: string): string {
  let out = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*") {
      if (glob[i + 1] !== "*") out += "[^/]*";
      else if (glob[i + 2] === "/") [out, i] = [`${out}(?:.*/)?`, i + 2];
      else [out, i] = [`${out}.*`, i + 1];
    } else if (c === "?") out += "[^/]";
    else if (c === "[" && glob.indexOf("]", i + 2) > 0) {
      const end = glob.indexOf("]", i + 2);
      out += `[${glob.slice(i + 1, end).replace(/^!/, "^").replace(/[\\[]/g, "\\$&")}]`;
      i = end;
    } else out += c.replace(/[\\^$.|+(){}[\]]/g, "\\$&");
  }
  return out;
}
/** The deny rule that covers one of `files` (the names one file goes by), or null. `roots`: the folders of the session. */
export function readDeniedBy(rules: string[], files: string[], roots: string[], home = os.homedir()): string | null {
  const flags = process.platform === "win32" ? "i" : "", names = files.map(plain);
  for (const rule of rules) {
    const m = /^\s*Read\s*(?:\((.*)\))?\s*$/s.exec(rule);
    if (!m) continue;
    const asked = (m[1] ?? "").trim().replace(/\\([()])/g, "$1").replace(/\\/g, "/").replace(/^!/, "");
    if (!asked || asked === "*" || asked === "**") return rule;
    const under = (base: string, rest: string) => path.posix.join(plain(base), rest);
    const pattern = asked.replace(/\/+$/, "");
    const whole = /^[A-Za-z]:/.test(pattern) || pattern.startsWith("//") ? [plain(pattern)]
      : /^~(\/|$)/.test(pattern) ? [under(home, pattern.slice(1))]
      : pattern.startsWith("/") ? [plain(pattern), ...roots.map((r) => under(r, pattern))]
      : pattern.includes("/") ? roots.map((r) => under(r, pattern)) : null;
    try {
      const covers = (whole ?? [pattern]).some((p) => {
        const re = new RegExp(`${whole ? "^" : "(?:^|/)"}${globSource(p)}(?:/.*)?$`, flags);
        return names.some((n) => re.test(n));
      });
      if (covers) return rule;
    } catch {
      return rule;
    }
  }
  return null;
}
