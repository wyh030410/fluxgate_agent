// The head of a skill, command or agent file as the engine (2.1.337) reads it, and what in it would get the engine's
// credential. The engine ends the head at the first "---", also at the end of a line or with text behind it.
const HEAD_RE = /^---\s*\n([\s\S]*?)---\s*\n?/;

export function frontmatter(text: string): { front: string; body: string } {
  const plain = text.replace(/^\uFEFF/, ""), m = plain.indexOf("---", 3) < 0 ? null : HEAD_RE.exec(plain);
  return m ? { front: m[1], body: plain.slice(m[0].length) } : { front: "", body: plain };
}
/**
 * The top level has a line that may hold any key at all: YAML can also write a key with escapes, a tag, an anchor or an
 * alias, merge it in, or put everything between braces. The engine takes all of these (measured), we do not read them.
 */
export function unclearHead(front: string): boolean {
  let base = -1;
  for (const line of front.split(/\r\n|[\r\n\u0085\u2028\u2029]/)) {
    if (!line.trim() || /^\s*#/.test(line)) continue;
    const at = line.length - line.trimStart().length, rest = line.trim();
    if (base < 0) base = at;
    if (at > base) continue;
    if (/^(?:\?(?:\s|$)|[!&]|\*\S+\s+:|["']?<<["']?\s*:|"[^"]*\\.*:)/.test(rest)) return true;
    // Between braces nearly every line could be a key: only a head without anything unusual is clear.
    if (rest.startsWith("{") && /[\\!&*?]|<</.test(front)) return true;
  }
  return false;
}
/** The head has one of these keys in a place where it could count. Written plainly, quoted, or in a form we do not read. */
export function frontmatterHas(text: string, keys: string[]): boolean {
  const { front } = frontmatter(text), name = `["']?(?:${keys.join("|")})["']?\\s*:`;
  return unclearHead(front) || new RegExp(`^\\s*(?:\\?\\s*)?${name}|^\\s*\\{[^]*${name}|^\\s*\\?\\s`, "m").test(front) || /^\s*"[^"\n]*\\[^"\n]*"\s*:/m.test(front);
}

/**
 * Bash commands of a folder go through our script without the credential (shell-prefix.ts). The engine does not use it
 * for PowerShell nor for a program with arguments of its own, and gives no other way to take the credential away.
 */
export const getsCredential = (hook: Record<string, unknown>): boolean =>
  (hook.type === undefined || hook.type === "command") && (hook.args !== undefined || (hook.shell !== undefined && hook.shell !== "bash"));

/** The same for hooks and commands in a skill, command or agent: any mention of another shell or of arguments counts. */
export function ownShell(text: string): { hooks: boolean; commands: boolean } {
  const { front, body } = frontmatter(text), rest = front.replace(/["']?\bshell["']?\s*:\s*(["']?)bash\1\s*(?=[\r\n,}]|$)/g, "");
  const other = /\bshell["']?\s*:|\*[^\s,{}[\]]+\s+:|^[\s-]*\?\s|"[^"\n]*\\[xuU][^"\n]*"\s*:/m;
  const hooks = /hooks["']?\s*:|"[^"\n]*\\[xuU][^"\n]*"\s*:|^\s*\?\s/m.test(front);
  return { hooks: (hooks || unclearHead(front)) && (other.test(rest) || /\bargs["']?\s*:/.test(rest)), commands: other.test(rest) && /!`|```!|!\$/.test(body) };
}
